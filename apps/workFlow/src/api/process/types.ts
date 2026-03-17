import { StatusEnum, TechGroupTypeEnum } from '@/views/flow/types'

/**
 * 基础返回信息
 */
export interface BasicModel<T> {
  success: boolean
  info: T
  msg?: string
  code?: string
}

/**
 * 保存或更新流程
 */
export interface saveOrUpdate {
  defApplyUserId: string
  id?: string
  name: string
  startTime: string
  styleId?: string
  styleIdList?: string[]
  techGroup: TechGroupTypeEnum
  starDesc: string
  squareDesc: string
  triangleDesc: string
}

export enum HolidayEnum {
  WorkDay, // 工作日
  Holiday, // j节假日
  Weekend, // 双休日
  CompensatoryDay, // 调休日
}
/**
 * 保存或更新流程结果
 */
export interface SaveOrUpdateResult extends saveOrUpdate {
  createUserId: string
  createTime: string
  updateUserId: string
  updateTime: string
  delLoading?: boolean
  handleLoading?: boolean
  holidayCfg: HolidayEnum[]
  joinUseNodeId: string
  systemGroup: string
  endTime?: string
  status: StatusEnum
  copySendUserIdList?: string[]
}

/**
 * 获取流程列表
 */
export interface QueryParams {
  style?: string[] | null
  styleId?: string | null
  techGroup: string | null
  name: string | null
  status: string | null
  holidayCfg?: HolidayEnum[]
}

export interface CopyProcess extends SaveOrUpdateResult {
  sourceId: string
}

export interface RemoveBranch {
  branchId: string
  // saveCardIds: string[]
  groupNodeId: string
}

export interface ProcessInfo {
  nodeUpdateTime: string
  processEndTime: string
  processUpdateTime: string
}
