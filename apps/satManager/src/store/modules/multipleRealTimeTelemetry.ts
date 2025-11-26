import { ParamGroupRes } from '@common/api/sat-basic/types/ParamTypes'
import { useStorage } from '@vueuse/core'

import { ref } from 'vue'

import { defineStore } from 'pinia'

export const multipleRealTimeTelemetryStore = defineStore(
  'multipleRealTimeTelemetry',
  () => {
    // 已选的包参数
    const selectedPackages = ref<ParamGroupRes[]>([])
    const setSelectedPackages = (params: ParamGroupRes[]) => {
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

    // 有卫星订阅的遥测包
    // { 卫星ID: { 包ID: [参数ID] } }
    const subscribedPackages = ref<{ [key: string]: string[] }>({})
    const setSubscribedPackages = (packages: { [key: string]: string[] }) => {
      subscribedPackages.value = packages
    }

    return {
      selectedPackages,
      setSelectedPackages,
      refreshCounter,
      setRefreshCounter,
      currentWindow,
      setCurrentWindow,
      subscribedPackages,
      setSubscribedPackages,
    }
  }
)
