import { computed } from 'vue'

import { useUserStore } from '@/store'

export interface DeptOption {
  /** 带层级缩进的展示文案 */
  label: string
  /** 部门ID */
  value: string
  level: number
}

/**
 * 部门下拉选项（基于用户 store 的部门树扁平化）
 */
export const useDeptOptions = () => {
  const userStore = useUserStore()

  const deptOptions = computed<DeptOption[]>(() => {
    const result: DeptOption[] = []

    const walk = (nodes: any[], level: number) => {
      ;(nodes || []).forEach((node) => {
        if (!node) return
        const name = node.label || node.deptName
        const value = node.value ?? node.id
        if (name && value != null) {
          result.push({
            label: `${'  '.repeat(level)}${name}`,
            value: String(value),
            level,
          })
        }
      })
    }

    walk(userStore.deptList as any[])
    return result
  })

  /** 部门ID → 部门名称 */
  const getDeptName = (deptId?: string | number): string => {
    if (deptId === undefined || deptId === null || deptId === '') return ''
    const hit = deptOptions.value.find((item) => item.value === String(deptId))
    return hit ? hit.label.trim() : ''
  }

  return { deptOptions, getDeptName }
}
