import { ref, shallowRef } from 'vue'

import { defineStore } from 'pinia'

import { FormDetailRes } from '../../api/low-code/types'

export const useLowCode = defineStore('lowCode', () => {
  // 表单详情
  const formDetail = ref<FormDetailRes | null>(null)

  const setFormDetail = (value: FormDetailRes) => {
    formDetail.value = value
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

  const groupSelect = shallowRef<any>([])
  const setGroupSelect = (data: any) => {
    groupSelect.value = data.map((i: any) => ({
      ...i,
      label: i.groupName,
      value: i.id,
    }))
  }

  const searchConfig = ref<any>({})
  const setSearchConfig = (data: any) => {
    searchConfig.value = data
  }

  return {
    formDetail,
    setFormDetail,
    userSelect,
    setUserSelect,
    departmentList,
    setDepartmentList,
    userNicknameMap,
    setUserNicknameMap,
    userMap,
    groupSelect,
    setGroupSelect,
    searchConfig,
    setSearchConfig,
  }
})
