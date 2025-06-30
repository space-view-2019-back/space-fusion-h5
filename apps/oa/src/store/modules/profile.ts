import { ref, shallowRef } from 'vue'

import { defineStore } from 'pinia'

import { store } from '@/store'

export const useProfileStore = defineStore('profile', () => {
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

  // 部门列表
  const deptList = ref([])
  const setDeptList = (data: any) => {
    deptList.value = data
  }

  const departmentList = shallowRef<any>([])
  const setDepartmentList = (data: any) => {
    departmentList.value = data
  }

  const getDepartmentName = (id: string) => {
    return departmentList.value.find((i: any) => i.value == id)?.label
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
    departmentList,
    setDepartmentList,
    userNicknameMap,
    userMap,
    setUserNicknameMap,
    setDeptList,
    deptList,
    getDepartmentName,
  }
})

export function useProfileStoreHook() {
  return useProfileStore(store)
}
