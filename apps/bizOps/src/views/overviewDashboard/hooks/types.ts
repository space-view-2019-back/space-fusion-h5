/** 经营总览大屏领域类型 */
import type { ProjectStatus, ProjectType } from '@/mock/projects'

/** 正式立项项目在区间内的状态分布 */
export interface FormalStats {
  total: number
  active: number
  paused: number
  terminated: number
  finished: number
}

/** 市场开拓项目在区间内的状态分布 */
export interface ExploreStats {
  total: number
  converted: number
  running: number
  paused: number
  terminated: number
  preliminary: number
}

export interface CategoryItem {
  name: string
  value: number
}

export interface PeriodSnapshot {
  formal: FormalStats
  explore: ExploreStats
  formalCategory: CategoryItem[]
  exploreCategory: CategoryItem[]
  /** 区间内新签合同金额（万元） */
  contractTotal: number
  /** 区间内已到款金额（万元） */
  receivedTotal: number
  /** 区间内预计到款金额（万元） */
  planReceive: number
  /** 区间内财经支出合计（万元） */
  financeExpenseTotal: number
}

export interface CashflowPoint {
  /** 所属月末日期 */
  date: string
  /** 当月到款（万元） */
  receive: number
  /** 当月财经支出（万元） */
  expense: number
}

export interface RiskItem {
  id: string
  projectName: string
  reason: string
  level: 'warn' | 'danger'
  metric: string
  /** 风险触发日期 */
  raisedDate: string
}

export interface ContractItem {
  id: string
  project: string
  type: '收款' | '付款'
  amount: number
  received?: number
  paid?: number
  status: string
  /** 合同签订日期 */
  signDate: string
}

export interface FinanceRow {
  project: string
  subject: string
  opening: number
  period: number
  balance: number
  syncTime: string
  /** 费用发生日期（月末） */
  occurDate: string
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
