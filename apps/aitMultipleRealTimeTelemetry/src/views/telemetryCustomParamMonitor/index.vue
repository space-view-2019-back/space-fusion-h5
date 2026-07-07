<template>
  <div class="telemetry-custom-param-monitor">
    <div class="telemetry-custom-shell">
      <el-splitter class="telemetry-custom-main-splitter">
        <el-splitter-panel :min="0" size="240px" collapsible :resizable="false">
          <ConfigToolbarPanel
            @open-config="configDialogVisible = true"
            @select-group="handleSelectGroup"
          />
        </el-splitter-panel>
        <el-splitter-panel :resizable="false">
          <div class="table-shell">
            <CustomParamDisplayTable :rows="displayRows" />
          </div>
        </el-splitter-panel>
      </el-splitter>
    </div>

    <ParamSelectDialog v-model="configDialogVisible" @apply="handleApply" />

    <WebSocket
      v-if="isPageActive"
      ref="webSocket"
      pageName="自定义参数监视"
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

import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { storeToRefs } from 'pinia'

import { WebSocket } from '@monorepo/ui'
import { isIPAddress } from '@monorepo/utils'

import { aitMultipleRealTimeTelemetryStore } from '@/store/modules/aitMultipleRealTimeTelemetry'
import { telemetryCustomParamMonitorStore } from '@/store/modules/telemetryCustomParamMonitor'

import { usePaneActive } from '@/hooks/usePageActive'

import ConfigToolbarPanel from './components/ConfigToolbarPanel.vue'
import CustomParamDisplayTable from './components/CustomParamDisplayTable.vue'
import ParamSelectDialog from './components/ParamSelectDialog.vue'
import type { DisplayRow } from './hooks/types'
import { useTelemetryCustomParamWebSocket } from './hooks/useTelemetryCustomParamWebSocket'

const websocketUrl =
  import.meta.env.PROD && isIPAddress()
    ? import.meta.env.VITE_APP_WEBSOCKET_SM_URL
    : import.meta.env.VITE_APP_WEBSOCKET_URL

const AITStore = aitMultipleRealTimeTelemetryStore()
const customStore = telemetryCustomParamMonitorStore()
const { savedGroup } = storeToRefs(customStore)

const { onWSMessage, reconnectSocket, webSocket } =
  useTelemetryCustomParamWebSocket()
const { isPageActive } = usePaneActive()

defineOptions({
  name: '自定义参数监视',
})

const displayRows = ref<DisplayRow[]>([])
const configDialogVisible = ref(false)
const selectedSatelliteCount = ref(0)
const selectedParamCount = ref(0)

const handleApply = (payload: {
  rows: DisplayRow[]
  satelliteCount: number
  paramCount: number
}) => {
  displayRows.value = payload.rows
  selectedSatelliteCount.value = payload.satelliteCount
  selectedParamCount.value = payload.paramCount
}

function buildPayloadFromSavedGroup(): {
  rows: DisplayRow[]
  satelliteCount: number
  paramCount: number
} | null {
  const sg = savedGroup.value
  if (!sg) return null

  const satelliteLabelMap = new Map<string, string>()
  const nodeMap = AITStore.satelliteIdMap || {}
  Object.values(nodeMap).forEach((node: any) => {
    satelliteLabelMap.set(String(node.value), String(node.label || node.value))
  })

  const sourceLabel = sg.packageValue || '未命名包'
  const rows: DisplayRow[] = []
  sg.satelliteIds.forEach((satId) => {
    const satKey = String(satId)
    const satelliteName = satelliteLabelMap.get(satKey) || satKey
    const modelName = (
      AITStore.satelliteIdNameMap?.[satKey]?.cnName ?? ''
    ).trim()
    Object.entries(sg.paramIdMap?.[satKey] || {}).forEach(
      ([paramName, paramId]) => {
        rows.push({
          satelliteName,
          modelName,
          sourceLabel,
          paramName,
          paramCode: '',
          paramId: String(paramId),
          currentValue: '',
          unit: '',
          updateTime: '',
        })
      }
    )
  })

  const paramNameSet = new Set<string>()
  Object.values(sg.paramIdMap || {}).forEach((inner) => {
    Object.keys(inner || {}).forEach((pn) => paramNameSet.add(pn))
  })
  return {
    rows,
    satelliteCount: sg.satelliteIds.length,
    paramCount: paramNameSet.size,
  }
}

