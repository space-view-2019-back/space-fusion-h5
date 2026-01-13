<!-- 实时遥测帧echarts组件 -->
<template>
  <div class="real-time-frame">
    <!-- 实时遥测帧柱状图 -->
    <TelemetryFrame
      v-if="realTimeData"
      ref="splitterPanelRef"
      :data="telemetryFrameData"
      :systemTime="app.systemTime"
      :isPlanSelect="false"
      :isStationSelect="false"
      :defaultShowChartPanel="true"
      :showCollapseBtn="true"
    />
    <div v-else class="loading-container">
      <el-empty description="暂无数据" />
    </div>

    <WebSocket
      ref="webSocket"
      :pageName="'[实时遥测]'"
      url="socket/sat-info"
      @reconnect="onRealTimeReconnectSocket"
      @on-w-s-message="onRealTimeWSMessage"
      @on-ws-open="onRealTimeReconnectSocket"
    />
  </div>
</template>

<script setup lang="ts">
import TelemetryFrame from '@satManager/components/TelemetryFrame/index.vue'
import { paramDataApi } from '@satManager/utils/generatedRequest'

import { computed, onMounted, ref } from 'vue'

import { WebSocket } from '@monorepo/ui'

import { queryTelemetryFrameQualityDataApi } from '@/api/sat-telemetry/TelemetryFrameModel'
import type { queryTelemetryFrameQualityData } from '@/api/sat-telemetry/types/TelemetryFrameModelTypes'
import { useAppStore } from '@/store'

import { useTelemetryFrameWebsocket } from '../hooks/TelemetryFrame'

const app = useAppStore()

interface Props {
  // plan 对象，至少需要包含 id 属性
  plan: any
  satelliteId?: string
}

const props = withDefaults(defineProps<Props>(), {
  plan: undefined,
  satelliteId: undefined,
})

const {
  onWSMessage: onRealTimeWSMessage,
  reconnectSocket: onRealTimeReconnectSocket,
  webSocket,
  socketData: realTimeData,
} = useTelemetryFrameWebsocket(props)

const telemetryFrameData = computed(() => {
  console.log(realTimeData.value, '------');
  
  return {
    chartData: realTimeData.value,
    telemetryPlan: props.plan,
  }
})
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.real-time-frame {
  height: 100%;
  width: 100%;
  min-height: 0;
  min-width: 200px;
}
</style>
