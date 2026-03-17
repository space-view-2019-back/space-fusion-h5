/**
 * 专业组实体
 */
export interface BTechGroup {
  id: number
  techGroup: string
  createUserId: number
  createTime: string
  updateTime: string
  updateUserId: number
  deleteFlag: boolean
}

/**
 * 分页查询请求参数
 */
export interface QueryTechGroupDTO {
  techGroup?: string
  current: number
  size: number
}

/**
 * 新增/修改请求参数
 */
export interface SaveTechGroupDTO {
  id?: number
  techGroup: string
}

/**
 * 批量删除请求参数
 */
export interface BatchDeleteDTO {
  ids: number[]
}

/**
 * 分页响应数据
 */
export interface TechGroupPageRES {
  records: BTechGroup[]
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