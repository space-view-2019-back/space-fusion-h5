import request from '@/utils/request'

const BASE = '/space-fusion-biz-ops/budget-analysis'

export interface BudgetAnalysisQueryDTO {
  /** 预算年度（本年），必填 */
  budgetYear: number
  /** 项目类型：1-开拓，2-立项；不传查两类 */
  projectType?: number | null
  /** 项目ID；不传查全部 */
  projectId?: string | number | null
  [property: string]: any
}

export interface BudgetAnalysisColumnVO {
  columnId?: number
  name?: string
  groupName?: string
  dataType?: number
  configType?: number
  [property: string]: any
}

export interface BudgetAnalysisRowVO {
  rowId?: string
  name?: string
  level?: number
  projectId?: string | number
  projectName?: string
  projectType?: number
  configId?: string | number
  detailName?: string
  amount?: number | null
  execAmount?: number | null
  diffAmount?: number | null
  rate?: number | null
  lastAmount?: number | null
  lastExecAmount?: number | null
  lastDiffAmount?: number | null
  lastRate?: number | null
  children?: BudgetAnalysisRowVO[]
  [property: string]: any
}

export interface BudgetAnalysisVO {
  budgetYear?: number
  columns?: BudgetAnalysisColumnVO[]
  totals?: BudgetAnalysisRowVO
  rows?: BudgetAnalysisRowVO[]
  [property: string]: any
}

/** 项目预算完成分析表 */
export function getBudgetAnalysisTableApi(data: BudgetAnalysisQueryDTO) {
  return request.postJson<BudgetAnalysisVO>(`${BASE}/table`, data)
}
