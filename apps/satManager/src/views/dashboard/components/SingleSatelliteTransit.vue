<template>
  <div class="right-container-single">
    <!-- 过境统计 -->
    <DutyStaff :dutyPersons="getDutyPersons" v-if="getDutyPersons.length > 0" />
    <div ref="scrollContainerRef" class="single-information-scroll-container">
      <transit-information
        v-for="(item, index) in transitDetailsArr"
        :serial="index"
        :key="index"
        :transitDetails="item as any"
        showTime
        showTopInfo
        :class="{ 'last-transit': transitDetailsArr.length - 1 === index }"
      />
    </div>
    <RealTimeFrame
      class="real-time-frame"
      :plan="currentPlan"
      :satelliteId="currentPlan?.satelliteId"
    />
    <div class="instruction-queue">
      <!-- <InstructionQueue :currentPlan="currentPlan" identify="single" /> -->
      <SendTimeline class="w-full" />
    </div>
    <el-button link @click="emit('goMultipleTransitDetails')">
      <svg-icon icon-class="back" />
    </el-button>
  </div>
</template>

<script setup lang="ts">
import SendTimeline from '@satManager/views/satelliteRemoteControl/instructionSend/components/SendTimeline.vue'

import { computed, onBeforeUnmount, ref } from 'vue'

import DutyStaff from './DutyStaff.vue'
import RealTimeFrame from './RealTimeFrame.vue'
import TransitInformation from './TransitInformation.vue'

interface Satellite {
  cnName: string
}

interface TransitDetail {
  caretakerUser?: any
  satellite: Satellite
  stationInfo: string
  actualStartTime?: string
  scheduledStartTime?: string
  actualEndTime?: string
  scheduledEndTime?: string
  betweenMinutes: number
  [key: string]: any
}

interface CurrentPlan {
  [key: string]: any
}

interface Props {
  transitDetailsArr?: TransitDetail[]
  currentPlan?: CurrentPlan
  dutyPersons?: any[]
}

const props = withDefaults(defineProps<Props>(), {
  transitDetailsArr: () => [],
  currentPlan: () => ({}),
  dutyPersons: () => [],
})

const emit = defineEmits<{
  goMultipleTransitDetails: []
}>()

const isExit = ref(false) // 是否退出组件

const getDutyPersons = computed(() => {
  return props.transitDetailsArr.filter((e) => e.caretakerUser)
})

onBeforeUnmount(() => {
  isExit.value = true
})
</script>

<style lang="scss" scoped>
:deep(.instruction-item) {
  margin-left: -12px !important;
}
.right-container-single {
  display: flex;
  flex-direction: column;
  position: relative;
  margin-top: 20px;
  height: calc(100% - 43px - 20px);
  z-index: 8;
  .single-information-scroll-container {
    width: 100%;
    height: 85px;
    margin-top: 8px;
    overflow: scroll;
    scroll-snap-type: y proximity; /* 启用垂直方向的滚动停靠 */
    .last-transit {
      margin-bottom: 0;
    }
  }
  .real-time-frame {
    width: 100%;
    height: 320px;
    margin-top: 16px;
  }
  .instruction-queue {
    margin-top: 8px;
    flex: 1;
    overflow: hidden;
  }

  .el-button {
    position: absolute;
    bottom: 10px;
    right: 10px;
    z-index: 10;
    padding: 4px;
    background-color: #2e2e2f;
  }
}
</style>
