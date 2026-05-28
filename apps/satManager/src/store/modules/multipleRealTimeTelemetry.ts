import { ParamGroupRes } from '@common/api/sat-basic/types/ParamTypes'
import { CustomParamDataList } from '@common/api/sat-basic/types/ParamTypes'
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

    // 闪烁配置（本地持久化）
    const flashEnabled = useStorage(
      'multipleRealTimeTelemetry-flashEnabled',
      true
    )
    const flashDuration = useStorage(
      'multipleRealTimeTelemetry-flashDuration',
      1000
    ) // 单位：毫秒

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

    const customParamMap = ref<Record<string, string[]>>({})
    const setCustomParamMap = (satelliteId: string, paramIds: string[]) => {
      customParamMap.value[satelliteId] = paramIds
    }

    const customParamDataList = ref<{ [key: string]: CustomParamDataList }>({})
    const setCustomParamDataList = (data: CustomParamDataList) => {
      customParamDataList.value[data.paramId] = data
    }

    return {
      selectedPackages,
      setSelectedPackages,
      flashEnabled,
      flashDuration,
      refreshCounter,
      setRefreshCounter,
      currentWindow,
      setCurrentWindow,
      subscribedPackages,
      setSubscribedPackages,
      customParamMap,
      setCustomParamMap,
      customParamDataList,
      setCustomParamDataList,
    }
  }
)
