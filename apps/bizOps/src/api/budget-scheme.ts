import request from '@bizOps/utils/request'

/**
 * 创建预算计划
 */
export function createBudgetSchemeApi(data: SchemeCreateDTO) {
  return request.postJson<any>(
    '/space-fusion-biz-ops/budget-scheme/create',
    data
  )
}

/**
 * 编辑预算计划
 */
export function editBudgetSchemeApi(data: SchemeCreateDTO) {
  return request.postJson<any>(
    '/space-fusion-biz-ops/budget-scheme/update',
    data
  )
}

/**
 * 删除预算计划
 */
export function removeBudgetSchemeApi(data: {
  dataId: string
  nodeVos: any[]
}) {
  return request.postJson<any>(
    '/space-fusion-biz-ops/budget-scheme/remove',
    data
  )
}

/**
 * 获取预算计划列表
 */
export function getBudgetSchemeListApi(data: any) {
  return request.postJson<SchemeQueryDTO>(
    '/space-fusion-biz-ops/budget-scheme/listPage',
    data
  )
}

export interface SchemeCreateDTO {
  id?: string
  /**
   * 预算模板ID（必传）
   */
  budgetTemplateId: number | string
  /**
   * 审批信息
   */
  nodeVos?: any[]
  /**
   * 项目ID
   */
  projectId?: string
  /**
   * 预算年度（不传默认当前年）；同项目同年只允许一张单
   */
  budgetYear?: number
  /**
   * 预览JSON回传
   */
  schemeJson: string
  /**
   * 计划名称
   */
  schemeName?: string
  [property: string]: any
}

/**
 * 收款计划查询
 */
export interface SchemeQueryDTO {
  /**
   * countId
   */
  countId?: string
  /**
   * 当前页
   */
  current?: number
  /**
   * 单页分页条数限制
   */
  maxLimit?: number
  /**
   * 自动优化 COUNT SQL
   */
  optimizeCountSql?: boolean
  /**
   * {@link #optimizeJoinOfCountSql()}
   */
  optimizeJoinOfCountSql?: boolean
  /**
   * 排序字段信息
   */
  orders?: OrderItem[]
  /**
   * 查询数据列表
   */
  records?: BudgetScheme[]
  schemeName?: string
  /**
   * 是否进行 count 查询
   */
  searchCount?: boolean
  /**
   * 每页显示条数，默认 10
   */
  size?: number
  /**
   * 总数
   */
  total?: number
  [property: string]: any
}

/**
 * com.baomidou.mybatisplus.core.metadata.OrderItem
 *
 * OrderItem
 */
export interface OrderItem {
  /**
   * 是否正序排列，默认 true
   */
  asc?: boolean
  /**
   * 需要进行排序的字段
   */
  column?: string
  [property: string]: any
}

/**
 * BudgetScheme
 */
export interface BudgetScheme {
  /**
   * ID
   */
  id?: string
  /**
   * 计划名称
   */
  schemeName?: string
  /**
   * 预算模板ID
   */
  budgetTemplateId?: number | string
  /**
   * 模板名称
   */
  templateName?: string
  /**
   * 项目ID
   */
  projectId?: string
  /**
   * 预算年度
   */
  budgetYear?: number
  /**
   * 数据口径
   */
  dataScope?: number | string
  /**
   * 最后更新时间
   */
  updatedAt?: string
  /**
   * 最后更新人
   */
  updatedBy?: string
  /**
   * 版本ID
   */
  versionId?: string
  /**
   * 请求ID
   */
  requestId?: string
  /**
   * 流程ID
   */
  processId?: string
  /**
   * 流程状态
   */
  processStatus?: number
  /**
   * 流程锁定
   */
  processLock?: boolean
  schemeJson?: string
  [property: string]: any
}

/**
 * 更改JSON
 *
 * MapDiffJsonData
 */
export interface MapDiffJsonData {
  '0'?: The0
  [property: string]: any
}

/**
 * 0
 */
export interface The0 {
  /**
   * json 数据
   */
  jsonData?: MapObject
  /**
   * 操作类型
   */
  operationType?: number
  [property: string]: any
}

/**
 * json 数据
 *
 * MapObject
 */
export interface MapObject {
  key?: { [key: string]: any }
  [property: string]: any
}

/**
 * <p>
 *
 * </p>
 *
 * RRevenueSchemeNode
 */
export interface RRevenueSchemeNode {
  /**
   * 计划完成时间
   */
  completeEndDate?: string
  /**
   * 创建时间
   */
  createdAt?: string
  /**
   * 创建人
   */
  createdBy?: number
  /**
   * 删除标识
   */
  delFlag?: number
  /**
   * 计划结束时间
   */
  endDate?: string
  /**
   * 附件列表
   */
  fileHistoryList?: string
  /**
   * ID
   */
  id?: number
  /**
   * 节点金额
   */
  nodeAmount: number
  /**
   * 节点ID
   */
  nodeId?: number
  /**
   * 计划内容
   */
  planContent?: string
  /**
   * 责任人ID
   */
  responsiblePersonId?: number
  /**
   * 责任人
   */
  responsiblePersonUser?: string
  /**
   * 计划ID
   */
  schemeId?: number
  /**
   * 最后更新时间
   */
  updatedAt?: string
  /**
   * 最后更新人
   */
  updatedBy?: number
  /**
   * 版本ID
   */
  versionId?: number
  [property: string]: any
}
