/**
 * 指令管理工具函数
 */
import { InstructionStatus, InstructionType, OperateType } from '../types'

/**
 * 获取指令类别
 */
export const getInsType = (type: InstructionType): string => {
  const typeMap: Record<InstructionType, string> = {
    [InstructionType.DIRECT]: '直接指令',
    [InstructionType.INDIRECT]: '间接指令',
    [InstructionType.PROGRAM_CONTROL_BLOCK]: '程控指令块',
    [InstructionType.PROGRAM_DATA_BLOCK]: '程控数据块',
  }
  return typeMap[type] || ''
}

/**
 * 获取指令状态
 */
export const getInsStatus = (status: InstructionStatus): string => {
  const statusMap: Record<InstructionStatus, string> = {
    [InstructionStatus.CHECKING]: '校对中',
    [InstructionStatus.CHECK_FAILED]: '校对失败',
    [InstructionStatus.APPROVING]: '审批中',
    [InstructionStatus.APPROVE_FAILED]: '审批失败',
    [InstructionStatus.APPROVED]: '审批通过',
  }
  return statusMap[status] || ''
}

/**
 * 获取 Tag 类型
 */
export const getTagType = (
  status: InstructionStatus
): '' | 'success' | 'warning' | 'danger' | 'info' => {
  const typeMap: Record<
    InstructionStatus,
    '' | 'success' | 'warning' | 'danger' | 'info'
  > = {
    [InstructionStatus.CHECKING]: 'warning',
    [InstructionStatus.CHECK_FAILED]: 'danger',
    [InstructionStatus.APPROVING]: 'warning',
    [InstructionStatus.APPROVE_FAILED]: 'danger',
    [InstructionStatus.APPROVED]: 'success',
  }
  return typeMap[status] || ''
}

/**
 * 获取操作类型名称
 */
export const getOperateTypeName = (type: OperateType): string => {
  const typeMap: Record<OperateType, string> = {
    [OperateType.ADD]: '添加',
    [OperateType.EDIT]: '编辑',
    [OperateType.DELETE]: '删除',
    [OperateType.DISABLE]: '禁用',
    [OperateType.ENABLE]: '启用',
  }
  return typeMap[type] || ''
}

/**
 * 获取星期几
 */
export const getDayOfWeek = (dateStr: string): string => {
  const date = new Date(dateStr)
  const days = [
    '星期日',
    '星期一',
    '星期二',
    '星期三',
    '星期四',
    '星期五',
    '星期六',
  ]
  return days[date.getDay()]
}

/**
 * 校验指令内容
 */
export const validateInsContent = (value: string): boolean => {
  if (!value) return false
  const pattern = /^[a-zA-Z0-9]+$/
  if (value.length % 2 !== 0) return false // 长度必须为偶数
  return pattern.test(value)
}

/**
 * 获取指令内容错误消息
 */
export const getInsContentErrorMsg = (value: string): string => {
  if (!value) return '指令内容不能为空'
  if (value.length % 2 !== 0) return '指令长度必须为偶数'
  const pattern = /^[a-zA-Z0-9]+$/
  if (!pattern.test(value)) return '指令内容必须是由字母或数字的一种或两种组成'
  return ''
}
