import { store } from '@quality/store'

import { ref, shallowRef } from 'vue'

import { defineStore } from 'pinia'

export const useProcessPlanningStore = defineStore('processPlanning', () => {
  const autoFormList = ref<any[]>([])
  const setAutoFormList = (data: any[]) => {
    autoFormList.value = data
  }

  return {
    autoFormList,
    setAutoFormList,
  }
})

export function useProcessPlanningStoreHook() {
  return useProcessPlanningStore(store)
}
