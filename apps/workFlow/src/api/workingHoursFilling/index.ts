import http from '@/utils/request'

import {
  DeptListRES,
  DeptSave,
  DeptSelectListRES,
  GetDingWorkTime,
  GetDingWorkTimeRES,
  ProcessSelectList,
  ShowConfig,
  UserInfo,
  UserWorkTimeReportRES,
  WbsProgressReportData,
  WbsProgressReportRES,
  WbsReportTotal,
  WbsReportTotalRES,
  WorkTimeAddStyleRecord,
  WorkTimeRecordDetail,
  WorkTimeRecordTotal,
  WorkTimeReportTotalRES,
  WorkTimeUpdateRecord,
  WorkTypeList,
  WorkTypeModelList,
  WorkTypeSave,
  WorkTypeSwap,
} from './types'

interface BaseRES<T> {
  success: boolean
  code?: any
  msg?: any
  info: T
  status: boolean
}

/**
 * 工作分类列表查询
 */
export function workTypeList(
  showHide = false
): Promise<BaseRES<WorkTypeList[]>> {
  return http.postJson('/space-cloud-wfms/workType/list', {
    showHide,
  })
}

/**
 * 工作分类型号列表
 */
export function workTypeModelList(): Promise<BaseRES<WorkTypeModelList[]>> {
  return http.get('/space-cloud-wfms/workType/modelList', {})
}

/**
 * wbs进度统计报表
 */
export function wbsProgressReport(
  data: WbsProgressReportData
): Promise<BaseRES<WbsProgressReportRES[]>> {
  return http.postJson('/space-cloud-wfms/workTime/wbsProgressReport', data)
}

/**
 * 工作分类型号编辑
 */
export function workTypeUpdate(data: WorkTypeSave): Promise<BaseRES<null>> {
  return http.postJson('/space-cloud-wfms/workType/update', data)
}

/**
 * 工作分类型号新增
 */
export function workTypeSave(data: WorkTypeSave): Promise<BaseRES<null>> {
  return http.postJson('/space-cloud-wfms/workType/save', data)
}

/**
 * 工作分类-删除
 */
export function workTypeRemove(id: number | string): Promise<BaseRES<null>> {
  return http.postJson('/space-cloud-wfms/workType/remove?id=' + id, {})
}

/**
 * 显示/隐藏(批量)
 */
export function showConfig(data: ShowConfig): Promise<BaseRES<null>> {
  return http.postJson('/space-cloud-wfms/workType/showConfig', data)
}

/**
 * 交换工作类型位置
 */
export function workTypeSwap(data: WorkTypeSwap): Promise<BaseRES<null>> {
  return http.postJson('/space-cloud-wfms/workType/sortSwap', data)
}

/**
 * 获取填报统计(月)
 */
export function workTimeRecordTotal(data: {
  date: string
  userId?: number | undefined
}): Promise<BaseRES<WorkTimeRecordTotal>> {
  return http.postJson('/space-cloud-wfms/workTime/recordTotal', data)
}

/**
 * 获取填报详情（日）
 */
export function workTimeRecordDetail(data: {
  date: string | number
  userId?: number | undefined
}): Promise<BaseRES<WorkTimeRecordDetail[]>> {
  return http.postJson('/space-cloud-wfms/workTime/recordDetail', data)
}

/**
 * 修改填报记录
 */
export function workTimeUpdateRecord(
  data: WorkTimeUpdateRecord
): Promise<BaseRES<WorkTimeRecordDetail>> {
  return http.postJson('/space-cloud-wfms/workTime/updateRecord', data)
}

/**
 * 新增型号填报记录
 */
export function workTimeAddStyleRecord(
  data: WorkTimeAddStyleRecord
): Promise<BaseRES<WorkTimeRecordDetail>> {
  return http.postJson('/space-cloud-wfms/workTime/addStyleRecord', data)
}

/**
 * 获取流程选项
 */
export function processSelectList(
  styleId: string | number
): Promise<BaseRES<ProcessSelectList[]>> {
  return http.postJson(
    '/space-cloud-wfms/process/getSelectList?styleId=' + styleId,
    {}
  )
}

/**
 * 删除填报记录
 */
export function removeRecord(
  id: string | number
): Promise<BaseRES<ProcessSelectList[]>> {
  return http.postJson('/space-cloud-wfms/workTime/removeRecord?id=' + id, {})
}

/**
 * wbs工时报表
 */
export function wbsReportTotal(
  data: WbsReportTotal
): Promise<BaseRES<WbsReportTotalRES[]>> {
  return http.postJson('/space-cloud-wfms/workTime/wbsReportTotal', data)
}

/**
 * 工时分类报表
 */
export function workTimeReportTotal(
  endTime: string,
  startDate: string
): Promise<BaseRES<WorkTimeReportTotalRES[]>> {
  return http.postJson('/space-cloud-wfms/workTime/workTimeReportTotal', {
    endDate: endTime,
    startDate,
  })
}

/**
 * 单人工时报表
 */
export function userWorkTimeReport(
  userIds: string[],
  endDate: string,
  startDate: string
): Promise<BaseRES<UserWorkTimeReportRES[]>> {
  return http.postJson('/space-cloud-wfms/workTime/userWorkTimeReport', {
    endDate,
    startDate,
    userIds,
  })
}

/**
 * 保存部门信息
 */
export function deptSave(
  data: DeptSave
): Promise<BaseRES<WorkTimeReportTotalRES[]>> {
  return http.postJson('/space-cloud-wfms/dept/save', data)
}

/**
 * 保存部门信息
 */
export function deptList(): Promise<BaseRES<DeptListRES[]>> {
  return http.postJson('/space-cloud-wfms/dept/list', {})
}

/**
 * 删除部门
 */
export function deptRemove(
  dataId: string | number
): Promise<BaseRES<DeptListRES[]>> {
  return http.postJson('/space-cloud-wfms/dept/remove?dataId=' + dataId, {})
}

/**
 * 部门用户列表
 */
export function deptSelectList(): Promise<BaseRES<DeptSelectListRES[]>> {
  return http.postJson(`/space-fusion-basic/user/selectList`, {})
}

/**
 * 获取dd工时
 */
export function getDingWorkTime(
  data: GetDingWorkTime
): Promise<BaseRES<GetDingWorkTimeRES>> {
  return http.postJson('/space-cloud-wfms/workTime/dingWorkTime', data)
}
