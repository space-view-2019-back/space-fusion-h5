import { reactive } from 'vue'

import { defineStore } from 'pinia'

type Option = {
  label: string
  value: string
  children?: []
}

// setup
export const useBaseData = defineStore('baseData', () => {
  // state
  const options = reactive<{ [key: string]: Option[] }>({
    areaOptions: [],
  })

  // actions
  function addOptions(key: string, value: Option[]) {
    options[key] = value
  }

  return {
    options,
    addOptions,
  }
})
