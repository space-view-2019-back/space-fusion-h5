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

    return {
      selectedPackages,
      setSelectedPackages,
    }
  }
)
