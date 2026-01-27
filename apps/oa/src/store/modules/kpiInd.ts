import { store } from '@oa/store'

import { ref, shallowRef } from 'vue'

import { defineStore } from 'pinia'

export const useKpiIndStore = defineStore('kpiInd', () => {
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
    console.log(data, 'data ------------')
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

  // kpi分类
  const kpiClassifyMap = ref<any>({})
  const setKpiClassifyMap = (data: any) => {
    kpiClassifyMap.value = data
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

  const kpiClassifyList = ref<any>([])
  const setKpiClassifyList = (data: any) => {
    kpiClassifyList.value = data
    const map = convertTreeToMap(data)
    setKpiClassifyMap(map)
  }

  // 任务id
  const taskId = ref<any>('')
  const setTaskId = (data: any) => {
    taskId.value = data
  }

  const scoreStandard = ref<any[]>([])
  const setScoreStandard = (data: any) => {
    scoreStandard.value = data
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
    kpiClassifyMap,
    setKpiClassifyMap,
    kpiClassifyList,
    setKpiClassifyList,
    setDeptList,
    deptList,
    deptListMap,
    getDepartmentName,
    taskId,
    setTaskId,
    setUserListAll,
    userListAllMap,
    scoreStandard,
    setScoreStandard,
  }
})

export function useKpiIndStoreHook() {
  return useKpiIndStore(store)
}
