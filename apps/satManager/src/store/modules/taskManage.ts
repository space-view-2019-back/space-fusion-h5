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
  }

  return { caretakerList, setCaretakerList, stationList, setStationList }
})
