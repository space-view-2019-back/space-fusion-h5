export interface UserTechGroupVo {
  id: string
  userId: string
  techGroup: string
  createUserId: string
  createTime: string
  updateUserId: string
  updateTime: string
  deleteFlag: boolean
}

export interface QueryUserTechGroupDTO {
  userId?: string
  techGroup?: string
  current: number
  size: number
}

export interface SaveUserTechGroupDTO {
  id?: string
  userId: string
  techGroup: string
}

export interface BatchUpdateTechGroupDTO {
  ids: string[]
  techGroup: string
}

export interface BatchDeleteDTO {
  ids: string[]
}

export interface RemoveUserTechGroupDTO {
  id: string
}

export interface UserTechGroupPageRES {
  records: UserTechGroupVo[]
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
