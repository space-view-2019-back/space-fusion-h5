/** 经营总览大屏领域类型 */
import type { ProjectStatus, ProjectType } from '@/mock/projects'

/** 签约项目分类，顺序即环形图展示顺序 */
export const FORMAL_CATEGORIES = [
  '智慧城市',
  '能源电力',
  '工业互联',
  '海洋装备',
  '其他',
] as const

/** 开拓项目分类，顺序即环形图展示顺序 */
export const EXPLORE_CATEGORIES = [
  '客户预研',
  '市场开拓',
  '技术预研',
  '战略预研',
] as const

/** 签约项目分类名 */
export type FormalCategory = (typeof FORMAL_CATEGORIES)[number]

/** 开拓项目分类名 */
export type ExploreCategory = (typeof EXPLORE_CATEGORIES)[number]

/** 签约项目在区间内的状态分布 */
export interface FormalStats {
  total: number
  active: number
  paused: number
  terminated: number
  finished: number
}

/** 开拓项目在区间内的状态分布 */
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

/** 单月统计明细：当月新立项项目的状态分布与分类构成 */
export interface MonthStats {
  formal: FormalStats
  explore: ExploreStats
  /** 签约项目分类构成 */
  formalCategory: Record<FormalCategory, number>
  /** 开拓项目分类构成 */
  exploreCategory: Record<ExploreCategory, number>
  /** 当月新签合同金额（万元） */
  contractTotal: number
  /** 当月预计到款金额（万元） */
  planReceive: number
}

/** 区间聚合后的统计口径 */
export interface RangeStats {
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
