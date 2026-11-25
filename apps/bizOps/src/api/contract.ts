import request from '@/utils/request'

// 合同相关API接口

/**
 * 创建/更新合同（带 id 即为更新）
 */
export function createContractApi(
  data: ContractCreateRequest
): Promise<ResponseData<number>> {
  return request.postJson('/space-fusion-biz-ops/contract/save', data)
}

/**
 * 保存或更新合同草稿
 */
export function saveContractDraftApi(
  data: ContractDraftSaveRequest
): Promise<ResponseData<number>> {
  return request.postJson('/space-fusion-biz-ops/contractDraft/save', data)
}

/**
 * 获取合同详情
 */
export function getContractDetailApi(
  contractId: string
): Promise<ResponseData<ContractDetail>> {
  return request.postJson('/space-fusion-biz-ops/contract/detail', {
    contractId,
  })
}

/**
 * 分页查询合同列表
 */
export function getContractListApi(
  data: ContractListRequest
): Promise<ResponseData<PageResult<ContractListItem>>> {
  return request.postJson('/space-fusion-biz-ops/contract/page', data)
}

/**
 * 分页查询合同草稿列表
 */
export function getContractDraftPageApi(
  data: ContractDraftPageRequest
): Promise<ResponseData<PageResult<ContractDraftItem>>> {
  return request.postJson('/space-fusion-biz-ops/contractDraft/page', data)
}

/**
 * 批量删除合同草稿
 */
export function batchDeleteContractDraftApi(
  data: ContractDraftBatchDeleteRequest
): Promise<ResponseData<boolean>> {
  return request.postJson(
    '/space-fusion-biz-ops/contractDraft/batchDelete',
    data
  )
}

/**
 * 删除合同
 */
export function deleteContractApi(
  contractId: string
): Promise<ResponseData<boolean>> {
  return request.postJson('/space-fusion-biz-ops/contract/delete', {
    contractId,
  })
}

/**
 * 合同导入解析行（与后端 ContractImportRowVO 对齐）
 * 解析模板按行返回字段，前端写入草稿；不落库。合同标的/节点不参与导入。
 */
export interface ContractImportRowVO {
  rowNum?: number
  contractName?: string
  contractNumber?: string
  counterpartyUnit?: string
  contractNature?: ContractNatureEnum
  procurementMethod?: string
  signingDate?: string
  /** 合同经办人姓名（Excel 原文），需前端匹配为用户 ID */
  contractHandlerName?: string
}

/**
 * 导入合同（上传 Excel/CSV），返回解析行列表用于填充草稿
 */
export function importContractApi(
  file: File
): Promise<ResponseData<ContractImportRowVO[]>> {
  const formData = new FormData()
  formData.append('file', file)
  return request.postFile('/space-fusion-biz-ops/contract/import', formData)
}

/**
 * 创建合同节点
 */
export function createContractNodeApi(
  data: ContractNodeCreateRequest
): Promise<ResponseData<number>> {
  return request.postJson('/space-fusion-biz-ops/contract/node/save', data)
}

/**
 * 更新合同节点
 */
export function updateContractNodeApi(
  data: ContractNodeUpdateRequest
): Promise<ResponseData<boolean>> {
  return request.postJson('/space-fusion-biz-ops/contract/node/update', data)
}

/**
 * 删除合同节点
 */
export function deleteContractNodeApi(
  nodeId: string
): Promise<ResponseData<boolean>> {
  return request.postJson('/space-fusion-biz-ops/contract/node/delete', {
    nodeId,
  })
}

/**
 * 获取合同节点详情
 */
export function getContractNodeDetailApi(
  nodeId: string
): Promise<ResponseData<ContractNode>> {
  return request.postJson('/space-fusion-biz-ops/contract/node/detail', {
    nodeId,
  })
}

/**
 * 计算合同节点状态
 */
export function calculateContractNodeStatusApi(
  nodeId: string
): Promise<ResponseData<ContractNode>> {
  return request.postJson('/space-fusion-biz-ops/contract/node/status', {
    nodeId,
  })
}

/**
 * 合同节点关联钉钉实例
 */
export function joinDingApi(
  contractNodeID: string,
  dingProcessInstanceId: string[],
  processType: string
): Promise<ResponseData<ContractNode>> {
  return request.postJson('/space-fusion-biz-ops/contract/node/joinDing', {
    contractNodeID,
    dingProcessInstanceId,
    processType,
  })
}

