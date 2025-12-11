<template>
  <div v-if="currentPlan" class="flex h-full flex-col justify-between bg-white">
    <div class="flex w-[98%] justify-between px-[10px] py-[10px] text-[12.5px] text-[#909399]">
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
      :stroke-width="2"
      :show-text="false"
      stroke-linecap="square"
      :percentage="percentage"
      color="#909399"
    />
  </div>

  <div v-else class="flex h-full items-center justify-center bg-white text-gray-500">
    无对应过境圈次
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'

import { useInstructionSendStore } from '../store/useInstructionSendStore'
import { Progress } from '@monorepo/ui'

const instructionSendStore = useInstructionSendStore()

const percentage = ref(0)
const progressDescription = ref('')
let timerId: any = null

const currentPlan = computed(() => instructionSendStore.currentPlan)

const getPercentage = (planId: number) => {
  // 判断是否切换圈次若已切换原定时器不再执行
  if (!currentPlan.value || currentPlan.value.id !== planId) {
    return
  }

  const currentTime = Date.now()
  const startTime = new Date(currentPlan.value.scheduledStartTime).getTime()
  const endTime = new Date(currentPlan.value.scheduledEndTime).getTime()

  if (currentTime >= endTime) {
    percentage.value = 100
    const dValue = (currentTime - endTime) / 1000
    const minus = Math.floor(dValue / 60)
    const second = Math.floor(dValue % 60)
    progressDescription.value = `已过境${minus}分${second}秒`
  } else if (currentTime >= startTime) {
    percentage.value = parseFloat(
      (((currentTime - startTime) * 100.0) / (endTime - startTime)).toFixed(1)
    )
    const dValue = (endTime - currentTime) / 1000
    const minus = Math.floor(dValue / 60)
    const second = Math.floor(dValue % 60)
    progressDescription.value = `离出境${minus}分${second}秒`
  } else if (currentTime < startTime) {
    percentage.value = 0
    const dValue = (startTime - currentTime) / 1000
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

<style scoped lang="scss"></style>
