import { store } from '@quality/store'

import { ref, shallowRef } from 'vue'

import { defineStore } from 'pinia'

export const useModelStore = defineStore('model', () => {
  const userSelect = shallowRef<any>([])
  const setUserSelect = (data: any) => {
    userSelect.value = data
    setDepartmentList(
      data.map((i: any) => ({
        label: i.label,
        value: i.value,
      }))
    )

    // 递归设置用户昵称
    setUserNicknameMap(data)
  }

  const departmentList = shallowRef<any>([])
  const setDepartmentList = (data: any) => {
    departmentList.value = data
  }

  const userNicknameMap = ref<{ [key: string]: string }>({})
  const userMap = ref<{ [key: string]: any }>({})
  const setUserNicknameMap = (data: any) => {
    data.forEach((i: any) => {
      userNicknameMap.value[i.value] = i.label
      userMap.value[i.value] = i
      if (i.children) {
        setUserNicknameMap(i.children)
      }
    })
  }

  return {
    userSelect,
    setUserSelect,
    userNicknameMap,
    userMap,
    setUserNicknameMap,
    departmentList,
    setDepartmentList,
  }
})

export function useModelStoreHook() {
  return useModelStore(store)
}
