import { ref, shallowRef } from 'vue'

import { defineStore } from 'pinia'

export const useTaskManageStore = defineStore('taskManage', () => {
  // 值班人员列表
  const caretakerList = ref<any[]>([])
  const setCaretakerList = (params: any[]) => {
    caretakerList.value = params
  }

  // 地面站列表
  const stationList = ref<any[]>([])
  const setStationList = (params: any[]) => {
    stationList.value = params
    setStationIdMap(params)
  }

  // 地面站IdMap
  const stationIdMap = ref<{ [key: string]: any }>({})
  const setStationIdMap = (params: any[]) => {
    params.forEach((item: any) => {
      if (item.stationList) {
        item.stationList.forEach((station: any) => {
          stationIdMap.value[station.id] = station
        })
      }
    })
  }

  const systemTime = ref<string>('')
  const setSystemTime = (params: string) => {
    systemTime.value = params
  }


  // 表格高度
  const tableHeight = ref<number>(0)
  const setTableHeight = (params: number) => {
    tableHeight.value = params
  }

  return {
    caretakerList,
    setCaretakerList,
    stationList,
    setStationList,
    systemTime,
    setSystemTime,
    stationIdMap,
    tableHeight,
    setTableHeight,
  }
})
