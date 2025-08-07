import { ref, shallowRef } from 'vue'

import { defineStore } from 'pinia'

export const useWorkingHours = defineStore('workingHours', () => {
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

  const userListAllMap = ref<{ [key: string]: any }>({})
  const setUserListAll = (
    data: {
      id: string
      nickname: string
      avatar: string
    }[]
  ) => {
    data.forEach((i: any) => {
      userListAllMap.value[i.id] = i
    })
  }

  // state
  // 展示工时 | 填报配置
  const isShowWorkingHours = ref<boolean>(false)
  // 展示导出
  const isShowExport = ref<boolean>(false)
  // 展示分类配置
  const isShowClassifySetting = ref<boolean>(false)

  // actions
  const setIsShowWorkingHours = (isShow: boolean) => {
    isShowWorkingHours.value = isShow
  }

  const setIsShowExport = (isShow: boolean) => {
    isShowExport.value = isShow
  }

  const setClassifySetting = (isShow: boolean) => {
    isShowClassifySetting.value = isShow
  }

  return {
    isShowWorkingHours,
    setIsShowWorkingHours,
    isShowExport,
    setIsShowExport,
    isShowClassifySetting,
    setClassifySetting,
    userSelect,
    setUserSelect,
    departmentList,
    setDepartmentList,
    userNicknameMap,
    setUserNicknameMap,
    userListAllMap,
    setUserListAll,
  }
})
