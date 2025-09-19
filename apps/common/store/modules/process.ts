import { ref } from 'vue'

import { defineStore } from 'pinia'

import { store } from '../../store'

export const useProcessStore = defineStore('process', () => {
  const mode = ref<'process' | 'lowCode'>('lowCode')
  const step = ref<number>(0)
  const lowCodeForm = ref<any | null>(null)
  const hasProcessJson = ref(false)
  const drawerVisible = ref(false)
  const currentNode = ref<any | null>(null)
  const processInfo = ref<any | null>(null)

  const setMode = (value: 'process' | 'lowCode') => {
    mode.value = value
  }
  const setStep = (value: number) => {
    step.value = value
  }
  const setLowCodeForm = (value: any) => {
    lowCodeForm.value = value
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

  // 自定义重置方法，因为setup语法不支持$reset()
  const reset = () => {
    step.value = 0
    hasProcessJson.value = false
    drawerVisible.value = false
    currentNode.value = null
    processInfo.value = null
  }

  return {
    mode,
    step,
    lowCodeForm,
    hasProcessJson,
    drawerVisible,
    currentNode,
    processInfo,
    setMode,
    setStep,
    setLowCodeForm,
    setHasProcessJson,
    setDrawerVisible,
    setCurrentNode,
    setProcessInfo,
    reset,
  }
})

// Need to be used outside the setup
export function useProcessStoreWithOut() {
  return useProcessStore(store)
}
