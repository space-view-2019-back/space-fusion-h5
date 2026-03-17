export interface UserTechGroupVo {
  id: number
  userId: number
  techGroupId: number
  techGroup: string
  createUserId: number
  createTime: string
  updateUserId: number
  updateTime: string
  deleteFlag: boolean
}

export interface QueryUserTechGroupDTO {
  userId?: number
  techGroupId?: number
  current: number
  size: number
}

export interface SaveUserTechGroupDTO {
  id?: number
  userId: number
  techGroupId: number
}

export interface BatchUpdateTechGroupDTO {
  ids: number[]
  techGroupId: number
}

export interface BatchDeleteDTO {
  ids: number[]
}

export interface RemoveUserTechGroupDTO {
  id: number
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
