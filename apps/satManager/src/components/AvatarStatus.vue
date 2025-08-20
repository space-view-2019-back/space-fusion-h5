<template>
  <div
    class="relative flex h-[44px] w-[34px] items-center justify-center border-b border-[#36363a]"
  >
    <!-- 头像图片 -->
    <img class="h-7 w-7 cursor-pointer" :src="avatarUrl" alt="" />

    <!-- 离线状态遮罩 -->
    <div
      v-if="shouldShowOfflineOverlay"
      class="pointer-events-none absolute top-2 z-10 h-7 w-7 rounded-full bg-[rgba(0,0,0,0.65)]"
    ></div>

    <!-- 状态图标 -->
    <template v-if="shouldShowStatusIcon">
      <img
        class="pointer-events-none absolute right-1 bottom-1 z-20 h-3 w-3"
        :src="statusIconMap[status as keyof typeof statusIconMap]"
        alt=""
      />
    </template>

    <!-- 加载动画点 -->
    <div
      v-if="shouldShowLoadingDots"
      class="pointer-events-none absolute top-2 z-10 flex h-7 w-7 items-center justify-center gap-0.5 rounded-full bg-[rgba(0,0,0,0.65)]"
    >
      <div
        v-for="(_, index) in 3"
        :key="index"
        class="animate-dot h-1 w-1 rounded-full bg-[#8e8e8e]"
        :style="{ animationDelay: `${index * 0.15}s` }"
      ></div>
    </div>

    <!-- 进度圈 -->
    <template v-if="isInProgress">
      <div class="absolute top-1 z-10 h-[34px] w-[34px] rounded-full">
        <Knob
          v-model="progressValue"
          valueColor="#5bb1a6"
          readonly
          :strokeWidth="5"
        />
      </div>
      <div
        class="absolute bottom-1 z-[21] inline-block scale-75 rounded bg-[#5bb1a6] p-px text-center leading-3 text-white"
      >
        {{ progressValue }}%
      </div>
    </template>
  </div>
</template>

<script lang="ts" setup>
import { computed, onUnmounted, ref, watch } from 'vue'

import doneUrl from '@/assets/images/done.png'
import rejectedUrl from '@/assets/images/rejected.png'
import writeUrl from '@/assets/images/write.png'

// 类型定义
type StatusType = 'default' | 'wating' | 'done' | 'rejected'

// 属性定义
const props = defineProps({
  avatarUrl: {
    type: String,
    default: '',
  },
  isOnline: {
    type: Boolean,
    default: false,
  },
  status: {
    type: String as () => StatusType | String,
    default: 'default',
    validator: (value: string): boolean => {
      return ['default', 'wating', 'done', 'rejected'].includes(value)
    },
  },
})

// 状态管理
const progressValue = ref(0)
let animationFrame: number | null = null

// 状态图标映射
const statusIconMap = {
  default: writeUrl,
  done: doneUrl,
  rejected: rejectedUrl,
} as const

// 计算属性
const shouldShowOfflineOverlay = computed(
  () => !props.isOnline && props.status !== 'wating'
)

const shouldShowStatusIcon = computed(
  () =>
    (props.status === 'default' &&
      (progressValue.value === 0 || progressValue.value === 100)) ||
    props.status === 'done' ||
    props.status === 'rejected'
)

const shouldShowLoadingDots = computed(
  () =>
    props.status === 'wating' ||
    (progressValue.value > 0 && progressValue.value < 100)
)

const isInProgress = computed(
  () => progressValue.value > 0 && progressValue.value < 100
)

// 开始进度动画
const startProgressAnimation = () => {
  if (progressValue.value < 100) {
    progressValue.value = Math.min(100, Math.round(progressValue.value + 1.9))
    animationFrame = requestAnimationFrame(startProgressAnimation)
  } else {
    stopProgressAnimation()
  }
}

// 停止进度动画
const stopProgressAnimation = () => {
  if (animationFrame !== null) {
    cancelAnimationFrame(animationFrame)
    animationFrame = null
  }
}

// 监听器
watch(
  () => props.status,
  (_, oldVal) => {
    if (oldVal === 'wating') {
      progressValue.value = 0
      startProgressAnimation()
    }
  }
)

// 组件卸载时的清理工作
onUnmounted(() => {
  stopProgressAnimation()
})
</script>

<style lang="scss" scoped>
@keyframes dotPulse {
  0%,
  100% {
    opacity: 0.3;
    transform: scale(1);
  }

  50% {
    opacity: 1;
    transform: scale(1.1);
  }
}

.animate-dot {
  animation: dotPulse 1s infinite;
}

:deep(.p-knob) {
  svg {
    width: 34px !important;
    height: 34px !important;

    .p-knob-text {
      display: none;
    }
  }
}
</style>
