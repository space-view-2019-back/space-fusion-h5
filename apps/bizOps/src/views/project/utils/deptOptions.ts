import { computed } from 'vue'

import { useUserStore } from '@/store'
import { findUserDeptNode } from '@/utils/userDept'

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

/**
 * 责任部门下拉选项（取自用户树的部门节点）。
 * 与「选责任人后带出责任部门」同源：用户树里的部门 id 与 deptList 的 id
 * 不同源，混用会让下拉框找不到对应项而显示原始 id。
 */
export const useTreeDeptOptions = () => {
  const userStore = useUserStore()

  const treeDeptOptions = computed<DeptOption[]>(() => {
    const result: DeptOption[] = []
    const seen = new Set<string>()

    const walk = (nodes: any[], level: number) => {
      ;(nodes || []).forEach((node) => {
        if (!node) return
        const children = node.children || []
        if (!children.length) return
        const value = node.value ?? node.id
        const label = node.label ?? node.deptName
        if (value != null && label && !seen.has(String(value))) {
          seen.add(String(value))
          result.push({
            label: `${'  '.repeat(level)}${label}`,
            value: String(value),
            level,
          })
        }
        walk(children, level + 1)
      })
    }

    walk(userStore.userList as any[], 0)
    return result
  })

  return { treeDeptOptions }
}

/**
 * 项目责任部门的选项与「责任人 → 责任部门」反查。
 *
 * 部门列表（deptList）与用户树（userList）里的部门 id 不同源：
 * - 选项以部门列表为准，与后端已存的项目数据保持一致
 * - 用户树里多出来的部门补进选项，保证带出后能显示名称而不是原始 id
 */
export const useProjectDeptOptions = () => {
  const userStore = useUserStore()
  const { treeDeptOptions } = useTreeDeptOptions()

  const projectDeptOptions = computed<DeptOption[]>(() => {
    const result: DeptOption[] = []
    const names = new Set<string>()

    const walk = (nodes: any[], level: number) => {
      ;(nodes || []).forEach((node) => {
        if (!node) return
        const name = node.label || node.deptName
        const value = node.value ?? node.id
        if (name && value != null) {
          const label = String(name)
          if (!names.has(label)) {
            names.add(label)
            result.push({
              label: `${'  '.repeat(level)}${label}`,
              value: String(value),
              level,
            })
          }
        }
        walk(node.children || [], level + 1)
      })
    }

    walk(userStore.deptList as any[], 0)

    treeDeptOptions.value.forEach((item) => {
      const name = item.label.trim()
      if (names.has(name)) return
      names.add(name)
      result.push({ label: name, value: item.value, level: 0 })
    })

    return result
  })

  /**
   * 按责任人反查责任部门 id。
   * 用户树里的部门按名称对齐到部门列表的 id；部门列表没有该部门时用用户树的 id。
   */
  const getDeptIdByUser = (userId: string | number | null | undefined) => {
    const deptNode = findUserDeptNode(userStore.userList as any[], userId)
    if (!deptNode) return ''
    const deptName = String(deptNode.label ?? deptNode.deptName ?? '').trim()
    const matched = projectDeptOptions.value.find(
      (item) => item.label.trim() === deptName
    )
    if (matched) return matched.value
    const value = deptNode.value ?? deptNode.id
    return value === null || value === undefined ? '' : String(value)
  }

  return { projectDeptOptions, getDeptIdByUser }
}
