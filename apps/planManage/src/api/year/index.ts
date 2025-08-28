/**
 * 年度计划管理接口
 */
import request, { ContentType } from '@planManage/utils/request'

import {
  BaseData,
  BatchSaveData,
  getYearListData,
  getYearListResult,
  MonthPlanChangeData,
  UpdatePlanInfoData,
  GetPlanResult,
} from './types'

/**
 * 年度名称下拉(简称)-全部
 */
export function getYearNameSelectAllApi(
  modelId?: string
): Promise<BaseData<any>> {
  let fromData
  if (modelId) {
    fromData = new FormData()
    fromData.append('modelId', modelId)
  }
  return request.service({
    url: '/monthPlan/getYearNameSelectAll',
    method: 'POST',
    data: fromData || {},
    headers: {
      'Content-Type': ContentType.from,
    },
  })
}

/**
 * 年度计划下拉-全部
 */

export function getYearNodeSelectAllApi(): Promise<BaseData<any>> {
  return request.service({
    url: '/monthPlan/getYearNodeSelectAll',
    method: 'POST',
  })
}

/**
 * 查询列表
 */
export function getYearListApi(
  data: getYearListData
): Promise<BaseData<getYearListResult>> {
  return request.service({
    url: '/monthPlan/queryPage',
    method: 'POST',
    data,
  })
}

/**
 * 查询审核列表
 */
export function showApplyListApi(): Promise<BaseData<any>> {
  const fromData = new FormData()
  fromData.append('planType', '2')
  return request.service({
    url: '/monthPlan/showApplyList',
    method: 'POST',
    data: fromData,
    headers: {
      'Content-Type': ContentType.from,
    },
  })
}

/**
 * 操作校审列表
 */
export function operateApplyListApi(data: {
  description: string
  idList: string | number[]
  success: boolean
  planType: string
}): Promise<BaseData<{ [key: string]: [string] | string }>> {
  return request.service({
    url: '/monthPlan/operateApplyList',
    method: 'POST',
    data,
  })
}

/**
 * 年度计划-返回文件流
 */
export function yearPlanTemplateApi(): Promise<any> {
  return request.service({
    url: '/excel/yearPlanTemplate',
    method: 'POST',
    responseType: 'blob',
  })
}

/**
 * 月度计划/年度计划表格解析
 */
export function planAnalysisApi(data: any): Promise<any> {
  return request.service({
    url: '/excel/yearAnalysis',
    method: 'POST',
    data,
    headers: {
      'Content-Type': ContentType.from,
    },
  })
}

/**
 * 批量导入
 */
export function batchSaveApi(data: BatchSaveData): Promise<any> {
  return request.service({
    url: '/monthPlan/batchSave',
    method: 'POST',
    data,
  })
}

/**
 * 调整时间
 */
export function monthPlanChangeApi(
  data: MonthPlanChangeData
): Promise<BaseData<any>> {
  return request.service({
    url: '/monthPlan/change',
    method: 'POST',
    data,
  })
}

/**
 * 删除年度计划
 */
export function removeYearPlanApi(planId: string): Promise<BaseData<any>> {
  const fromData = new FormData()
  fromData.append('planId', planId)
  fromData.append('planType', '2')
  return request.service({
    url: '/monthPlan/remove',
    method: 'POST',
    data: fromData,
    headers: {
      'Content-Type': ContentType.from,
    },
  })
}

/**
 * 年度计划版本提交
 */
export function yearPlanCommitApi(planId: string): Promise<BaseData<any>> {
  const fromData = new FormData()
  fromData.append('planId', planId)
  fromData.append('planType', '2')
  return request.service({
    url: '/monthPlan/commit',
    method: 'POST',
    data: fromData,
    headers: {
      'Content-Type': ContentType.from,
    },
  })
}

/**
 * 保存
 */
export function updatePlanInfoApi(
  data: UpdatePlanInfoData
): Promise<BaseData<any>> {
  return request.service({
    url: '/monthPlan/updatePlanInfo',
    method: 'POST',
    data,
  })
}

/**
 * 里程碑下拉列表-全部
 */
export function getNodeNameSelectAllApi(): Promise<BaseData<any>> {
  return request.service({
    url: '/model/getNodeNameSelectAll',
    method: 'POST',
  })
}

/**
 * 批量完成
 *  MODEL(1, "型号"," b_model", Boolean.FALSE),
    MONTH(2, "月","b_month_plan", Boolean.TRUE),
    YEAR(3, "年","b_month_plan", Boolean.FALSE),
    SINGLE(4, "单机","b_single_plan", Boolean.TRUE),
    SPECIAL(5, "专项","b_special_plan ", Boolean.TRUE),
    NODE(6, "里程碑","r_model_node ", Boolean.FALSE),
    CONTRACT(7, "合同计划","r_model_contract ", Boolean.FALSE);
 */
export function batchComplete(data: any): Promise<BaseData<any>> {
  return request.service({
    url: '/monthPlan/batchComplete',
    method: 'POST',
    data,
  })
}
