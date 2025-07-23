import request from '@/utils/request'

import { GetPlanListApiRES, RemovePlanApiData, SaveInfoApiData } from './types'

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
  planType?: number | string // 计划类型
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
  return request.postJson(
    '/oa-official-manage/processTemplate/getTemplateConfig',
    data
  )
}