function buildPayloadFromGroup(group: {
  satelliteIds: string[]
  packageValue: string
  paramIdMap: Record<string, Record<string, string>>
}): {
  rows: DisplayRow[]
  satelliteCount: number
  paramCount: number
} {
  const satelliteLabelMap = new Map<string, string>()
  const nodeMap = AITStore.satelliteIdMap || {}
  Object.values(nodeMap).forEach((node: any) => {
    satelliteLabelMap.set(String(node.value), String(node.label || node.value))
  })

  const sourceLabel = group.packageValue || '未命名包'
  const rows: DisplayRow[] = []
  group.satelliteIds.forEach((satId) => {
    const satKey = String(satId)
    const satelliteName = satelliteLabelMap.get(satKey) || satKey
    const modelName = (
      AITStore.satelliteIdNameMap?.[satKey]?.cnName ?? ''
    ).trim()
    Object.entries(group.paramIdMap?.[satKey] || {}).forEach(
      ([paramName, paramId]) => {
        rows.push({
          satelliteName,
          modelName,
          sourceLabel,
          paramName,
          paramCode: '',
          paramId: String(paramId),
          currentValue: '',
          unit: '',
          updateTime: '',
        })
      }
    )
  })

  const paramNameSet = new Set<string>()
  Object.values(group.paramIdMap || {}).forEach((inner) => {
    Object.keys(inner || {}).forEach((pn) => paramNameSet.add(pn))
  })
  return {
    rows,
    satelliteCount: group.satelliteIds.length,
    paramCount: paramNameSet.size,
  }
}

function handleSelectGroup(group: {
  satelliteIds: string[]
  packageValue: string
  paramIdMap: Record<string, Record<string, string>>
}) {
  handleApply(buildPayloadFromGroup(group))
}

watch(
  savedGroup,
  () => {
    const payload = buildPayloadFromSavedGroup()
    if (!payload) {
      displayRows.value = []
      selectedSatelliteCount.value = 0
      selectedParamCount.value = 0
      return
    }
    handleApply(payload)
  },
  { deep: true, immediate: true }
)

/** 清空表格与 Pinia 中的 savedGroup / 卫星勾选（供离开页、关窗时复用） */
const clearSelectedRows = () => {
  displayRows.value = []
  selectedSatelliteCount.value = 0
  selectedParamCount.value = 0
  telemetryCustomParamMonitorStore().clearSavedGroup()
}

onMounted(() => {
  getSatelliteGroup()
})

/** 关闭浮窗或离开本页时勿保留卫星勾选条状态 */
onBeforeUnmount(() => {
  clearSelectedRows()
})

// 获取卫星组数据
const getSatelliteGroup = async () => {
  const res = await querySatelliteGroup()
  if (res.status) {
    AITStore.setSatelliteIdMap(res.info)
  }
}
</script>

<style scoped lang="scss">
.telemetry-custom-param-monitor {
  height: 100%;
  width: 100%;
  min-height: 0;
  min-width: 0;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  background: var(--bg-page);
}

.telemetry-custom-shell {
  flex: 1;
  min-height: 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.telemetry-custom-main-splitter {
  flex: 1;
  width: 100%;
  height: 100%;
  min-height: 0;
}

/* 双栏均 resizable=false，不可拖拽调宽；弱化分割条视觉 */
:deep(.el-splitter-bar__dragger) {
  width: 8px !important;

  &::before {
    background-color: transparent !important;
  }
}

.table-shell {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
  padding-left: 8px;
  box-sizing: border-box;
}

:deep(.el-splitter-panel) {
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
}
</style>
