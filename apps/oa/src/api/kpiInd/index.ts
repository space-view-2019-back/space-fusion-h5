import axios from '@/utils/request'

import { KPI_SAVE, SaveTemplate } from './types'

//  ------------------------------- KPI指标 -------------------------------
// 新增 | 更新
export const saveKpiIndApi = (data: KPI_SAVE) => {
  return axios.postJson('/oa-official-manage/kpiInd/save', data)
}

// 分页查询KPI考核指标
export const getKpiIndListApi = (data: any) => {
  return axios.postJson<any>('/oa-official-manage/kpiInd/listPage', data)
}

// 删除KPI考核指标
export const deleteKpiIndApi = (id: string | number) => {
  return axios.postJson(`/oa-official-manage/kpiInd/remove?id=${id}`, {})
}

// KPI考核指标禁/启用
export const changeStatusApi = (data: {
  id: string | number
  status: 0 | 1
}) => {
  return axios.postJson('/oa-official-manage/kpiInd/changeStatus', data)
}

//  ------------------------------- 绩效模板 -------------------------------
// 新增 | 更新
export const saveTemplateApi = (data: SaveTemplate) => {
  return axios.postJson('/oa-official-manage/kpiInd/saveTemplate', data)
}

// 删除
export const deleteTemplateApi = (id: string | number) => {
  return axios.get(`/oa-official-manage/kpiInd/removeTemplate?id=${id}`, {})
}

// 分页查询模板
export const listIndicatorTemplatePageApi = (data: { name?: string }) => {
  return axios.postJson<any>(
    `/oa-official-manage/kpiInd/listIndicatorTemplatePage`,
    { ...data, current: 1, size: 10000 }
  )
}

// 获取模板详情
export const getTemplateDetailApi = (id: string | number) => {
  return axios.postJson<any>(
    `/oa-official-manage/kpiInd/listIndicatorTemplatePageAllVisit`,
    {
      id,
    }
  )
}

//  ------------------------------- 绩效考核计划 -------------------------------
// KPI考核计划添加
export interface AddKpiPlanApiQuery {
  id: number | string
  name: string
  period: string
  examStartDate: string
  examEndDate: string
  ownerIds: number[] | string[]
}
export const addKpiPlanApi = (data: AddKpiPlanApiQuery) => {
  return axios.postJson<any>(`/oa-official-manage/kpiInd/saveExamPlan`, data)
}

export interface AssignInfo {
  dataIds: number[] | string[]
  user: boolean
}
export interface ExamPlanDetail {
  id: number | string
  assignInfo: AssignInfo[]
  indicatorTemplateId: number
  sort: number
}
export interface examPlanRangeQuery {
  examPlanId: number | string
  examPlanDetails: ExamPlanDetail[]
}
// KPI考核计划范围确定
export const examPlanRangeApi = (data: examPlanRangeQuery) => {
  return axios.postJson<any>(`/oa-official-manage/kpiInd/examPlanRange`, data)
}

export interface ExamPlanProcessDetail {
  id?: number | string
  sort?: number | string
  nodeType: string
  nodeCfg: number | string
}

export interface ExamPlanProcessApiQuery {
  examPlanId: number | string
  commentStartDate: string
  commentEndDate: string
  pushTime: string
  examPlanDetails: ExamPlanProcessDetail[]
}
// KPI考核计划流程确定
export const examPlanProcessApi = (data: ExamPlanProcessApiQuery) => {
  return axios.postJson<any>(`/oa-official-manage/kpiInd/examPlanProcess`, data)
}

// KPI考核计划分页列表
export const examPlanListPageApi = (data: any) => {
  return axios.postJson<any>(`/oa-official-manage/kpiExaminePlan/listPage`, {
    ...data,
    current: 1,
    size: 10000,
  })
}

// 撤回计划
export const examPlanWithdrawApi = (id: number | string) => {
  return axios.postJson<any>(
    `/oa-official-manage/kpiExaminePlan/revoke?id=${id}`,
    {}
  )
}
