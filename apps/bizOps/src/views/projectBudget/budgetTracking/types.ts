/** 经费执行状态（由预算/已执行推算） */
export type BudgetStatus = 'no-budget' | 'overspend' | 'surplus'

/** 项目执行状态（对齐接口 execStatus） */
export type RunStatus =
  | 'not-started'
  | 'not-executed'
  | 'running'
  | 'completed'

/** 扁平科目原始数据（仅 mock/tree 兼容） */
export interface FlatSubject {
  code: string
  name: string
  parentCode: string | null
  budget: number | null
  executed: number | null
  runState?: RunStatus
}

/** 树节点（仅 mock/tree 兼容） */
export interface SubjectTreeNode extends FlatSubject {
  children: SubjectTreeNode[]
  depth: number
  parent?: SubjectTreeNode
}

/** 列表/明细行 */
export interface ProjectRow {
  code: string
  name: string
  displayName: string
  year: number
  fullName: string
  ownerPath: string
  projectType?: number
  projectNumber?: string
  budget: number | null
  executed: number | null
  variance: number | null
  rate: number | null
  budgetStatus: BudgetStatus
  runStatus?: RunStatus
  children: ProjectRow[]
}

export interface SelectOption<T = string | number> {
  label: string
  value: T
}

export interface BudgetSummary {
  budget: number
  executed: number
  variance: number
  rate: number | null
  projectCount: number
}
