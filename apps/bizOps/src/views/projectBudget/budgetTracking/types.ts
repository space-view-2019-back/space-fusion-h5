/** 经费执行状态 */
export type BudgetStatus = 'no-budget' | 'overspend' | 'surplus'

/** 项目运行状态 */
export type RunStatus =
  | 'not-started'
  | 'running'
  | 'completed'
  | 'paused'
  | 'delayed'

/** 扁平科目原始数据（金额单位：元） */
export interface FlatSubject {
  code: string
  name: string
  parentCode: string | null
  budget: number | null
  executed: number | null
  runState?: RunStatus
}

/** 树节点（构建过程用） */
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
