import { ref } from 'vue'

import { defineStore } from 'pinia'

import { store } from '@oa/store'

export const useDocumentManageStore = defineStore('documentManage', () => {
  const userSelect = ref<any>([])
  const setUserSelect = (data: any) => {
    console.log(data, 'userSelect')

    userSelect.value = data
  }

  return {
    userSelect,
    setUserSelect,
  }
})

export function useDocumentManageStoreHook() {
  return useDocumentManageStore(store)
}
