<template>
  <div v-if="currentPlan" class="task-progress-container">
    <div class="task-progress-header">
      <span>
        {{ currentPlan?.scheduledStartTime?.replaceAll('-', '/') || '' }}
      </span>
      <span>
        {{ progressDescription }}
      </span>
      <span>
        {{ currentPlan?.scheduledEndTime?.replaceAll('-', '/') || '' }}
      </span>
    </div>

    <Progress
      class="task-progress-bar"
      :stroke-width="2"
      :show-text="false"
      stroke-linecap="square"
      :percentage="percentage"
      color="#909399"
    />
  </div>

  <div v-else class="task-progress-empty">无对应过境圈次</div>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'
import { useInstructionSendStore } from '@satManager/store/modules/InstructionSend'
import dayjs from 'dayjs'

import { computed, onBeforeUnmount, ref, watch } from 'vue'

import { Progress } from '@monorepo/ui'

const instructionSendStore = useInstructionSendStore()
const app = useAppStore()

const percentage = ref(0)
const progressDescription = ref('')
let timerId: ReturnType<typeof setTimeout> | null = null

const currentPlan = computed(() => instructionSendStore.currentPlan)

const getNowMs = () => {
  if (app.systemTime) {
    return dayjs.unix(Number(app.systemTime)).valueOf()
  }
  return Date.now()
}

const getPercentage = (planId: number | string) => {
  // 判断是否切换圈次若已切换原定时器不再执行
  if (!currentPlan.value || currentPlan.value.id !== planId) {
    return
  }

  const currentTimeMs = getNowMs()
  const startTime = new Date(currentPlan.value.scheduledStartTime).getTime()
  const endTime = new Date(currentPlan.value.scheduledEndTime).getTime()

  if (currentTimeMs >= endTime) {
    percentage.value = 100
    const dValue = (currentTimeMs - endTime) / 1000
    const minus = Math.floor(dValue / 60)
    const second = Math.floor(dValue % 60)
    progressDescription.value = `已过境${minus}分${second}秒`
  } else if (currentTimeMs >= startTime) {
    percentage.value = parseFloat(
      (((currentTimeMs - startTime) * 100.0) / (endTime - startTime)).toFixed(1)
    )
    const dValue = (endTime - currentTimeMs) / 1000
    const minus = Math.floor(dValue / 60)
    const second = Math.floor(dValue % 60)
    progressDescription.value = `离出境${minus}分${second}秒`
  } else {
    percentage.value = 0
    const dValue = (startTime - currentTimeMs) / 1000
    const minus = Math.floor(dValue / 60)
    const second = Math.floor(dValue % 60)
    progressDescription.value = `离过境${minus}分${second}秒`
  }

  timerId = setTimeout(() => {
    getPercentage(planId)
  }, 1000)
}

watch(
  () => currentPlan.value,
  (newVal) => {
    if (timerId) {
      clearTimeout(timerId)
      timerId = null
    }

    if (!newVal) {
      percentage.value = 0
      progressDescription.value = ''
      return
    }

    getPercentage(newVal.id)
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  if (timerId) {
    clearTimeout(timerId)
  }
})
</script>

<style scoped lang="scss">
.task-progress-container {
  display: flex;
  height: 100%;
  flex-direction: column;
  justify-content: space-between;
  background-color: var(--fill-base);
}

.task-progress-header {
  display: flex;
  width: 100%;
  padding: 8px 10px 4px;
  align-items: center;
  justify-content: space-between;
  font-size: 12.5px;
  color: var(--text-placeholder);
}

.task-progress-empty {
  display: flex;
  height: 100%;
  align-items: center;
  justify-content: center;
  background-color: var(--fill-base);
  color: var(--text-placeholder);
  font-size: 12.5px;
}

:deep(.task-progress-bar) {
  .el-progress-bar__outer {
    background-color: var(--fill-light);
  }

  .el-progress-bar__inner {
    background-color: var(--text-placeholder);
  }
}
</style>
