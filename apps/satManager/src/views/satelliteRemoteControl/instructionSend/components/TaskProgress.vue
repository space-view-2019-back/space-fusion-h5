<template>
  <div v-if="currentPlan" class="task-progress-container">
    <Progress
      class="task-progress-bar"
      :stroke-width="5"
      :show-text="false"
      stroke-linecap="square"
      :percentage="percentage"
      :color="percentageColors"
    />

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

      <!-- 圈次选择 -->
      <Button @click="isPlanSelectVisible = true" size="small">
        {{ currentPlan?.code || '选择圈次' }}
      </Button>
    </div>
  </div>

  <div v-else class="task-progress-empty">无对应过境圈次</div>

  <PlanSelectDialog v-model="isPlanSelectVisible" :satellite-id="satelliteId" />
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'
import PlanSelectDialog from '@satManager/views/satelliteRemoteControl/instructionGenerator/components/PlanSelectDialog.vue'

import { computed, onBeforeUnmount, ref, watch } from 'vue'

import { Button, Progress } from '@monorepo/ui'

import { useProgressPercentage } from '@/utils/globalFunction'

import { useInstructionSendStore } from '../store/useInstructionSendStore'

const instructionSendStore = useInstructionSendStore()
const app = useAppStore()

const satelliteId = computed(() => app.satellite?.id)

// 使用进度计算函数
const { getProgressPercentage, percentageColors } = useProgressPercentage()

const percentage = ref(0)
const progressDescription = ref('')
const isPlanSelectVisible = ref(false)
let timerId: any = null

const currentPlan = computed(() => instructionSendStore.currentPlan)

const getPercentage = (planId: number) => {
  // 判断是否切换圈次若已切换原定时器不再执行
  if (!currentPlan.value || currentPlan.value.id !== planId) {
    return
  }

  const currentTime = new Date()
  const systemTime = currentTime.toISOString()

  // 使用 globalFunction 中的进度计算函数
  percentage.value = getProgressPercentage(currentPlan.value, systemTime)

  const currentTimeMs = currentTime.getTime()
  const startTime = new Date(currentPlan.value.scheduledStartTime).getTime()
  const endTime = new Date(currentPlan.value.scheduledEndTime).getTime()

  if (currentTimeMs >= endTime) {
    const dValue = (currentTimeMs - endTime) / 1000
    const minus = Math.floor(dValue / 60)
    const second = Math.floor(dValue % 60)
    progressDescription.value = `已过境${minus}分${second}秒`
  } else if (currentTimeMs >= startTime) {
    const dValue = (endTime - currentTimeMs) / 1000
    const minus = Math.floor(dValue / 60)
    const second = Math.floor(dValue % 60)
    progressDescription.value = `离出境${minus}分${second}秒`
  } else if (currentTimeMs < startTime) {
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
  width: 98%;
  padding: 0 10px 5px;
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
}

// 使用主题变量设置进度条颜色
:deep(.task-progress-bar) {
  .el-progress-bar__outer {
    background-color: var(--fill-light);
  }

  .el-progress-bar__inner {
    background-color: var(--text-placeholder);
  }
}
</style>
