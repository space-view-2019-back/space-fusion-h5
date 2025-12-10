<template>
  <div class="flex h-full flex-col">
    <!-- 星座选择头 -->
    <PageHeader class="bg-white" @on-satellite-change="handleSatelliteChange" />

    <!-- 遥测内容container -->
    <div class="mt-[3px] flex h-[35%] w-full">
      <!--  实时遥测  -->
      <RealTimeData class="w-1/2" />

      <div class="ml-[4px] flex h-full w-[calc(50%-3px)] flex-col">
        <!-- 过境进度 -->
        <div class="mb-[3px] h-[15%]">
          <TaskProgress class="h-full w-full" />
        </div>
        <!-- 实时遥测帧柱状图 -->
        <div class="h-[85%]">
          <RealTimeFrame class="h-full w-full" />
        </div>
      </div>
    </div>

    <!-- 指令内容container -->
    <div class="mt-[3px] flex h-[60%] w-full">
      <!-- 指令选择框 -->
      <InstructionChose class="w-[70%]" />

      <!-- 指令进度队列 -->
      <SendTimeLine class="ml-[4px] w-[30%]" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount } from 'vue'

import { useInstructionSendStore } from './store/useInstructionSendStore'
import InstructionChose from './components/InstructionChose.vue'
import PageHeader from './components/PageHeader.vue'
import RealTimeData from './components/RealTimeData.vue'
import RealTimeFrame from './components/RealTimeFrame.vue'
import SendTimeLine from './components/SendTimeline.vue'
import TaskProgress from './components/TaskProgress.vue'

const instructionSendStore = useInstructionSendStore()

const handleSatelliteChange = (satellite: any) => {
  // 处理卫星切换逻辑
}

onBeforeUnmount(() => {
  instructionSendStore.setQueueStatus(null)
  instructionSendStore.setCurrentPlan(null)
})
</script>

<style scoped lang="scss"></style>
