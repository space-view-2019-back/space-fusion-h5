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
        @locate="onLocateSatellite(item)"
      />
    </div>
    <RealTimeFrame
      class="real-time-frame"
      :plan="currentPlan"
      :yAxisMaxFactor="7"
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

import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

import eventbus from '@/utils/eventbus'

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

/**
 * ⌖ 定位桥接（spec sat-locate §2）：eventbus 发射给 EarthView
 * （相机转向对准 + 聚焦）。一次性动作走 eventbus，不落 store 状态位
 */
const onLocateSatellite = (item: TransitDetail) => {
  if (item?.satelliteId) {
    eventbus.$emit('locateSatellite', item.satelliteId)
  }
}

const isExit = ref(false) // 是否退出组件

const getDutyPersons = computed(() => {
  return props.transitDetailsArr.filter((e) => e.caretakerUser)
})

// ESC 键返回多星过境列表（与返回按钮同行为）
const onKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape') {
    emit('goMultipleTransitDetails')
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  isExit.value = true
  window.removeEventListener('keydown', onKeydown)
})
</script>

<style lang="scss" scoped>
@use '../styles/hud-mixins' as m;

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
    overflow: hidden; /* 单星仅一条过境信息，无需滚动 */
    scroll-snap-type: y proximity; /* 启用垂直方向的滚动停靠 */
    @include m.hud-scrollbar;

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

  // 返回按钮：HUD 方块，hover 反转为青色
  .el-button {
    position: absolute;
    bottom: 10px;
    right: 10px;
    z-index: 10;
    padding: 5px;
    background-color: var(--hud-surface-2);
    border: 1px solid var(--hud-line);
    border-radius: 2px;
    color: var(--hud-text-mid) !important;
    transition:
      background var(--hud-dur) var(--hud-ease),
      color var(--hud-dur) var(--hud-ease),
      transform var(--hud-dur) var(--hud-ease);

    &:hover {
      background-color: var(--hud-cyan);
      color: #03151a !important;
      transform: translateX(-2px);
    }
  }
}
</style>
