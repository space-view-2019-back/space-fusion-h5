export interface BaseData<T> {
  info: T
  success: boolean
}

export type operateApplyListApiData = {
  description: string
  idList: string | number[]
  success: boolean
}

export type getSingleListApiData = {
  code: string
  project: string
  type: string
}

type excelList = {
  completeType: string
  condition: string
  department: string
  description: string
  devStage: string
  endTime: string
  nodeInfo: string
  remake: string
  startTime: string
  yearNode: string
}
export type BatchSaveData = {
  excelList: excelList[]
  planType: string
}

export type MonthPlanChangeData = {
  adjustDescription: string
  adjustEndTime: string
  adjustStartTime: string
  id: string
  planType: string
}

export type ApplyInfoList = {
  applyStatus: string
  operateType: string
  userId: string | number
}
export type UpdatePlanInfoData = {
  applyInfoList: ApplyInfoList[]
  completeType: string
  condition: string
  department: string
  description: string
  devStage: string
  endTime: string
  id: string
  nodeId: string
  planId: number | string
  planType: string
  remake: string
  startTime: string
}

/**
 * 获取年度计划列表
 */
export type getYearListData = {
  department: string
  nodeType: string
  remake: string
  planType: string
  project: string
  deptId: string
  joinUserId: string
}

export type getYearListResult = {
  adjustDescription: string // 调整的描述
  adjustEndTime: string // 调整完成时间
  adjustStartTime: string // 调整开始时间
  applyInfoList: any // 审核责任人
  applyStatus: string // 审批状态
  applyUserMap: any // 审批信息
  completeTime: string // 完成的时间
  completeType: string // 完成类型
  condition: string // 条件
  createTime: string // 开始时间
  createUserId: number // 创建者
  delayDay: number // 延迟时间
  department: string // 部门
  description: string // 备注
  devStage: string // 开发阶段
  endTime: string // 结束时间
  id: number //
  nodeId: number // 计划状态
  operateType: string // 操作类型
  planId: number // 年度计划id
  planType: string // 年度类型
  remake: string // 改造
  startTime: string // 开始时间
  status: string // 状态
  updateTime: string // 更改时间
  updateUserId: number // 更改的用户
  versionId: number // 版本id
}
