<template>
  <div class="flex h-full flex-initial flex-col gap-[8px]">
    <!-- 遥测内容container -->
    <div class="flex h-[35%] w-full gap-[8px]">
      <!--  实时遥测  -->
      <RealTimeData class="w-1/2" />

      <div class="flex h-full w-[calc(50%-8px)] flex-col">
        <!-- 实时遥测帧柱状图 -->
        <TelemetryFrame
          class="h-full w-full"
          :data="telemetryFrameData"
          :systemTime="app.systemTime"
          :isPlanSelect="true"
          :isStationSelect="true"
          :defaultShowChartPanel="true"
          :showTransitCountdown="true"
          :stationInfo="stationInfo"
          :stationOptions="stationOptions"
          @plan-selected="handlePlanSelected"
          @station-selected="handleStationSelected"
        />
      </div>
    </div>

    <!-- 指令内容container -->
    <div class="flex h-[65%] w-full gap-[8px]">
      <!-- 指令选择框 -->
      <InstructionChose class="w-[70%] overflow-hidden" />

      <!-- 指令进度队列 -->
      <SendTimeLine
        class="w-[30%] overflow-hidden rounded-[4px] border border-(--border-dark)"
      />
    </div>

    <WebSocket
      ref="webSocket"
      :pageName="'[指令发送]'"
      url="socket/sat-info"
      @reconnect="reconnectSocket"
      @on-w-s-message="onWSMessage"
      @on-ws-open="reconnectSocket"
    />

    <WebSocket
      ref="telemetryWebSocket"
      :pageName="'[实时遥测]'"
      url="socket/sat-info"
      @reconnect="onRealTimeReconnectSocket"
      @on-w-s-message="onRealTimeWSMessage"
      @on-ws-open="onRealTimeReconnectSocket"
    />
  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'
import TelemetryFrame from '@satManager/components/TelemetryFrame/index.vue'
import { useInstructionSendStore } from '@satManager/store/modules/InstructionSend'

import { computed, onBeforeUnmount, onMounted } from 'vue'

import { WebSocket } from '@monorepo/ui'

import InstructionChose from './components/InstructionChose.vue'
import RealTimeData from './components/RealTimeData.vue'
import SendTimeLine from './components/SendTimeline.vue'
import { useTableWebSocket } from './hooks'
import { useRealTimeWebSocket } from './hooks/useRealTimeTelemetry'
import { useStationInfo } from './hooks/useStationInfo'
import { useSystemTime } from './hooks/useSystemTime'
import { useTelemetryPlan } from './hooks/useTelemetryPlan'

const instructionSendStore = useInstructionSendStore()
const app = useAppStore()

const { onWSMessage, reconnectSocket, webSocket } = useTableWebSocket()

const {
  onWSMessage: onRealTimeWSMessage,
  reconnectSocket: onRealTimeReconnectSocket,
  telemetryWebSocket,
  realTimeData,
} = useRealTimeWebSocket()

const { handlePlanSelected } = useTelemetryPlan()

const { stationOptions, handleStationSelected, stationInfo } = useStationInfo()

useSystemTime()

const telemetryFrameData = computed(() => {
  return {
    chartData: realTimeData.value,
    telemetryPlan: instructionSendStore.currentPlan,
  }
})

onMounted(() => {
  app.getSatelliteGroup()
  app.setConstellationPageHeaderVisible(true)
})

onBeforeUnmount(() => {
  instructionSendStore.setQueueStatus(null)
  app.setConstellationPageHeaderVisible(false)
})
</script>

<style scoped lang="scss">
:deep(.vxe-table--render-wrapper) {
  .vxe-table--header-wrapper {
    background-color: var(--fill-base) !important;
  }

  color: var(--text-primary);
  background-color: var(--fill-base) !important;
  .vxe-header--column {
    background-color: var(--fill-base) !important;
  }
  .vxe-table--header-inner-wrapper {
    background-color: var(--fill-base) !important;
  }
  .vxe-table--body-inner-wrapper {
    background-color: var(--fill-base) !important;
  }
  .vxe-table--scroll-y-virtual {
    display: none;
  }

  .vxe-table--body-wrapper {
    background-color: var(--fill-base) !important;
  }
}
</style>
