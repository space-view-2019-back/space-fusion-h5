import { StatusEnum } from '@/views/flow/types'

/**
 * 基础返回信息
 */
export interface BasicModel<T> {
  success: boolean
  info: T
  msg?: string
  code?: string
}

export interface Operation {
  description?: string
  nodeId: string
  nodeStatus?: StatusEnum
  nodeVos?: any[]
}

export interface NodeLogsType {
  id: string
  nodeId: string
  processId: string
  logType: LogTypeEnum
  description?: any
  createUserId: string
  beforeValue: string
  nowValue: string
  createTime: string
  betweenTime?: any
}

export enum LogTypeEnum {
  HANDLE_USER_CHANGE = 1,
  APPLY_USER_CHANGE,
  NODE_STATUS,
  ACCESS_STATUS,
}

/**
 * 工作类型枚举
 */
export enum WorkTypeEnum {
  DEVELOP = 0, // 研制
  AIT_FLIGHT = 1, // AIT及飞控在轨
}

export interface UpdateNode {
  approveUserId?: string
  dutyUserId?: string
  id: string
  name?: string
  techGroup?: string
  techGroupType?: string
  workType?: WorkTypeEnum // 工作类型
  estimateWorkDuration?: number // 预计工时（分钟）
}
