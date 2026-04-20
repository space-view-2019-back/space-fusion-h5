import { store } from '@oa/store'

import { ref, shallowRef } from 'vue'

import { defineStore } from 'pinia'

export const useDataBaseStore = defineStore('dataBase', () => {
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

  // 聊天助手ID
  const chatId = ref<string>('')
  const setChatId = (data: string) => {
    chatId.value = data
  }

  // 知识库列表
  const dataBaseList = ref<any[]>([])
  const setDataBaseList = (data: any[]) => {
    dataBaseList.value = data
  }

  // 可用的知识库列表
  const availableDataBaseList = ref<any[]>([])
  const setAvailableDataBaseList = (data: any[]) => {
    availableDataBaseList.value = data
  }

  // 勾选的知识库列表
  const checkedDataIdList = ref<any[]>([])
  const setCheckedDataIdList = (data: any[]) => {
    checkedDataIdList.value = data
  }

  // 任务Id
  const taskId = ref<any>('')
  const setTaskId = (id: string) => {
    taskId.value = id
  }

  return {
    userSelect,
    setUserSelect,
    departmentList,
    setDepartmentList,
    userNicknameMap,
    setUserNicknameMap,
    userMap,
    chatId,
    setChatId,
    dataBaseList,
    setDataBaseList,
    availableDataBaseList,
    setAvailableDataBaseList,
    checkedDataIdList,
    setCheckedDataIdList,
    taskId,
    setTaskId,
  }
})

export function useDataBaseStoreHook() {
  return useDataBaseStore(store)
}
