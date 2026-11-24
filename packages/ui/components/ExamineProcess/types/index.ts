export enum ProcessStatus {
  REVOKED = 0, // 撤销状态
  UN_START = 1, // 未开始
  IN_PROGRESS = 2, // 流程中
  REJECTED = 3, // 拒绝状态
  COMPLETED = 4, // 完成状态
}

export const ProcessStatusMap = {
  [ProcessStatus.REVOKED]: '已撤销',
  [ProcessStatus.UN_START]: '未开始',
  [ProcessStatus.IN_PROGRESS]: '流程中',
  [ProcessStatus.REJECTED]: '已拒绝',
  [ProcessStatus.COMPLETED]: '已完成',
}

export enum LowCodeProcessType {
  APPROVED = 'APPROVED', // 同意
  REJECTED = 'REJECTED', // 拒绝
  PENDING = 'PENDING', // 进行中
  ROLLBACK = 'ROLLBACK', // 回退
  AUTO_APPROVED = 'AUTO_APPROVED', // 自动同意
  AUTO_REJECTED = 'AUTO_REJECTED', // 自动拒绝
  AUTO_ROLLBACK = 'AUTO_ROLLBACK', // 自动回退
}

export const LowCodeProcessNodeColorMap = {
  [LowCodeProcessType.APPROVED]: '#67c23a',
  [LowCodeProcessType.REJECTED]: '#f56c6c',
  [LowCodeProcessType.PENDING]: '#e6a23c',
  [LowCodeProcessType.ROLLBACK]: '#f56c6c',
  [LowCodeProcessType.AUTO_APPROVED]: '#67c23a',
  [LowCodeProcessType.AUTO_REJECTED]: '#f56c6c',
  [LowCodeProcessType.AUTO_ROLLBACK]: '#f56c6c',
}

export const ProcessNodeColorMap = {
  [ProcessStatus.REVOKED]: 'var(--el-color-warning)',
  [ProcessStatus.UN_START]: 'var(--el-color-info)',
  [ProcessStatus.IN_PROGRESS]: 'var(--el-color-primary)',
  [ProcessStatus.REJECTED]: 'var(--el-color-danger)',
  [ProcessStatus.COMPLETED]: 'var(--el-color-success)',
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
