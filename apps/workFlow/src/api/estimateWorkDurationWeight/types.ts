/**
 * 工作类型枚举（字符串形式，用于API）
 */
export enum WorkTypeEnum {
  DEVELOP,
  AIT_FLIGHT,
}

/**
 * 工作类型选项
 */
export const WORK_TYPE_OPTIONS = [
  { label: '研制', value: 0 },
  { label: 'AIT及飞控在轨', value: 1 },
]

/**
 * 预计工时加权配置实体
 */
export interface EstimateWorkDurationWeightVo {
  id: number
  styleId: number
  workType: WorkTypeEnum
  techGroupId: number
  weight: number
  createUserId: number
  createTime: string
  updateUserId: number
  updateTime: string
  deleteFlag: boolean
  techGroupName: string
}

/**
 * 查询参数
 */
export interface QueryEstimateWorkDurationWeightDTO {
  styleId?: number
  workType?: WorkTypeEnum
  techGroupId?: number
  current: number
  size: number
}

/**
 * 保存参数
 */
export interface SaveEstimateWorkDurationWeightDTO {
  id?: number
  styleId: number
  workType: WorkTypeEnum
  techGroupId: number
  weight: number
}

/**
 * 删除参数
 */
export interface RemoveEstimateWorkDurationWeightDTO {
  id: number
}

/**
 * 批量删除参数
 */
export interface BatchDeleteWeightDTO {
  ids: number[]
}

/**
 * 分页响应
 */
export interface EstimateWorkDurationWeightPageRES {
  records: EstimateWorkDurationWeightVo[]
  total: number
  size: number
  current: number
  orders: any[]
  optimizeCountSql: boolean
  searchCount: boolean
  optimizeJoinOfCountSql: boolean
  maxLimit: number
  countId: string
}
