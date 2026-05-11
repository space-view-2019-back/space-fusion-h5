<template>
  <div class="realtime-history-curve-page">
    <el-splitter layout="vertical" class="curve-splitter">
      <!-- 曲线图：默认占比 70%（由剩余空间撑满） -->
      <el-splitter-panel :min="0">
        <div class="panel-inner">
          <CurveChartPlaceholder
            :series="chartSeries"
            :y-axis-min="curveStore.yAxisMin"
            :y-axis-max="curveStore.yAxisMax"
            :use-percent-value="curveStore.usePercentValue"
          />
        </div>
      </el-splitter-panel>

      <!-- 参数列表：默认占比 30% -->
      <el-splitter-panel size="30%" :min="0" collapsible :resizable="true">
        <div class="panel-inner">
          <ParamListPlaceholder />
        </div>
      </el-splitter-panel>
    </el-splitter>

    <WebSocket
      ref="webSocket"
      pageName="实时/历史曲线"
      :url="`${websocketUrl}/socket/ait-info`"
      :sleep="10000"
      @reconnect="reconnectSocket"
      @on-w-s-message="onWSMessage"
      @on-ws-open="reconnectSocket"
    />
  </div>
</template>

<script setup lang="ts">
import { querySatelliteGroup } from '@ait/api/index'

import { computed, onBeforeUnmount, onMounted } from 'vue'

import { WebSocket } from '@monorepo/ui'
import { isIPAddress } from '@monorepo/utils'

import { aitMultipleRealTimeTelemetryStore } from '@/store/modules/aitMultipleRealTimeTelemetry'
import { telemetryRealtimeHistoryCurveStore } from '@/store/modules/telemetryRealtimeHistoryCurve'
import { normalizeSingleCurveToPercent } from '@/utils/normalizeCurve'

import CurveChartPlaceholder from './components/CurveChartPlaceholder.vue'
import ParamListPlaceholder from './components/ParamListPlaceholder.vue'
import { useTelemetryRealtimeHistoryCurveWebSocket } from './hooks/useTelemetryRealtimeHistoryCurveWebSocket'
import {
  mockCurveData,
  type MockWsPacket,
  startMockCurveWsPush,
} from './mock/mockCurveData'

defineOptions({
  name: 'TelemetryRealtimeHistoryCurve',
})

const websocketUrl =
  import.meta.env.PROD && isIPAddress()
    ? import.meta.env.VITE_APP_WEBSOCKET_SM_URL
    : import.meta.env.VITE_APP_WEBSOCKET_URL

const AITStore = aitMultipleRealTimeTelemetryStore()
const curveStore = telemetryRealtimeHistoryCurveStore()
let stopMockPush: (() => void) | null = null

const chartSeries = computed(() => {
  const nameById = new Map(
    curveStore.selectedRows.map((row) => [
      row.paramId,
      row.paramName || row.paramId,
    ])
  )
  const colorById = new Map(
    curveStore.selectedRows.map((row) => [row.paramId, row.color || '#409EFF'])
  )
  const realtimeSeries = Object.entries(curveStore.displayByParamId).map(
    ([paramId, points]) => ({
      name: nameById.get(paramId) || paramId,
      color: colorById.get(paramId) || '#409EFF',
      points: points.map((point, idx) => {
        const rawPoint = curveStore.rawDisplayByParamId[paramId]?.[idx]
        const rawValue = rawPoint?.paramValue ?? rawPoint?.rawValue ?? null
        const normalizedValue = point.paramValue
        return {
          value: [
            point.timestamp,
            curveStore.usePercentValue ? normalizedValue : rawValue,
          ] as [number, number | null],
          rawValue,
          normalizedValue,
        }
      }),
    })
  )
  if (realtimeSeries.length) return realtimeSeries

  // 没有实时数据时，回退展示本地 mock 曲线
  const mockRawValues = mockCurveData.map(([, valueText]) => Number(valueText))
  const mockNormalizedValues = normalizeSingleCurveToPercent(mockRawValues)
  return [
    {
      name: 'Mock曲线',
      color: '#409EFF',
      points: mockCurveData.map(([timeText, valueText], idx) => {
        const rawValue = Number(valueText)
        const normalizedValue = mockNormalizedValues[idx]
        return {
          value: [
            new Date(timeText).getTime(),
            curveStore.usePercentValue ? normalizedValue : rawValue,
          ] as [number, number | null],
          rawValue,
          normalizedValue,
        }
      }),
    },
  ]
})

function onRawMessage(data: unknown) {
  const packet = data as {
    insertTime?: string
    satelliteTime?: string
    paramDataList?: Array<{
      paramId: string
      paramValue: string | number
      rawValue: string | number
    }>
  }
  const list = Array.isArray(packet?.paramDataList) ? packet.paramDataList : []
  const timestamp = packet.satelliteTime || packet.insertTime || ''
  list.forEach((item) => {
    curveStore.ingestParamMessage({
      paramId: item.paramId,
      paramValue: item.paramValue,
      rawValue: item.rawValue,
      timestamp,
    })
  })
}

function onMockWsMessage(packet: MockWsPacket) {
  onRawMessage(packet)
}

const { onWSMessage, reconnectSocket, webSocket } =
  useTelemetryRealtimeHistoryCurveWebSocket({
    selectedParamIds: () => curveStore.selectedParamIds,
    useDelayMode: () => curveStore.useDelayMode,
    onMessage: onRawMessage,
  })

const getSatelliteGroup = async () => {
  const res = await querySatelliteGroup()
  if (res.status) {
    AITStore.setSatelliteIdMap(res.info)
  }
}

onMounted(() => {
  getSatelliteGroup()
  // 联调用默认曲线：未选参数时也能看到 mock 推送实时滚动
  if (!curveStore.selectedRows.length) {
    curveStore.setSelectedRows([
      {
        satelliteName: 'Mock卫星',
        modelName: 'Mock型号',
        sourceLabel: 'Mock源',
        paramName: 'Mock曲线',
        paramCode: 'mock-param',
        paramId: 'mock-param-id',
        color: '#409EFF',
        sourceValue: '',
        engineeringValue: '',
        verticalLineValue: '',
        currentValue: '',
        unit: '',
        updateTime: '',
      },
    ])
  }
  // 用于本地联调：模拟后端 WebSocket 每秒推送一条
  stopMockPush = startMockCurveWsPush(onMockWsMessage)
})

onBeforeUnmount(() => {
  stopMockPush?.()
  stopMockPush = null
  curveStore.resetAll()
})
</script>

<style scoped lang="scss">
.realtime-history-curve-page {
  height: 100%;
  width: 100%;
  min-height: 0;
  min-width: 0;
  box-sizing: border-box;
  background: var(--bg-page);
}

.curve-splitter {
  height: 100%;
}

/* 双栏均 resizable=false，不可拖拽调宽；弱化分割条视觉 */
:deep(.el-splitter-bar__dragger)::before {
  background-color: transparent !important;
}

.panel-inner {
  height: 100%;
  width: 100%;
  min-height: 0;
}
</style>
