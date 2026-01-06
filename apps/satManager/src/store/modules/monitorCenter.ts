import { ref } from 'vue'

import { defineStore } from 'pinia'

export const useMonitorCenterStore = defineStore('monitorCenter', () => {
  // 当前选中的卫星
  const satellite = ref<any>(null)
  const setSatellite = (sat: any) => {
    satellite.value = sat
  }

  // 是否显示关键信息
  const isShowKeyInformations = ref(true)
  const setIsShowKeyInformations = (show: boolean) => {
    isShowKeyInformations.value = show
  }

  // 是否显示运控中心
  const showTransitInformation = ref(false)
  const setShowTransitInformation = (show: boolean) => {
    showTransitInformation.value = show
  }

  // 卫星选项列表
  const satelliteOptions = ref<any[]>([])
  const setSatelliteOptions = (options: any[]) => {
    satelliteOptions.value = options
  }

  return {
    satellite,
    setSatellite,
    isShowKeyInformations,
    setIsShowKeyInformations,
    showTransitInformation,
    setShowTransitInformation,
    satelliteOptions,
    setSatelliteOptions,
  }
})
