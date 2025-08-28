import { store } from '@planManage/store'

import { ref, shallowRef } from 'vue'

import { defineStore } from 'pinia'

export const useBaseStore = defineStore('base', () => {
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

  /**
   * 将树形数据转换为以ID为键的对象映射
   * @param data 树形数据数组
   * @returns 以ID为键的对象映射
   */
  function convertTreeToMap(data: any[]): any {
    const map: any = {}

    /**
     * 递归遍历树形结构，将所有节点添加到映射中
     * @param nodes 当前层级的节点数组
     */
    function traverse(nodes: any[]): void {
      for (const node of nodes) {
        // 将当前节点添加到映射中
        map[node.id] = node

        // 如果有子节点，递归处理
        if (node.children && node.children.length > 0) {
          traverse(node.children)
        }
      }
    }

    traverse(data)
    return map
  }

  const modelList = ref([])
  const setModelList = (data: any) => {
    modelList.value = data
    setModelListMap(data)
  }

  const modelListMap = ref<{ [key: string]: any }>({})
  const setModelListMap = (data: any) => {
    data.forEach((i: any) => {
      modelListMap.value[i.value] = i.label
    })
  }

  // 父节点选项
  const parentNodeList = ref([])
  const setParentNodeList = (data: any) => {
    parentNodeList.value = data
  }

  // 预览计划
  const previewPlan = ref<any>({})
  const setPreviewPlan = (data: any) => {
    previewPlan.value = data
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
    deptListMap,
    getDepartmentName,
    setUserListAll,
    userListAllMap,
    modelList,
    setModelList,
    modelListMap,
    parentNodeList,
    setParentNodeList,
    previewPlan,
    setPreviewPlan,
  }
})

export function useBaseStoreHook() {
  return useBaseStore(store)
}
