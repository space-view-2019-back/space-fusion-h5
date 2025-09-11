import { ref, shallowRef } from 'vue'

import { defineStore } from 'pinia'

import { store } from '@oa/store'

export const useExamStore = defineStore('exam', () => {
  const classifyMap = ref<any>({})
  const setClassifyMap = (data: any) => {
    classifyMap.value = data
  }

  const classifyList = ref<any>([])
  const setClassifyList = (data: any) => {
    classifyList.value = data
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

  // 考试分类
  const examClassifyMap = ref<any>({})
  const setExamClassifyMap = (data: any) => {
    examClassifyMap.value = data
    console.log(data, ' data ----')
  }

  const examClassifyList = ref<any>([])
  const setExamClassifyList = (data: any) => {
    examClassifyList.value = data
  }

  // 任务Id
  const taskId = ref<any>('')
  const setTaskId = (id: string) => {
    taskId.value = id
  }

  return {
    classifyMap,
    setClassifyMap,
    userSelect,
    setUserSelect,
    departmentList,
    setDepartmentList,
    userNicknameMap,
    userMap,
    setUserNicknameMap,
    classifyList,
    setClassifyList,
    examClassifyMap,
    setExamClassifyMap,
    examClassifyList,
    setExamClassifyList,
    setDeptList,
    deptList,
    taskId,
    setTaskId,
  }
})

export function useExamStoreHook() {
  return useExamStore(store)
}
