/** 经营总览大屏领域类型 */

export type ProjectType = '开拓' | '正式'

export type ProjectStatus =
  | '进行中'
  | '运行中'
  | '暂停'
  | '终止'
  | '完结'
  | '已转化'
  | '初步立项'

export type WarnLevel = 'normal' | 'warn' | 'danger' | 'paused'

export interface ProjectItem {
  id: string
  name: string
  code: string
  type: ProjectType
  status: ProjectStatus
  owner: string
  budgetTotal: number | null
  budgetUsed: number
  contractAmount: number
  receivedAmount: number
  financeBalance: number
  warn: WarnLevel
}

export interface RiskItem {
  id: string
  projectName: string
  reason: string
  level: 'warn' | 'danger'
  metric: string
}

export interface ContractItem {
  id: string
  project: string
  type: '收款' | '付款'
  amount: number
  received?: number
  paid?: number
  status: string
}

export interface FinanceRow {
  project: string
  subject: string
  opening: number
  period: number
  balance: number
  syncTime: string
}

/** 清单弹窗的数据类型 */
export type ListKind = 'project' | 'contract' | 'finance' | 'risk'

/** 项目筛选条件 */
export interface ProjectFilter {
  type?: ProjectType
  status?: ProjectStatus
  keyword?: string
}

/** 清单弹窗打开的目标 */
export interface ListTarget {
  kind: ListKind
  filter: ProjectFilter
}

/** KPI 卡片 */
export interface KpiItem {
  key: string
  label: string
  value: string | number
  sub: string
  danger?: boolean
  target: ListTarget
}
