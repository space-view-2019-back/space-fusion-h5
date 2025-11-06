import request from '@/utils/request'

/**
 * 收款计划节点信息
 */
export interface ReceivableSchemeNodeVo {
  id?: string
  templateId?: string
  nodeName: string
  nodeType: number
  applyType: number
  sequence: number
  required: boolean
  applyKey: string
  autoApply: boolean
  description: string
  handleInfos?: any[]
}

/**
 * 合同节点信息
 */
export interface ReceivableSchemeContractNode {
  id?: string
  projectId: number
  contractId: number
  contractNodeId: number
}

/**
 * 创建收款计划参数
 */
export interface CreateReceivableSchemeParams {
  schemeName: string
  nodeVos: ReceivableSchemeNodeVo[]
  contractNodes: ReceivableSchemeContractNode[]
}

/**
 * 编辑收款计划参数
 */
export interface EditReceivableSchemeParams {
  id: string
  schemeName?: string
  nodeVos: ReceivableSchemeNodeVo[]
  contractNodes: ReceivableSchemeContractNode[]
  projectId: string
}

/**
 * 删除收款计划参数
 */
export interface DeleteReceivableSchemeParams {
  dataId: string
  nodeVos: ReceivableSchemeNodeVo[]
}

/**
 * 创建收款计划
 */
export function createReceivableSchemeApi(data: CreateReceivableSchemeParams) {
  return request.postJson<any>(
    '/space-fusion-biz-ops/receivable-scheme/create',
    data
  )
}

/**
 * 收款计划查询
 */
export function getReceivableSchemeListApi(data: any) {
  return request.postJson<PageSchemeQueryVO>(
    '/space-fusion-biz-ops/receivable-scheme/listPage',
    data
  )
}

/**
 * 编辑收款计划
 */
export function editReceivableSchemeApi(data: EditReceivableSchemeParams) {
  return request.postJson<any>(
    '/space-fusion-biz-ops/receivable-scheme/update',
    data
  )
}

/**
 * 删除收款计划
 */
export function removeReceivableSchemeApi(data: DeleteReceivableSchemeParams) {
  return request.postJson<any>(
    '/space-fusion-biz-ops/receivable-scheme/remove',
    data
  )
}

/**
 * 获取收款计划详情
 */
export function getReceivableSchemeDetailApi(id: string) {
  return request.post<DetailSchemeQueryVO[]>(
    '/space-fusion-biz-ops/receivable-scheme/detail',
    {
      dataId: id,
    }
  )
}

/**
 * 收款计划报表
 */
export function getReceivableSchemeReportApi(id: string) {
  return request.post<any>('/space-fusion-biz-ops/receivable-scheme/report', {
    dataId: id,
  })
}

/**
 * 收款计划查询
 * PageSchemeQueryVO
 */
export interface PageSchemeQueryVO {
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
  records?: SchemeQueryVO[]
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
 * 合同创建DTO
 *
 * SchemeQueryVO
 */
export interface SchemeQueryVO {
  /**
   * 节点列表
   */
  contractNodes?: SchemeNodeVo[]
  /**
   * 创建时间
   */
  createdAt?: string
  /**
   * 创建人
   */
  createdBy?: number
  /**
   * ID
   */
  id?: string
  /**
   * 流程ID
   */
  processId?: string
  /**
   * 流程锁定
   */
  processLock?: boolean
  /**
   * 审批状态
   */
  processStatus?: number
  /**
   * 请求ID
   */
  requestId?: number
  /**
   * 计划完成时间
   */
  schemeEndDate?: string
  /**
   * 计划名称
   */
  schemeName?: string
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

/**
 * 合同节点创建DTO
 *
 * SchemeNodeVo
 */
export interface SchemeNodeVo {
  /**
   * 已到款金额
   */
  actualAmount?: number
  /**
   * 实际到款时间
   */
  actualDate?: string
  /**
   * 实际到款差额=实际到款金额-计划到款金额
   */
  actualSubAmount?: number
  /**
   * 实际相差天数 = =实际到款时间-计划到款时间（负数表示提前到款）
   */
  actualSubDay?: number
  /**
   * 项目ID
   */
  contractId: number
  /**
   * 项目ID
   */
  contractNodeId: number
  /**
   * 合同编号
   */
  contractNumber?: string
  id: number
  /**
   * 收款节点金额
   */
  nodeAmount?: number
  /**
   * 收款节点名称
   */
  nodeName?: string
  /**
   * 原计划到款时间
   */
  plannedDate?: string
  /**
   * 项目ID
   */
  projectId: number
  /**
   * 项目编号
   */
  projectNumber?: string
  /**
   * 最后更新时间
   */
  updatedAt?: string
  /**
   * 版本ID
   */
  versionId?: number
  [property: string]: any
}

export interface DetailSchemeQueryVO {
  /**
   * 已到款金额
   */
  actualAmount?: number
  /**
   * 实际到款时间
   */
  actualDate?: string
  /**
   * 实际到款差额=实际到款金额-计划到款金额
   */
  actualSubAmount?: number
  /**
   * 实际相差天数 = =实际到款时间-计划到款时间（负数表示提前到款）
   */
  actualSubDay?: number
  /**
   * 项目ID
   */
  contractId: number
  /**
   * 项目ID
   */
  contractNodeId: number
  /**
   * 合同编号
   */
  contractNumber?: string
  id: number
  /**
   * 收款节点金额
   */
  nodeAmount?: number
  /**
   * 收款节点名称
   */
  nodeName?: string
  /**
   * 原计划到款时间
   */
  plannedDate?: string
  /**
   * 项目ID
   */
  projectId: number
  /**
   * 项目编号
   */
  projectNumber?: string
  /**
   * 最后更新时间
   */
  updatedAt?: string
  /**
   * 版本ID
   */
  versionId?: number
  [property: string]: any
}
