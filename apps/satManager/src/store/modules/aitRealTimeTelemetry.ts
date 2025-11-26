import { ParamGroupRes } from '@common/api/sat-basic/types/ParamTypes'
import { useStorage } from '@vueuse/core'

import { ref } from 'vue'

import { defineStore } from 'pinia'

export const aitMultipleRealTimeTelemetryStore = defineStore(
  'aitRealTimeTelemetry',
  () => {
    // 已选的包参数
    const selectedPackages = ref<ParamGroupRes[]>([])
    const setSelectedPackages = (params: ParamGroupRes[]) => {
      selectedPackages.value = params
    }

    const satelliteIdsLocalKey = 'aitSatelliteIds'
    const satelliteIds = useStorage<string[]>(satelliteIdsLocalKey, [])
    const setSatelliteIds = (data: string[]) => {
      satelliteIds.value = data
    }

    const selectedSatelliteList = ref<any[]>([])
    const setSelectedSatelliteList = (params: any[]) => {
      selectedSatelliteList.value = params
    }

    // 卫星ID MAP
    const satelliteIdMap = ref<{ [key: string]: any }>({})

    const setSatelliteIdMap = (satelliteList: any) => {
      const deepData = (data: any) => {
        data.forEach((i: any) => {
          satelliteIdMap.value[i.value] = i
          if (i.children) {
            deepData(i.children)
          }
        })
      }
      deepData(satelliteList)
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
      satelliteIdMap,
      setSatelliteIdMap,
      satelliteIds,
      setSatelliteIds,
      selectedSatelliteList,
      setSelectedSatelliteList,
    }
  }
)
