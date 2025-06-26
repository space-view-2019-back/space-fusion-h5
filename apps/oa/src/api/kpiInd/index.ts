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
