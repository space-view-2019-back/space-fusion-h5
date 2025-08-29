export enum ProcessStatus {
  REVOKED = 0, // 撤销状态
  UN_START = 1, // 未开始
  IN_PROGRESS = 2, // 流程中
  REJECTED = 3, // 拒绝状态
  COMPLETED = 4, // 完成状态
}

export const ProcessNodeColorMap = {
  [ProcessStatus.REVOKED]: '#e6a23c',
  [ProcessStatus.UN_START]: '#909399',
  [ProcessStatus.IN_PROGRESS]: '#409eff',
  [ProcessStatus.REJECTED]: '#f56c6c',
  [ProcessStatus.COMPLETED]: '#67c23a',
}
interface HandleInfo {
  id: string
  nickname?: string
  avatar?: string
  department?: string
  dingId?: string
  dingUnionId?: string
  deptId?: string
  position?: string
  parentId?: string
  buParentId?: string
  label?: string
  value?: string
  key?: string
  key1?: string
  nodeStatus?: ProcessStatus
  [key: string]: any
}
export interface NodeInfo {
  id: string
  templateId: string
  nodeName: string
  nodeType: number
  applyType: number
  sequence: number
  required: boolean
  autoApply: boolean
  handleInfos: HandleInfo[]
  firstSeq: boolean
  applyKey?: string
  nodeStatus?: ProcessStatus
  [key: string]: any
}
