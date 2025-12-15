import { ref } from 'vue'

import { defineStore } from 'pinia'

export const useInstructionSendStore = defineStore('instructionSend', () => {
  /**
   * 当前圈次状态
   */
  const queueStatus = ref<number | null>(null)
  const setQueueStatus = (status: number | null) => {
    queueStatus.value = status
  }

  /**
   * 当前圈次计划
   */
  const currentPlan = ref<any>(null)
  const setCurrentPlan = (plan: any) => {
    currentPlan.value = plan
  }

  /**
   * 判读参数数据
   */
  const judgeParamData = ref<any[]>([])
  const setJudgeParamData = (data: any[]) => {
    judgeParamData.value = data
  }

  return {
    queueStatus,
    setQueueStatus,
    currentPlan,
    setCurrentPlan,
    judgeParamData,
    setJudgeParamData,
  }
})

