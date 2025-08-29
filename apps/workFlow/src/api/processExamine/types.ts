/**
 * 基础返回信息
 */
export interface BasicModel<T> {
  success: boolean
  info: T
  msg?: string
  code?: string
}

export interface ProcessAssignListRES {
  records: Record[]
  total: number
  size: number
  current: number
  orders: any[]
  optimizeCountSql: boolean
  hitCount: boolean
  countId: null
  maxLimit: null
  searchCount: boolean
  pages: number
}

export interface Record {
  id: string
  name: string
  processName: string
  nodeType: number
  nodeStatus: number
  scheduledStartTime: string
  scheduledEndTime: string
  scheduledLastStartTime: string
  scheduledLastEndTime: string
  workDuration: number
  actualStartTime: string
  actualEndTime: null
  actualWorkDuration: number
  handleUser: string
  applyUser: string
  delayDescription: string
  description: string
  processId: string
  reqId: string
  [key: string]: any
}
