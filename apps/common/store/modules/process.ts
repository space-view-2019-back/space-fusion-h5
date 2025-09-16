import { ref } from 'vue'

import { defineStore } from 'pinia'

import { store } from '../../store'

export const useProcessStore = defineStore('process', () => {
  const randomKey = ref('')
  const hasProcessJson = ref(false)
  const drawerVisible = ref(false)
  const currentNode = ref<any | null>(null)
  const processInfo = ref<any | null>(null)

  const setRandomKey = (value: string) => {
    randomKey.value = value
  }
  const setHasProcessJson = (value: boolean) => {
    hasProcessJson.value = value
  }
  const setDrawerVisible = (value: boolean) => {
    drawerVisible.value = value
    if (!value) {
      currentNode.value = null
    }
  }

  const setCurrentNode = (value: any) => {
    currentNode.value = value
  }
  const setProcessInfo = (value: any) => {
    processInfo.value = value
  }

  return {
    randomKey,
    hasProcessJson,
    drawerVisible,
    currentNode,
    processInfo,
    setRandomKey,
    setHasProcessJson,
    setDrawerVisible,
    setCurrentNode,
    setProcessInfo,
  }
})

// Need to be used outside the setup
export function useProcessStoreWithOut() {
  return useProcessStore(store)
}
