import axios from '@quality/utils/request'

import {
  ExecutedCaseListInfo,
  getProcessDefinitionListInfo,
  getToDoListInfo,
} from './types'

const baseUrl = '/code-wave-quality-confirm'

// 创建流程策划定义
export const saveProcessDefinitionApi = (data: {
  name: string
  description?: string
}) => {
  return axios.postJson(
    `${baseUrl}/wave-process-plan-version/definition/create`,
    data
  )
}

// 更新流程策划定义
export const updateProcessDefinitionApi = (data: {
  id: number | string
  name: string
  description?: string
  modelId: string
}) => {
  return axios.postJson(
    `${baseUrl}/wave-process-plan-version/definition/update`,
    data
  )
}

// 分页查询流程策划定义列表
export const getProcessDefinitionListApi = (data: {
  name?: string
  published?: boolean // 是否已发布
  isLatest?: boolean // 是否最新版本
}) => {
  return axios.postJson<getProcessDefinitionListInfo>(
    `${baseUrl}/wave-process-plan-version/definition/query`,
    { ...data, current: 1, size: 10000 }
  )
}

// 创建流程策划版本
export interface ProcessPlanNodeJoinList {
  targetFormId: number
}
export interface ProcessPlanNodeList {
  id?: number
  sequence: number
  code: string
  name: string
  processPlanNodeJoinList: ProcessPlanNodeJoinList[]
}

export enum publishedEnum {
  DRAFT = 0, // 草稿
  APPROVING = 1, // 审批中
  PUBLISHED = 2, // 已发布
  APPROVAL_FAILED = 3, // 审批失败
}
export interface CreateProcessPlanVersionApiData {
  processPlanDefinitionId: number
  processPlanNodeList: ProcessPlanNodeList[]
  published: publishedEnum
}
export const createProcessPlanVersionApi = (
  data: CreateProcessPlanVersionApiData
) => {
  return axios.postJson<any>(
    `${baseUrl}/wave-process-plan-version/create`,
    data
  )
}

// 更新流程策划版本（仅限草稿版本）

export interface UpdateProcessPlanVersionApiData {
  id: number
  processPlanNodeList: ProcessPlanNodeList2[]
}
export const updateProcessPlanVersionApi = (
  data: UpdateProcessPlanVersionApiData,
  versionId: number | string
) => {
  return axios.postJson<any>(`${baseUrl}/wave-process-plan-version/update`, {
    processPlanNodeList: data,
    versionId,
  })
}

// 获取流程策划定义的所有版本列表
export interface ProcessPlanDefinitionVersion {
  id: string
  versionName: string // 名称
  createAt: string // 创建时间
  updateAt: string // 更新时间
  createBy: string // 创建人
  updateBy: string // 更新人
  version: number // 版本号
  published: boolean // 是否发布
  status: publishedEnum // 状态
  isLatest: boolean // 是否最新版本
  processPlanDefinitionId: string
  processPlanDefinitionName: string // 流程策划定义名称
}
export const getProcessPlanDefinitionVersionListApi = (id: number | string) => {
  return axios.postJson<ProcessPlanDefinitionVersion[]>(
    `${baseUrl}/wave-process-plan-version/definition/versions?processPlanDefinitionId=${id}`,
    {}
  )
}

// 删除流程策划版本（仅限草稿版本）
export const deleteProcessPlanVersionApi = (id: number | string) => {
  return axios.postJson<any>(
    `${baseUrl}/wave-process-plan-version/delete?versionId=${id}`,
    {}
  )
}

// 发布流程策划版本
export const publishProcessPlanVersionApi = (id: number | string) => {
  return axios.postJson<any>(
    `${baseUrl}/wave-process-plan-version/publish?versionId=${id}`,
    {}
  )
}

export interface ProcessPlanNodeJoinList2 {
  id: string
  processPlanVersionId: string
  processPlanNodeId: string
  targetFormId: string
  createAt: string
  createBy: string
}

export interface ProcessPlanNodeList2 {
  id: string
  processPlanVersionId: string
  sequence: number
  code: string
  name: string
  createAt: string
  createBy: string
  processPlanNodeJoinList: ProcessPlanNodeJoinList2[]
}

export interface ProcessPlanDefinitionVersionDetailData {
  id: string
  versionName: string
  createAt: string
  updateAt: string
  createBy: string
  updateBy: string
  version: number
  status: number
  isLatest: boolean
  processPlanDefinitionId: string
  processPlanNodeList: ProcessPlanNodeList2[]
}
// 获取流程策划定义的版本详情
export const getProcessPlanDefinitionVersionDetailApi = (
  id: number | string
) => {
  return axios.postJson<ProcessPlanDefinitionVersionDetailData>(
    `${baseUrl}/wave-process-plan-version/detail?versionId=${id}`,
    {}
  )
}

export const pushApprovalApi = (data: {
  versionId: string
  nodeVos: string[] | string
}) => {
  return axios.postJson<any>(
    `${baseUrl}/wave-process-plan-version/startApproval`,
    data
  )
}

// 执行对应版本id的流程策划
export interface ExecuteProcessPlanVersionApiData {
  processPlanDefinitionId: string
  executionTitle: string
  remark?: string
  loginId?: number
}
export const executeProcessPlanVersionApi = (
  data: ExecuteProcessPlanVersionApiData
) => {
  return axios.postJson<any>(
    `${baseUrl}/wave-process-plan-execution/planExecute`,
    data
  )
}

export const getToDoListApi = (data: any) => {
  return axios.postJson<getToDoListInfo>(
    `${baseUrl}/wave-process-plan-execution/listPlanExecute`,
    {
      ...data,
      size: 10000,
      current: 1,
    }
  )
}

export const getExecutedCaseListApi = () => {
  return axios.postJson<ExecutedCaseListInfo>(
    `${baseUrl}/wave-process-plan-execution/queryProcessPlanExecutionPage`,
    { size: 10000, current: 1 }
  )
}

// 查询流程策划执行节点审批状态详情

export const getProcessPlanExecutionNodeApprovalStatusDetailApi = (
  id: number | string
) => {
  return axios.postJson<any>(
    `${baseUrl}/wave-process-plan-execution/getProcessPlanExecutionNodeApprovalDetail`,
    {
      processPlanExecutionId: id,
    }
  )
}

// 根据型号角色ID查询绑定的用户ID列表（分页）
export const getUserIdListApi = (modelId: string, needAllData?: boolean) => {
  return axios.postJson<any>(`${baseUrl}/wave/model/role/dict`, {
    needAllData,
    modelId,
  })
}

/**
 * 查询节点关联的默认值配置列表
 */
export const queryNodeJoinDefaultValuesApi = (
  processPlanNodeJoinId: string
) => {
  return axios.postJson<any>(
    `${baseUrl}/wave-process-plan-execution/queryNodeJoinDefaultValues`,
    { processPlanNodeJoinId }
  )
}
