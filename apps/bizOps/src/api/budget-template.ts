import request from '@/utils/request'

const BASE = '/space-fusion-biz-ops/budget-template'

/**
 * 预算模板 VO
 */
/** 模板适用项目类型：1-开拓项目，2-立项项目，空-通用 */
export enum BudgetTemplateProjectTypeEnum {
  EXPLORE = 1,
  ESTABLISH = 2,
}

export const BUDGET_TEMPLATE_PROJECT_TYPE_OPTIONS = [
  { label: '开拓项目', value: BudgetTemplateProjectTypeEnum.EXPLORE },
  { label: '立项项目', value: BudgetTemplateProjectTypeEnum.ESTABLISH },
  { label: '通用', value: null as unknown as number },
]

export interface BudgetTemplateVO {
  id?: number | string
  /**
   * 模板名称（唯一，最长 50）
   */
  name?: string
  /**
   * 模板说明（最长 200）
   */
  remark?: string
  /**
   * 排序
   */
  sort?: number
  /**
   * 适用项目类型：1-开拓项目，2-立项项目，空-通用
   */
  projectType?: number | null
  /**
   * 适用项目类型名称
   */
  projectTypeName?: string
  createdAt?: string
  createdBy?: number | string
  updatedAt?: string
  updatedBy?: number | string
  [property: string]: any
}

/**
 * 分页查询参数
 */
export interface QueryBudgetTemplateDTO {
  name?: string
  projectType?: number | null
  current?: number
  size?: number
  [property: string]: any
}

/**
 * 保存参数（id 为空为新增）
 */
export interface SaveBudgetTemplateDTO {
  id?: number | string
  name: string
  remark?: string
  sort?: number
  projectType?: number | null
  [property: string]: any
}

export interface PageResult<T> {
  records: T[]
  total: number
  current?: number
  size?: number
  [property: string]: any
}

export interface BudgetTemplateOption {
  label: string
  value: number | string
  [property: string]: any
}

/**
 * 预算模板分页列表
 */
export function getBudgetTemplateListPageApi(data: QueryBudgetTemplateDTO) {
  return request.postJson<PageResult<BudgetTemplateVO>>(
    `${BASE}/listPage`,
    data
  )
}

/**
 * 保存预算模板（id 为空为新增）
 */
export function saveBudgetTemplateApi(data: SaveBudgetTemplateDTO) {
  return request.postJson<number | string>(`${BASE}/save`, data)
}

/**
 * 删除预算模板（query 参数 id）
 */
export function removeBudgetTemplateApi(id: number | string) {
  return request.postJson<boolean>(
    `${BASE}/remove?id=${encodeURIComponent(String(id))}`,
    {}
  )
}

/**
 * 预算模板下拉选项
 */
export function getBudgetTemplateOptionsApi() {
  return request.postJson<BudgetTemplateOption[]>(`${BASE}/options`, {})
}
