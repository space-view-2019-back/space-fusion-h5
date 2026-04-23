import type { ContractListRequest } from '@bizOps/api/contract'

import { computed, ref } from 'vue'

import { useUserStore } from '@/store'

interface DeptOption {
  label: string
  value: string
}

export const useDepartmentFilter = (
  searchForm: Partial<ContractListRequest>
) => {
  const userStore = useUserStore()
  const selectedDeptId = ref<string>('')

  const deptOptions = computed<DeptOption[]>(() => {
    const result: DeptOption[] = []

    const flattenTree = (nodes: any[], level: number = 0) => {
      nodes.forEach((node) => {
        result.push({
          label: `${'  '.repeat(level)}${node.label || node.deptName}`,
          value: String(node.value ?? node.id),
        })
        if (Array.isArray(node.children) && node.children.length > 0) {
          flattenTree(node.children, level + 1)
        }
      })
    }

    flattenTree(userStore.deptList || [])
    return result
  })

  const findNodeByValue = (nodes: any[], targetValue: string): any | null => {
    for (const node of nodes || []) {
      if (String(node.value) === targetValue) {
        return node
      }
      if (Array.isArray(node.children) && node.children.length > 0) {
        const matchedNode = findNodeByValue(node.children, targetValue)
        if (matchedNode) {
          return matchedNode
        }
      }
    }
    return null
  }

  const collectMemberIds = (node: any, isRoot: boolean = false): string[] => {
    if (!node) {
      return []
    }
    const children = Array.isArray(node.children) ? node.children : []
    if (children.length === 0) {
      return isRoot ? [] : [String(node.value)]
    }

    return children.flatMap((child: any) => collectMemberIds(child, false))
  }

  const handleDepartmentChange = (deptId?: string) => {
    const currentDeptId = deptId ? String(deptId) : ''
    selectedDeptId.value = currentDeptId
    const selectedDept = deptOptions.value.find(
      (item) => item.value === currentDeptId
    )
    searchForm.department = selectedDept?.label?.trim() || ''
    searchForm.deptId = currentDeptId

    if (!currentDeptId) {
      searchForm.memberIdList = []
      return
    }

    const deptNode = findNodeByValue(userStore.userList as any[], currentDeptId)
    searchForm.memberIdList = collectMemberIds(deptNode, true)
  }

  const resetDepartmentFilter = () => {
    selectedDeptId.value = ''
    searchForm.department = ''
    searchForm.deptId = ''
    searchForm.memberIdList = []
  }

  const initDepartmentFilter = async () => {
    if (!userStore.deptList?.length) {
      await userStore.getDeptList()
    }
  }

  return {
    selectedDeptId,
    deptOptions,
    handleDepartmentChange,
    resetDepartmentFilter,
    initDepartmentFilter,
  }
}
