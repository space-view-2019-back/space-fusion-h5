import request, { ContentType } from '@planManage/utils/request'

import {
  BaseData,
  GetContractListResult,
  GetModelListData,
  getQueryContractListData,
  getSelectOptionsData,
  getSelectOptionsResult,
  SaveApplyDetailData,
  SaveBasicInfoData,
  SaveBasicInfoResult,
  SaveContractInfoData,
  updatePlanDescData,
} from './types'

/**
 * 里程碑下拉列表
 */
export function getNodeNameSelectApi(
  projectId: string | number
): Promise<BaseData<any>> {
  const formData = new FormData()
  formData.append('modelId', String(projectId))
  return request.service({
    url: '/model/getNodeNameSelect',
    method: 'POST',
    data: formData,
    headers: {
      'Content-Type': ContentType.from,
    },
  })
}

/**
 * POST型号下拉列表
 */
export function getModelNameSelectApi(): Promise<BaseData<any>> {
  return request.service({
    url: '/model/getModelNameSelect',
    method: 'POST',
  })
}

/**
 * POST获取指定类型的下拉列表
 */
export function getSelectOptionsApi(
  data: getSelectOptionsData
): Promise<getSelectOptionsResult> {
  return request.service({
    url: '/basic/getSelectList',
    method: 'POST',
    data,
  })
}

/**
 * 保存基本信息
 */
export function SaveBasicInfoApi(
  data: SaveBasicInfoData
): Promise<BaseData<SaveBasicInfoResult>> {
  return request.service({
    url: '/model/saveBasicInfo',
    method: 'POST',
    data,
  })
}

/**
 * 查询型号列表
 */
export function getModelListApi(
  data: GetModelListData
): Promise<BaseData<GetModelListData>> {
  return request.service({
    url: '/model/queryModelList',
    method: 'POST',
    data,
  })
}

/**
 * 查询型号详情
 */
export function showApplyDetailApi(
  modelId: string | number
): Promise<BaseData<{ [key: string]: [string] | string }>> {
  const formData = new FormData()
  formData.append('modelId', String(modelId))
  return request.service({
    url: '/model/showApplyDetail',
    method: 'POST',
    data: formData,
    headers: {
      'Content-Type': ContentType.from,
    },
  })
}

/**
 * 保存型号详情
 */
export function saveApplyDetailApi(
  data: SaveApplyDetailData
): Promise<BaseData<{ [key: string]: [string] | string }>> {
  return request.service({
    url: '/model/saveOtherInfo',
    method: 'POST',
    data,
  })
}

/**
 * 删除型号信息
 */
export function removeModelApi(modelId: string): Promise<any> {
  const formData = new FormData()
  formData.append('modelId', modelId) // 传入型号id
  return request.service({
    url: '/model/removeModel',
    method: 'POST',
    data: formData,
    headers: {
      'Content-Type': ContentType.from,
    },
  })
}

/**
 * 型号版本提交
 */
export function submitCommitApi(
  modelId: string
): Promise<BaseData<{ [key: string]: [string] | string }>> {
  const formData = new FormData()
  formData.append('modelId', modelId) // 传入型号id
  return request.service({
    url: '/model/commit',
    method: 'POST',
    data: formData,
    headers: {
      'Content-Type': ContentType.from,
    },
  })
}

/**
 * 保存/修改 里程碑信息
 */
export function saveNodeInfo(
  data: SaveApplyDetailData
): Promise<BaseData<{ [key: string]: [string] | string }>> {
  return request.service({
    url: '/model/saveNodeInfo',
    method: 'POST',
    data,
  })
}

/**
 * 保存/修改 合同信息
 */
export function saveContractInfo(
  data: SaveContractInfoData
): Promise<BaseData<{ [key: string]: [string] | string }>> {
  return request.service({
    url: '/model/saveContractInfo',
    method: 'POST',
    data,
  })
}

/**
 * 删除合同信息
 */
export function dleContractApi(data: {
  dataId: string
  modelId: string
}): Promise<BaseData<{ [key: string]: [string] | string }>> {
  return request.service({
    url: '/model/removeContract',
    method: 'POST',
    data,
  })
}

/**
 * 查询 合同信息
 */
export function getQueryContractList(
  data: getQueryContractListData
): Promise<BaseData<GetContractListResult[]>> {
  return request.service({
    url: '/model/queryContractList',
    method: 'POST',
    data,
  })
}

