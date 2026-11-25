import {
  BUDGET_YEAR,
  DELAY_THRESHOLD,
} from '../constants'
import type {
  BudgetStatus,
  FlatSubject,
  ProjectRow,
  RunStatus,
  SubjectTreeNode,
} from '../types'

export const resolveBudgetStatus = (
  budget: number | null,
  executed: number | null
): BudgetStatus => {
  if (!budget) return 'no-budget'
  return (executed ?? 0) > budget ? 'overspend' : 'surplus'
}

/** 按 code 前缀关系构建树 */
export const buildSubjectTree = (list: FlatSubject[]): SubjectTreeNode[] => {
  const map = new Map<string, SubjectTreeNode>()
  list.forEach((item) => {
    map.set(item.code, { ...item, children: [], depth: 0 })
  })

  const roots: SubjectTreeNode[] = []
  const stack: SubjectTreeNode[] = []

  list.forEach((item) => {
    const node = map.get(item.code)!
    while (stack.length && !item.code.startsWith(stack[stack.length - 1].code)) {
      stack.pop()
    }
    const parent = stack[stack.length - 1]
    if (parent) {
      node.parent = parent
      parent.children.push(node)
    } else {
      roots.push(node)
    }
    stack.push(node)
  })

  const setDepth = (nodes: SubjectTreeNode[], depth: number) => {
    nodes.forEach((node) => {
      node.depth = depth
      setDepth(node.children, depth + 1)
    })
  }
  setDepth(roots, 0)
  return roots
}

export const collectByDepth = (
  nodes: SubjectTreeNode[],
  depth: number,
  out: SubjectTreeNode[]
) => {
  nodes.forEach((node) => {
    if (node.depth === depth) {
      out.push(node)
      return
    }
    collectByDepth(node.children, depth, out)
  })
}

const parseYearName = (name: string) => {
  const matched = /^(\d{4})年\s*(.+)$/.exec(name)
  if (matched) {
    return { year: Number(matched[1]), name: matched[2] }
  }
  return { year: BUDGET_YEAR, name }
}

const collectAncestorNames = (node: SubjectTreeNode) => {
  const names: string[] = []
  let current: SubjectTreeNode | undefined = node
  while (current && current.depth > 0) {
    names.unshift(current.name)
    current = current.parent
  }
  return names
}

/** 树节点 → 列表/明细行（子节点金额向上汇总） */
export const toProjectRow = (node: SubjectTreeNode): ProjectRow => {
  const ancestors = collectAncestorNames(node)
  const parsed = parseYearName(node.name)
  const children = node.children.map(toProjectRow)
  const budget = children.length
    ? children.reduce((sum, child) => sum + (child.budget ?? 0), 0)
    : node.budget
  const executed = children.length
    ? children.reduce((sum, child) => sum + (child.executed ?? 0), 0)
    : node.executed

  return {
    code: node.code,
    name: parsed.name,
    displayName: node.name,
    year: parsed.year,
    fullName: ancestors.join(' / '),
    ownerPath: ancestors.slice(0, -1).join(' / '),
    budget,
    executed,
    variance: budget === null || executed === null ? null : budget - executed,
    rate: budget && executed !== null ? executed / budget : null,
    budgetStatus: resolveBudgetStatus(budget, executed),
    children,
  }
}

const yearProgress = (year: number, now = new Date()) => {
  const start = new Date(year, 0, 1).getTime()
  const end = new Date(year + 1, 0, 1).getTime()
  const ts = now.getTime()
  if (ts <= start) return 0
  if (ts >= end) return 1
  return (ts - start) / (end - start)
}

/** 根据叶子执行情况推断运行状态 */
export const resolveRunStatus = (
  node: SubjectTreeNode,
  year: number
): RunStatus => {
  if (node.runState) return node.runState

  const leaves: SubjectTreeNode[] = []
  const walk = (current: SubjectTreeNode) => {
    if (!current.children.length) {
      leaves.push(current)
      return
    }
    current.children.forEach(walk)
  }
  walk(node)

  if (leaves.every((leaf) => !leaf.executed)) return 'not-started'
  if (
    leaves.every(
      (leaf) =>
        leaf.budget !== null &&
        leaf.executed !== null &&
        leaf.executed >= leaf.budget
    )
  ) {
    return 'completed'
  }

  const budgetSum = leaves.reduce((sum, leaf) => sum + (leaf.budget ?? 0), 0)
  const executedSum = leaves.reduce(
    (sum, leaf) => sum + (leaf.executed ?? 0),
    0
  )
  const rate = budgetSum > 0 ? executedSum / budgetSum : null
  const progress = yearProgress(year)
  if (progress >= 0.5 && rate !== null && rate < progress - DELAY_THRESHOLD) {
    return 'not-executed'
  }
  return 'running'
}