/**
 * 合同节点取消关联钉钉实例
 */
export function cancelJoinDingApi(
  contractNodeID: string,
  dingProcessInstanceId: string[],
  processType: string
): Promise<ResponseData<ContractNode>> {
  return request.postJson(
    '/space-fusion-biz-ops/contract/node/cancelJoinDing',
    {
      contractNodeID,
      dingProcessInstanceId,
      processType,
    }
  )
}

/**
 * 拨款结果填写
 */
export function fundsResultApi(
  nodeId: string,
  taxValidNodeAmount: number,
  paymentDate: string
): Promise<ResponseData<ContractNode>> {
  return request.postJson('/space-fusion-biz-ops/contract/node/fundsResult', {
    nodeId,
    taxValidNodeAmount,
    paymentDate,
  })
}

/**
 * 已收到足额发票
 */
export function receiveInvoiceApi(
  nodeId: string,
  receiveInvoice: boolean
): Promise<ResponseData<ContractNode>> {
  return request.postJson(
    '/space-fusion-biz-ops/contract/node/receiveInvoice',
    {
      nodeId,
      receiveInvoice,
    }
  )
}

/**
 * 合同节点下拉列表（3级别）
 */
export function selectListApi() {
  return request.get<any[]>(
    '/space-fusion-biz-ops/contract/node/selectList',
    {}
  )
}

/**
 * 收藏合同
 */
export function collectContractFavoriteApi(
  contractId: string
): Promise<ResponseData<boolean>> {
  return request.postJson('/space-fusion-biz-ops/contract/favorite/collect', {
    contractId,
  })
}

/**
 * 取消收藏合同
 */
export function cancelContractFavoriteApi(
  contractId: string
): Promise<ResponseData<boolean>> {
  return request.postJson('/space-fusion-biz-ops/contract/favorite/cancel', {
    contractId,
  })
}

/**
 * 分页查询我的合同收藏列表
 */
export function getContractFavoritePageApi(
  data: ContractFavoritePageRequest
): Promise<ResponseData<PageResult<ContractFavoriteItem>>> {
  return request.postJson('/space-fusion-biz-ops/contract/favorite/page', data)
}

// 分页结果类型
export interface PageResult<T> {
  records: T[]
  total: number
  current: number
  size: number
}

// 合同节点信息
export interface ContractNode {
  id?: string // 节点ID（编辑时必需）
  nodeId?: string[] | string
  systemNode?: boolean
  contractId?: string // 合同ID
  nodeName: string // 节点名称
  plannedDate: string // 计划日期
  confirmUserId: string
  taxNodeAmount: number // 节点含税金额
  actualCompletionDate: string // 实际完成日期
  completeNodeInvoice?: boolean // 是否完成节点发票
  taxValidNodeAmount?: number // 有效节点含税金额
  paymentDate?: string // 付款日期
  advanceReceivedAmount?: number // 预收金额
  nodeStatus?: NodeStatusEnum // 节点状态：COMPLETE, INCOMPLETE, PENDING, CANCELLED
  createdAt?: string // 创建时间
  updatedAt?: string // 更新时间
  contractNodeConfirmPersonId?: string // 合同节点确认人ID
  [key: string]: any
}

// 合同标的
export interface ContractSubject {
  subjectContent?: string // 合同标的描述
  quantity: number // 合同标的数量
  taxRate: number // 合同标的税率
  taxAmount: number // 含税单价
  projectId: string // 合同标的对应的项目ID
  subjectNodeList: ContractNode[] // 合同节点列表
}

export enum NodeStatusEnum {
  INCOMPLETE = 'INCOMPLETE', // 未完成
  ADVANCE_RECEIVED = 'ADVANCE_RECEIVED', // 预收款
  SETTLED = 'SETTLED', // 已结清
  PENDING_RECEIVABLE = 'PENDING_RECEIVABLE', // 待收回
  PENDING_INVOICE = 'PENDING_INVOICE', // 待开票
  PENDING_INVOICE_ADVANCE_RECEIVED = 'PENDING_INVOICE_ADVANCE_RECEIVED', // 待开票、预收款
  ADVANCE_PAYMENT = 'ADVANCE_PAYMENT', // 预付款
  PENDING_PAYMENT = 'PENDING_PAYMENT', // 待付款
  PENDING_RECEIPT = 'PENDING_RECEIPT', // 待收票
}

