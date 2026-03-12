<!-- 实时遥测帧echarts组件 -->
<template>
  <div class="real-time-frame" ref="realTimeFrameRef">
    <!-- 实时遥测帧柱状图 -->
    <TelemetryFrame
      v-if="realTimeData"
      ref="splitterPanelRef"
      :data="telemetryFrameData"
      :systemTime="app.systemTime"
      :isPlanSelect="false"
      :isStationSelect="false"
      :defaultShowChartPanel="true"
      :showCollapseBtn="false"
      :height="realTimeFrameHeight"
      :onlyShowChart="true"
      backgroundColor="transparent"
    />
    <div v-else class="loading-container">
      <el-empty description="暂无数据" />
    </div>

    <WebSocket
      ref="webSocket"
      :pageName="'[运管大屏]'"
      url="socket/sat-info"
      @reconnect="onRealTimeReconnectSocket"
      @on-w-s-message="onRealTimeWSMessage"
      @on-ws-open="onRealTimeReconnectSocket"
    />
  </div>
</template>

<script setup lang="ts">
import TelemetryFrame from '@satManager/components/TelemetryFrame/index.vue'
import { useElementSize } from '@vueuse/core'

import { computed, ref } from 'vue'

import { WebSocket } from '@monorepo/ui'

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

const realTimeFrameRef = ref<HTMLElement>()
const { height: realTimeFrameHeight } = useElementSize(realTimeFrameRef)
const {
  onWSMessage: onRealTimeWSMessage,
  reconnectSocket: onRealTimeReconnectSocket,
  webSocket,
  socketData: realTimeData,
} = useTelemetryFrameWebsocket(props)

const telemetryFrameData = computed(() => {
  console.log(realTimeData.value, '------')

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
:deep(.chart) {
  border: none !important;
  background-color: transparent !important;
}
</style>
