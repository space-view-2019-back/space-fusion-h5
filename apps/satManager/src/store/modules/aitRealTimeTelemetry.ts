import {
  LastTelemetryPlan,
  ParamAssignInfo,
} from '@common/api/sat-basic/constellation'
import { queryAuthedParamGroupRES } from '@common/api/sat-basic/types/UserModelTypes'

import { ref } from 'vue'

import { defineStore } from 'pinia'

import Bus from '@/utils/eventbus'

interface Node {
  l: string
  v: string
  k: string
}

export const useAitRealTimeTelemetryStore = defineStore(
  'aitRealTimeTelemetry',
  () => {
    // 已选的包参数
    const selectedPackages = ref<Node[]>([])
    const setSelectedPackages = (params: Node[]) => {
      selectedPackages.value = params
    }

    // 动态更新标记
    const refreshCounter = ref<number>(0)
    const setRefreshCounter = (counter: number) => {
      refreshCounter.value = counter
    }

    // 当前窗口
    const currentWindow = ref<any>(null)
    const setCurrentWindow = (window: any) => {
      currentWindow.value = window
    }

    return {
      selectedPackages,
      setSelectedPackages,
      refreshCounter,
      setRefreshCounter,
      currentWindow,
      setCurrentWindow,
    }
  }
)