// 合同创建/更新请求（带 id 即为更新）
export interface ContractCreateRequest {
  id?: string // 合同ID（有值则为更新）
  contractName: string // 合同名称
  contractNumber: string // 合同编号
  counterpartyUnit: string // 对方单位
  totalAmountIncludingTax: number // 总含税金额
  subjectList: ContractSubject[] // 合同标的列表
  contractNature: ContractNatureEnum // 项目合同类型
  signingDate: string // 签约日期
  procurementMethod?: string // 采购方式
  projectName: string[] | string // 项目名称（自动计算，所有合同标的的项目并集）
  contractHandlerId: string // 合同经办人ID
  systemNode?: boolean
}

// 合同详情
export interface ContractDetail extends ContractCreateRequest {
  id: string // 合同ID
  createTime?: string // 创建时间
  updateTime?: string // 更新时间
}

// 合同列表项
export interface ContractListItem {
  id: string
  contractName: string
  contractNumber: string
  counterpartyUnit: string
  totalAmountIncludingTax: number
  subjectList?: ContractSubject[] // 合同标的列表
  contractSubject?: string // 兼容旧数据
  taxRate: number // 兼容旧数据
  contractNature: number
  signingDate: string
  procurementMethod: string
  projectName: string
  contractHandlerId: string
  contractNodes?: ContractNode[] // 兼容旧数据
  createTime: string
  updateTime: string
  createdAt?: string
  systemNode?: boolean
  [key: string]: any
}

// 合同列表请求
export interface ContractListRequest {
  page: number // 当前页
  size: number // 每页大小
  contractName?: string // 合同名称（可选）
  contractNumber?: string // 合同编号（可选）
  counterpartyUnit?: string // 对方单位（可选）
  projectName?: string // 项目名称（可选）
  department?: string // 所属部门（可选）
  deptId?: string // 所属部门ID（可选）
  memberIdList?: string[] // 部门内成员ID列表（可选）
  projectNumber?: string // 项目编号（可选）
}

export interface ContractDraftPageRequest {
  current?: number
  size?: number
  contractName?: string
}

export interface ContractDraftItem {
  id: string | number
  contractName: string
  contractData?: string
  createdAt?: string
  updatedAt?: string
  createTime?: string
  updateTime?: string
  [key: string]: any
}

// 合同表单数据
export interface ContractFormData {
  id?: string
  contractName: string
  contractNumber: string
  counterpartyUnit: string
  totalAmountIncludingTax: number
  totalAmountExcludingTax: number
  subjectList: ContractSubject[] // 合同标的列表
  contractNature: ContractNatureEnum
  signingDate: string
  procurementMethod: string
  projectId: string[] // 所属项目（多选）
  contractHandlerId: string
  systemNode?: boolean
  [key: string]: any
}

/** 项目合同类型 */
export enum ContractNatureEnum {
  /** 项目收款合同 */
  RECEIVABLE = 'RECEIVABLE',
  /** 项目付款合同 */
  EXPENDITURE = 'EXPENDITURE',
}

// 合同节点创建请求
export interface ContractNodeCreateRequest {
  contractId: string // 合同ID
  nodeName: string // 节点名称
  plannedDate: string // 计划日期
  taxNodeAmount: number // 节点含税金额
  actualCompletionDate: string // 实际完成日期
  completeNodeInvoice?: boolean // 是否完成节点发票
  taxValidNodeAmount?: number // 有效节点含税金额
  paymentDate?: string // 付款日期
  nodeId?: string
  [key: string]: any
}

// 合同节点更新请求
export interface ContractNodeUpdateRequest extends ContractNodeCreateRequest {
  id: string // 节点ID
}

export interface ContractDraftSaveRequest {
  id?: number | string
  contractName: string
  contractData?: string
}

export interface ContractDraftBatchDeleteRequest {
  ids: string[] | number[]
}

/** 合同收藏分页查询 */
export interface ContractFavoritePageRequest {
  current?: number | string
  size?: number | string
  contractName?: string
  contractNumber?: string
  counterpartyUnit?: string
  contractNature?: string
}

/** 合同收藏列表项 */
export interface ContractFavoriteItem {
  favoriteId?: string
  contractId?: string
  contractName?: string
  contractNumber?: string
  counterpartyUnit?: string
  contractNature?: string
  signingDate?: string
  procurementMethod?: string
  contractHandlerId?: string
  favoritedAt?: string
  [key: string]: any
}
