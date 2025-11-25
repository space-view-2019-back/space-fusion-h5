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
  budgetType: BudgetTypeEnum
  [property: string]: any
}

export enum BudgetTypeEnum {
  PROJECT = 0, // 项目
  DEPARTMENT = 1, // 部门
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
 */
export function previewBudgetConfigApi(budgetType: BudgetTypeEnum) {
  return request.postJson<BudgetConfigPreviewVO>(
    '/space-fusion-biz-ops/budgetConfig/preview',
    {
      budgetType,
    }
  )
}

export interface SaveBudgetConfigDTO {
  /**
   * 预算类型：0 项目  1部门
   */
  budgetType: BudgetTypeEnum
  /**
   * 配置类型 0 常规 1 小计 2 合计 3 可输入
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
  [property: string]: any
}

export enum ConfigTypeEnum {
  NORMAL = 0, // 常规、不可编辑、不显示（编辑列）
  SUBTOTAL = 1, // 小计
  TOTAL = 2, // 合计
  INPUT = 3, // 可输入
  COPY = 4, // 版本复制，做逻辑用，新增编辑的时候隐藏起来
  ADD = 5, // 可新增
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
  columnId?: number
  /**
   * 配置类型 0 常规 1 小计 2 合计 3 可输入
   */
  configType?: ConfigTypeEnum
  /**
   * 名称
   */
  name?: string
  /**
   * 操作类型
   */
  operationType?: OperationTypeEnum
  /**
   * ID X轴
   */
  rowId?: number
  /**
   * 序号
   */
  sort?: number
  /**
   * 填写值
   */
  value?: number
  [property: string]: any
}

export enum OperationTypeEnum {
  NORMAL = 0, // 正常
  CREATE = 1, // 新增审批
  UPDATE = 2, // 编辑审批
  DELETE = 3, // 删除审批
}
