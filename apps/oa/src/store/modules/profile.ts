import { ref, shallowRef } from 'vue'

import { defineStore } from 'pinia'

import { store } from '@oa/store'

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
  const deptListMap = ref<{ [key: string]: any }>({})
  const setDeptList = (data: any) => {
    deptList.value = data
    function flattenTree(data: any, result: any = []) {
      for (const node of data) {
        result.push(node) // 添加当前节点
        if (node.children && node.children.length > 0) {
          flattenTree(node.children, result) // 递归处理子节点
        }
      }
      return result
    }

    flattenTree(data).forEach((i: any) => {
      deptListMap.value[i.id] = i
    })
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
    deptListMap,
  }
})

export function useProfileStoreHook() {
  return useProfileStore(store)
}
