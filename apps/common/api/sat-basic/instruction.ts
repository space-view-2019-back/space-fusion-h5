import axios from '../../utils/request'

/**
 * 获取卫星授权指令
 */
export interface Instruction {
  l: string
  v: string
  k: string
  atv: 0 | 1
  parentId?: string
  c: Instruction[]
}
export const getAssignInstructionApi = (satelliteId: number | string) => {
  return axios.postJson<Instruction[]>(`/sat-basic/instruction/getAssignInfo`, {
    satelliteId,
  })
}

export interface Telemetry {
  id: string
  code: string
  scheduledEndTime: string
  scheduledStartTime: string
  stationName: string
  instructionList: Omit<Instruction, 'c'>[]
}

/**
 * 获取指令圈次列表
 */
export const telemetryListApi = (
  satelliteId: number | string,
  startTime: string,
  endTime: string
) => {
  return axios.postJson<Telemetry[]>(`/sat-basic/instruction/telemetryList`, {
    satelliteId,
    startTime,
    endTime,
  })
}

export interface JoinParam {
  size: number
  current: number
  satelliteId: number | string
  instructionIds: string[]
  paramIds: string[]
  timeType: 0 | 1
  startTime: string
  endTime: string
}

/**
 * 指令关联参数查询
 */
export const joinParamApi = (data: JoinParam) => {
  return axios.postJson(`/sat-basic/instruction/joinParam`, data)
}

/**
 * 指令查询
 */
export interface SendList {
  size: number
  current: number
  satelliteId: number | string
  instructionIds: string[]
  timeType: 0 | 1
  startTime: string
  endTime: string
  systemInstruction: boolean // true-指令 false-圈次
}

export interface SendListRes {
  current: number
  pages: number
  records: SendListItem[]
  size: number
  total: number
}
export interface SendListItem {
  satelliteTime: string
  satelliteId: string
  insInfo: string
  sendAt: string
  telemetryCode: string
  sendLogList: SendLogEntry[]
}
export interface SendLogEntry {
  newValue: number
  newDesc: string
  satelliteTime: string
  insertTime: string
  instructionId: string
}
export const sendListApi = (data: SendList) => {
  return axios.postJson<SendListRes>(`/sat-basic/instruction/sendList`, data)
}
