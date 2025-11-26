import { store } from '@quality/store'

import { ref, shallowRef } from 'vue'

import { defineStore } from 'pinia'

export const useProcessPlanningStore = defineStore('processPlanning', () => {
  const autoFormList = ref<any[]>([])
  const setAutoFormList = (data: any[]) => {
    autoFormList.value = data
  }

  // 流程发布节点
  const pushApprovalNodeList = ref<any[]>([])
  const setPushApprovalNodeList = (data: any[]) => {
    pushApprovalNodeList.value = data
  }

  const userSelect = shallowRef<any>([])
  const setUserSelect = (data: any) => {
    userSelect.value = data
    setDepartmentList(
      data.map((i: any) => ({
        label: i.label,
        value: i.value,
      }))
    )
    console.log(data, 'data ------------')
    // 递归设置用户昵称
    setUserNicknameMap(data)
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

  const departmentList = shallowRef<any>([])
  const setDepartmentList = (data: any) => {
    departmentList.value = data
  }

  const modelList = ref<{ label: string; value: string }[]>([])
  const setModelList = (data: any) => {
    modelList.value = data
  }
  return {
    autoFormList,
    setAutoFormList,
    pushApprovalNodeList,
    setPushApprovalNodeList,
    userSelect,
    setUserSelect,
    userNicknameMap,
    userMap,
    setUserNicknameMap,
    departmentList,
    setDepartmentList,
    modelList,
    setModelList,
  }
})

export function useProcessPlanningStoreHook() {
  return useProcessPlanningStore(store)
}
