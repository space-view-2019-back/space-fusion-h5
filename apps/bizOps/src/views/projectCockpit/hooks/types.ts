/** 项目看板驾驶舱领域类型 */

export type ContractNodeSide = '收款' | '付款'

export type ContractNodeStatus =
  | '已完成'
  | '部分到款'
  | '未开始'
  | '逾期'
  | '已付款'
  | '部分付款'

export type PlanNodeStatus = '未开始' | '进行中' | '已完成' | '逾期'

export type ErpPurchaseStatus = '已到货' | '部分到货' | '采购中' | '已取消'

export type ProgressReportType = '周进展' | '不定期上报'

/** 合同收付款节点 */
export interface ContractNode {
  id: string
  side: ContractNodeSide
  name: string
  planDate: string
  planAmount: number
  actualAmount: number
  actualDate?: string
  status: ContractNodeStatus
  confirmer?: string
}

/** 立项项目计划节点 */
export interface ProjectPlanNode {
  id: string
  name: string
  planDate: string
  actualDate?: string
  owner: string
  status: PlanNodeStatus
  progress: number
  remark?: string
}

/** ERP 物资采购单据 */
export interface ErpPurchaseRow {
  id: string
  poNo: string
  material: string
  spec: string
  qty: number
  unit: string
  amount: number
  supplier: string
  status: ErpPurchaseStatus
  planDate: string
  receiveDate?: string
}

/** ERP 采购汇总 */
export interface ErpSummary {
  total: number
  arrived: number
  inPurchase: number
  count: number
}

/** 开拓项目进展上报 */
export interface ProgressReportItem {
  id: string
  projectId: string
  projectName: string
  projectCode: string
  reportType: ProgressReportType
  content: string
  nextPlan: string
  risk?: string
  reporter: string
  reportTime: string
  attachments?: string[]
  pushed?: boolean
}

/** 预算科目执行 */
export interface BudgetSubject {
  name: string
  budget: number
  used: number
}

/** 项目费用支出构成 */
export interface ProjectCostItem {
  name: string
  value: number
}

/** 项目费用支出趋势月度点位 */
export interface ProjectCostTrendPoint {
  month: string
  cost: number
  cumCost: number
  cumPlan: number
}
