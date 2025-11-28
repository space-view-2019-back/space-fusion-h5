import { SatelliteGroup } from '@common/api/sat-basic/types/UserModelTypes'

import { ref } from 'vue'

import { defineStore } from 'pinia'

export const orbitControlStore = defineStore('orbitControl', () => {
  // 已选的包参数
  const satelliteOptions = ref<SatelliteGroup[]>([])
  const setSatelliteOptions = (data: SatelliteGroup[]) => {
    satelliteOptions.value = data
  }

  const satelliteIdToNameMap = ref<Record<string, string>>({})
  const setSatelliteIdToNameMap = (data: Record<string, string>) => {
    satelliteIdToNameMap.value = data
  }

  return {
    satelliteOptions,
    setSatelliteOptions,
    satelliteIdToNameMap,
    setSatelliteIdToNameMap,
  }
})
