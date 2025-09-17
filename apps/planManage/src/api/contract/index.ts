import request from '@planManage/utils/request'

import {
  GetPlanListApiRES,
  getProcessNodeRES,
  RemovePlanApiData,
  SaveInfoApiData,
} from './types'

/**
 * 保存基本信息
 */

export function saveInfoApi(data: SaveInfoApiData) {
  return request.postJson(
    '/space-fusion-production-planning/assessment-plans/save',
    data
  )
}

export function removePlanApi(data: RemovePlanApiData) {
  return request.postJson(
    `/space-fusion-production-planning/assessment-plans/remove`,
    {}
  )
}

// 型号下拉列表
export function getModelListApi() {
  return request.postJson(
    '/space-fusion-production-planning/model/getModelNameSelect',
    {}
  )
}

// 获取计划列表
export interface GetPlanListApiData {
  planType?: number | string // 计划级别
  planContent?: string // 计划内容
  startDate?: string // 开始时间
  endDate?: string // 结束时间
  responsiblePersonId?: number | string // 责任人
  responsibleDepartmentId?: number | string // 责任部门
  projectInfo?: string // 项目信息
  planLabel?: string // 计划标签 (考核/调度 或 专业室/项目组)
  planLevel?: string // 计划级别 (公司级/部门级)
}
export function getPlanListApi(data: GetPlanListApiData) {
  return request.postJson<GetPlanListApiRES>(
    '/space-fusion-production-planning/assessment-plans/listPage',
    { ...data, current: 1, size: 10000 }
  )
}

// 获取流程节点审批模板配置
export interface GetProcessNodeApiData {
  templateType: string
  systemId: number | string
  subTemplateType: string
  loginId?: number | string
}
export function getProcessNodeApi(data: GetProcessNodeApiData) {
  return request.postJson<getProcessNodeRES>(
    '/space-cloud-office-platform/processTemplate/getTemplateConfig',
    data
  )
}

// 计划调整
export interface NodeVo {
  id: number | string
  templateId: number | string
  nodeName: string
  nodeType: number | string
  applyType: number | string
  sequence: number | string
  required: boolean
  applyKey?: string
  autoApply?: boolean
  handleInfos?: string
}

export interface PlanAdjustApiData {
  id: number | string
  description: string
  startDate: string
  endDate: string
  nodeVos: NodeVo[]
}
// 计划调整
export function planAdjustApi(data: PlanAdjustApiData) {
  return request.postJson(
    '/space-fusion-production-planning/assessment-plans/adjust',
    data
  )
}

// 计划完成
export interface PlanCompleteApiData {
  dataId: number | string
  delayType?: string
  delayDesc?: string
  fileList?: string[]
  startTime: string
  nodeVos: NodeVo[]
}
// 计划完成
export function planCompleteApi(data: PlanCompleteApiData) {
  return request.postJson(
    '/space-fusion-production-planning/assessment-plans/complete',
    data
  )
}

// 文件远程上传
export function fileRemoteUploadApi(data: File) {
  const formData = new FormData()
  formData.append('file', data)
  return request.postFile(
    '/space-fusion-production-planning/assessment-plans/addRemoteFile',
    formData
  )
}

// 获取系统时间
export const getSystemTimeApi = () => {
  return request.postJson('/space-fusion-basic/system/secTime', {})
}

// 文件远程上传
export const addRemoteFileApi = (planId: number | string, file: File) => {
  const formData = new FormData()
  formData.append('file', file)
  return request.postFile(
    `/space-fusion-production-planning/assessment-plans/addRemoteFile?planId=${planId}`,
    formData
  )
}

// 获取文件列表
export const getFileListApi = (planId: number | string) => {
  return request.postJson<any[]>(
    `/space-fusion-production-planning/assessment-plans/fileList?planId=${planId}`,
    {}
  )
}

// 删除文件
export const deleteFileApi = (fileHistoryId: number | string) => {
  return request.postJson(
    `/space-fusion-production-planning/assessment-plans/removeFile?fileHistoryId=${fileHistoryId}`,
    {}
  )
}

// 计划下拉列表
export const getPlanSelectList = (planType: string, modelId?: string) => {
  return request.postJson(
    '/space-fusion-production-planning/assessment-plans/planSelectList',
    { planType, modelId }
  )
}

// 年度节点下拉列表
export const getAnnualNodeListApi = () => {
  return request.postJson(
    '/space-fusion-production-planning/assessment-plans/yearSelectList',
    {}
  )
}

// 删除计划
export const deletePlanApi = (data: {
  dataId: number | string
  nodeVos?: any[]
}) => {
  return request.postJson(
    `/space-fusion-production-planning/assessment-plans/remove`,
    data
  )
}

// 工作进展
export interface WorkProgressApiData {
  planDate?: string
  planDesc?: string
  planId: number
  [property: string]: any
}
export const workProgressApi = (data: WorkProgressApiData) => {
  return request.postJson(
    '/space-fusion-production-planning/assessment-plans/addLogs',
    data
  )
}

// 工作进展列表
export const workProgressListApi = (planId: number | string) => {
  return request.postJson(
    '/space-fusion-production-planning/assessment-plans/logList?planId=' +
      planId,
    {}
  )
}

// 下载计划模板下载地址
export const planAnalysisDemoApi = (planType: number | string) => {
  return request.postJson<string>(
    '/space-fusion-production-planning/assessment-plans/planAnalysisDemo?planType=' +
      planType,
    {}
  )
}

// 批量导入
export const batchImportApi = (planType: number | string, data: File) => {
  const formData = new FormData()
  formData.append('file', data)
  return request.postFile(
    '/space-fusion-production-planning/assessment-plans/planAnalysis?planType=' +
      planType,
    formData
  )
}
