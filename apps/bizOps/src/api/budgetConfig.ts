import request from '@/utils/request'

/**
 * 保存
 */
export function saveBudgetConfigApi(data: SaveBudgetConfigDTO) {
  return request.postJson<any>('/space-fusion-biz-ops/budgetConfig/save', data)
}

/**
 * 删除
 */
export function removeBudgetConfigApi(id: string) {
  return request.post<null>('/space-fusion-biz-ops/budgetConfig/remove', {
    id,
  })
}

/**
 * 列表查询
 */
export function getBudgetConfigListApi(data: QueryBudgetConfigDTO) {
  return request.postJson<any>('/space-fusion-biz-ops/budgetConfig/list', data)
}

export interface QueryBudgetConfigDTO {
  /**
   * 预算模板ID（必传）
   */
  budgetTemplateId: number | string
  projectId?: number | string
  budgetYear?: number
  [property: string]: any
}

/**
 * 顺序交换
 */
export function sortSwapBudgetConfigApi(swapId: string, topId?: string) {
  return request.postJson<any>('/space-fusion-biz-ops/budgetConfig/sortSwap', {
    swapId,
    topId,
  })
}

/**
 * 预览
 * - 只传 budgetTemplateId：空表结构（新建页）
 * - 同时传 projectId + budgetYear：带回已填值并展开动态明细
 */
export function previewBudgetConfigApi(data: {
  budgetTemplateId: number | string
  projectId?: number | string
  budgetYear?: number
}) {
  return request.postJson<BudgetConfigPreviewVO>(
    '/space-fusion-biz-ops/budgetConfig/preview',
    data
  )
}

/**
 * 常用明细下拉（按使用次数倒序）
 */
export function getBudgetDetailOptionsApi(params: {
  budgetTemplateId: number | string
  configId?: number | string
  keyword?: string
  limit?: number
}) {
  const query = new URLSearchParams()
  query.set('budgetTemplateId', String(params.budgetTemplateId))
  if (params.configId != null && params.configId !== '') {
    query.set('configId', String(params.configId))
  }
  if (params.keyword) {
    query.set('keyword', params.keyword)
  }
  if (params.limit != null) {
    query.set('limit', String(params.limit))
  }
  return request.postJson<{ label: string; value: string }[]>(
    `/space-fusion-biz-ops/budgetConfig/detailOptions?${query.toString()}`,
    {}
  )
}

export interface SaveBudgetConfigDTO {
  /**
   * 预算模板ID（新增必传；编辑时后端以库中模板为准）
   */
  budgetTemplateId: number | string
  /**
   * 配置类型 0 常规 1 小计 2 合计 3 可输入 4 金额列 5 可新增 6 计算列
   */
  configType: ConfigTypeEnum
  /**
   * 数据ID
   */
  id?: string
  /**
   * 名称(2-20)
   */
  name: string
  /**
   * 父节点
   */
  parentId?: string
  /**
   * 层级
   */
  level: number
  /**
   * 科目编码，模板内唯一；导入优先按它匹配
   */
  code?: string
  /**
   * 1=允许挂动态明细，0=不允许
   */
  allowDetail?: number
  /**
   * 导入匹配别名，多个用 | 分隔
   */
  matchAlias?: string
  [property: string]: any
}

export enum ConfigTypeEnum {
  NORMAL = 0, // 常规、不可编辑、不显示（编辑列）
  SUBTOTAL = 1, // 小计
  TOTAL = 2, // 合计
  INPUT = 3, // 可输入
  COPY = 4, // 金额列（可输入/可复制）
  ADD = 5, // 可新增
  COMPUTED = 6, // 后端计算，前端只读（差额、完成率）
}

export enum DataTypeEnum {
  BIG_DECIMAL = 0, // 数字
  STRING = 1, // 字符串
}

/**
 * 返回数据
 *
 * BudgetConfigPreviewVO
 */
export interface BudgetConfigPreviewVO {
  /**
   * 栏目预览详情
   */
  detailList?: BudgetConfigPreviewDetailVO[]
  /**
   * 标题列表
   */
  titleList?: TitleVO[]
  [property: string]: any
}

export interface TitleVO {
  children?: TitleVO[]
  columnId: string | number
  configType: ConfigTypeEnum
  dataType: DataTypeEnum
  name: string
  /** 金额列分组：上年 / 本年；科目列无 */
  groupName?: string
  operationType?: OperationTypeEnum
  isCopiedColumn?: boolean // 是否是新复制列，新复制的列只能复制一次，新增的时候才用，保存的时候删除掉
  isDisabledColumn?: boolean
  [property: string]: any
}

/**
 * BudgetConfigPreviewDetailVO
 */
export interface BudgetConfigPreviewDetailVO {
  /**
   * 数据类型
   */
  dataType?: DataTypeEnum
  /**
   * 子节点
   */
  children?: BudgetConfigPreviewDetailVO[]
  /**
   * ID Y轴
   */
  columnId?: number | string
  /**
   * 配置类型 0 常规 1 小计 2 合计 3 可输入 4 金额 6 计算
   */
  configType?: ConfigTypeEnum
  /**
   * 名称
   */
  name?: string
  groupName?: string
  /**
   * 操作类型
   */
  operationType?: OperationTypeEnum
  /**
   * ID X轴
   */
  rowId?: number | string
  /**
   * 序号
   */
  sort?: number
  /**
   * 填写值（金额单元格用 value，不用 name）
   */
  value?: number | string
  [property: string]: any
}

export enum OperationTypeEnum {
  NORMAL = 0, // 正常
  CREATE = 1, // 新增审批
  UPDATE = 2, // 编辑审批
  DELETE = 3, // 删除审批
}

/**
 * 预算模板科目最大层级。
 * 对接说明：模板只维护一级科目；二级明细在填报页动态展开，不进模板。
 */
export const BUDGET_CONFIG_MAX_LEVEL = 1

/** 预览金额列固定数量（单组：预算数/完成数/差额/完成率） */
export const BUDGET_AMOUNT_COLUMN_COUNT = 4
