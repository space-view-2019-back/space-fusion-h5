/**
 * 指令管理相关类型定义
 */

// 指令类型枚举
export enum InstructionType {
  DIRECT = 1, // 直接指令
  INDIRECT = 2, // 间接指令
  PROGRAM_CONTROL_BLOCK = 3, // 程控指令块
  PROGRAM_DATA_BLOCK = 4, // 程控数据块
}

// 指令状态枚举
export enum InstructionStatus {
  CHECKING = 1, // 校对中
  CHECK_FAILED = 2, // 校对失败
  APPROVING = 3, // 审批中
  APPROVE_FAILED = 4, // 审批失败
  APPROVED = 5, // 审批通过
}

// 操作类型枚举
export enum OperateType {
  ADD = 1, // 添加
  EDIT = 2, // 编辑
  DELETE = 3, // 删除
  DISABLE = 4, // 禁用
  ENABLE = 5, // 启用
}

// 指令分组接口
export interface InstructionGroup {
  id: string
  code: string
  groupInfo: string
  description: string
  satelliteId: string
  createTime?: string
  updateTime?: string
  [key: string]: any
}

// 指令详情接口
export interface Instruction {
  id: string
  groupId: string
  type: InstructionType
  code: string
  fileCode?: string
  name: string
  content: string
  status: InstructionStatus
  isDisable: boolean
  satelliteId: string
  verifyId?: string
  verifyInfoList?: ApplyUser[]
  applyInfoList?: ApplyUser[]
  updateInfoDTO?: {
    updateTime: string
    updateUser: string
  }
  editLoading?: boolean
  statusLoading?: boolean
  loading?: boolean
  [key: string]: any
}

// 用户信息接口
export interface ApplyUser {
  id: string
  userId?: string
  user: string
  label?: string
  value?: string
  nickname?: string
  status?: number
  applyTime?: string
  desc?: string
}

// 查询条件接口
export interface SearchCondition {
  isCrossGroup: boolean // 是否跨组查询
  type: InstructionType | null // 指令类型
  insData: string // 搜索关键词
}

// 日志记录接口
export interface LogRecord {
  id: string
  operateType: OperateType
  insStatus: number
  createTime: string
  beforeInsInfo?: string
  afterInsInfo?: string
  applyInfo?: ApplyUser[]
  verifyInfoList?: ApplyUser[]
  description?: string
  userInfo?: {
    nickname: string
  }
}
