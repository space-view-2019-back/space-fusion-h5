<template>
  <div class="flex h-full flex-col gap-[8px]">
    <!-- 遥测内容container -->
    <div class="flex h-[35%] w-full gap-[8px]">
      <!--  实时遥测  -->
      <RealTimeData class="w-1/2" />

      <div class="flex h-full w-[calc(50%-3px)] flex-col">
        <!-- 实时遥测帧柱状图 -->
        <TelemetryFrame
          class="h-full w-full"
          :data="{
            chartData: realTimeData,
            telemetryPlan: instructionSendStore.currentPlan,
          }"
        />
      </div>
    </div>

    <!-- 指令内容container -->
    <div class="flex h-[65%] w-full gap-[8px]">
      <!-- 指令选择框 -->
      <InstructionChose class="w-[70%] border border-(--border-dark)" />

      <!-- 指令进度队列 -->
      <SendTimeLine
        class="w-[30%] rounded-[4px] border border-(--border-dark)"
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
import { telemetryPlanApi } from '@satManager/utils/generatedRequest'

import { computed, onBeforeUnmount, onMounted, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { WebSocket } from '@monorepo/ui'

import InstructionChose from './components/InstructionChose.vue'
import RealTimeData from './components/RealTimeData.vue'
import RealTimeFrame from './components/RealTimeFrame.vue'
import SendTimeLine from './components/SendTimeline.vue'
import TaskProgress from './components/TaskProgress.vue'
import { useTableWebSocket } from './hooks'
import { useRealTimeWebSocket } from './hooks/useRealTimeTelemetry'

const instructionSendStore = useInstructionSendStore()
const app = useAppStore()

const { onWSMessage, reconnectSocket, webSocket } = useTableWebSocket()

const {
  onWSMessage: onRealTimeWSMessage,
  reconnectSocket: onRealTimeReconnectSocket,
  telemetryWebSocket,
  realTimeData,
} = useRealTimeWebSocket()

const satellite = computed(() => app.satellite)

/**
 * 获取当前卫星的圈次并设置到 store
 */
const getCurrentPlan = async () => {
  if (!satellite.value?.id) {
    instructionSendStore.setCurrentPlan(null)
    return
  }

  try {
    const { data } =
      await telemetryPlanApi.telemetryPlanControllerGetLastTelemetryPlan({
        satelliteId: satellite.value.id,
      })

    if (data.status && data.info) {
      instructionSendStore.setCurrentPlan(data.info)
      console.log(data.info, 'data.info')

      if (data.info.scheduledEndTime) {
        clearTimeout(timer)
        timer = null
      }
    } else {
      ElMessage.warning('当前卫星无上一圈或正过境圈次！')
      instructionSendStore.setCurrentPlan(null)
    }
  } catch (error) {
    console.error('获取圈次失败:', error)
    instructionSendStore.setCurrentPlan(null)
  }
}

const handleSatelliteChange = (satellite: any) => {
  // 卫星切换时获取新卫星的圈次
  getCurrentPlan()
}

// 监听卫星变化
watch(
  () => satellite.value?.id,
  () => {
    getCurrentPlan()
  }
)

// 获取系统时间
let systemTimeTimer: any = null
const getSystemTime = async () => {
  const res = await app.getSystemTime()
  if (!res) {
    return
  }

  systemTimeTimer = setTimeout(() => {
    getSystemTime()
  }, 1000)
}

let timer: any = null
onMounted(() => {
  app.getSatelliteGroup()
  app.setConstellationPageHeaderVisible(true)
  // 页面加载时，如果有选中的卫星，获取圈次
  getCurrentPlan()
  timer = setTimeout(() => {
    getCurrentPlan()
  }, 1000)

  getSystemTime()
})

onBeforeUnmount(() => {
  instructionSendStore.setQueueStatus(null)
  instructionSendStore.setCurrentPlan(null)
  app.setConstellationPageHeaderVisible(false)
  if (timer) {
    clearTimeout(timer)
    timer = null
  }
  if (systemTimeTimer) {
    clearTimeout(systemTimeTimer)
    systemTimeTimer = null
  }
})
</script>

<style scoped lang="scss"></style>