/**
 * 查询校审列表
 */
export function getApplyList(): Promise<
  BaseData<{ [key: string]: [string] | string }>
> {
  return request.service({
    url: '/model/showApplyList',
    method: 'POST',
  })
}

/**
 * 操作校审列表
 */
export function operateApplyListApi(data: {
  description: string
  idList: string | number[]
  success: boolean
}): Promise<BaseData<{ [key: string]: [string] | string }>> {
  return request.service({
    url: '/model/operateApplyList',
    method: 'POST',
    data,
  })
}

/**
 * 合同计划模板-返回文件流
 */
export function getContractTemplateApi(): Promise<any> {
  return request.service({
    url: '/excel/contractTemplate',
    method: 'POST',
    responseType: 'blob',
  })
}

/**
 * 合同计划表格解析
 */
export function contractAnalysisApi(
  formData: any
): Promise<BaseData<{ [key: string]: [string] | string }>> {
  return request.service({
    url: '/excel/contractAnalysis',
    method: 'POST',
    data: formData,
    headers: {
      'Content-Type': ContentType.file,
    },
  })
}

/**
 * 批量导入合同信息
 */
export function batchSaveContractApi(
  data: any
): Promise<BaseData<{ [key: string]: [string] | string }>> {
  return request.service({
    url: '/model/batchSaveContract',
    method: 'POST',
    data,
  })
}

/**
 * 保存/修改 里程碑信息
 */
export function saveNodeInfoApi(
  data: any
): Promise<BaseData<{ [key: string]: [string] | string }>> {
  return request.service({
    url: '/model/saveNodeInfo',
    method: 'POST',
    data,
  })
}

/**
 * 删除里程碑信息
 */
export function removeNode(data: {
  dataId: string
}): Promise<BaseData<{ [key: string]: [string] | string }>> {
  return request.service({
    url: '/model/removeNode',
    method: 'POST',
    data,
  })
}

/**
 * 批量里程碑信息
 */
export function batchSaveNodeApi(
  data: any
): Promise<BaseData<{ [key: string]: [string] | string }>> {
  return request.service({
    url: '/model/batchSaveNode',
    method: 'POST',
    data,
  })
}

/**
 * 里程碑模板-返回文件流
 */
export function nodeTemplateApi(): Promise<any> {
  return request.service({
    url: '/excel/nodeTemplate',
    method: 'POST',
    responseType: 'blob',
  })
}

/**
 * 里程碑表格解析
 */
export function nodeAnalysisApi(data: any): Promise<any> {
  return request.service({
    url: '/excel/nodeAnalysis',
    method: 'POST',
    data,
    headers: {
      'Content-Type': ContentType.file,
    },
  })
}

/**
 * 获取里程碑列表
 */
export function queryNodeListApi(data: any): Promise<any> {
  return request.service({
    url: '/model/queryNodeList',
    method: 'POST',
    data,
  })
}

/**
 * 合同下拉列表
 */
export function getContractNameSelectApi(modelId: any): Promise<any> {
  const formData = new FormData()
  formData.append('modelId', modelId)

  return request.service({
    url: '/model/getContractNameSelect',
    method: 'POST',
    data: formData,
    headers: {
      'Content-Type': ContentType.from,
    },
  })
}

/**
 * 年度计划映射关系
 */
export function getNodeMappingYearApi(): Promise<any> {
  return request.service({
    url: '/monthPlan/getNodeMappingYear',
    method: 'POST',
  })
}

/**
 * 更新所有计划描述
 */
export function updatePlanDescApi(data: updatePlanDescData): Promise<any> {
  return request.service({
    url: '/commonPlan/updatePlanDesc',
    method: 'POST',
    data,
  })
}

/**
 * MODEL(status: 1 MONTH( status: 2,desc: "月"，table: "b_month_plan"，Booean.TRUE)
 * YEAR( status: 3 desc:"年"table: "b_month_plan"，Booean.FALSE)
 * SINGLE( status: 4,desc:"单机"，table:"b_single_plan"，Boolean.TRUE)
 * SPECIAL( status: 5 desc:"专项"，table: "b_special_plan "，Boolean.TRUE)
 * NODE( status: 6，desc: "里程碑"，table: "r_model_node "，Boolean.FALSE).
 * CONTRACT( status: 7，desc: "合同节点"，table: "r_model_contract "，Boolean.FALSE):
 *
 */
