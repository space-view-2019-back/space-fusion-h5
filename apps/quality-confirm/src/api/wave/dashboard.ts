import axios from '@quality/utils/request'

const baseUrl = '/code-wave-quality-confirm'

// 型号情况统计
export interface ModelStatisticsResponse {
  processPlanId: string
  processPlanName: string
  processPlanExecutionId: string
  executionTitle: string
  collectingFormCount: string
  completedFormCount: string
}
export const getModelStatisticsApi = (modelId: string) => {
  return axios.postJson<ModelStatisticsResponse[]>(
    `${baseUrl}/qualityConfirm/dashboard/modelStat`,
    { modelId }
  )
}

// 线上型号情况统计
export interface VoList {
  processPlanName: string
  executionTitle: string
  targetTableCount: string
}

export interface OnlineModelStatisticsResponse {
  voList: VoList[]
  totalTableCount: string
}
export const getOnlineModelStatisticsApi = (modelId: string) => {
  return axios.postJson<OnlineModelStatisticsResponse>(
    `${baseUrl}/qualityConfirm/dashboard/onlineModelStat`,
    { modelId }
  )
}

// 待检查统计

export interface PendingInspectionStatisticsResponse {
  processPlanId: string
  processPlanName: string
  processPlanExecutionId: string
  executionTitle: string
  collectingFormCount: string
  completedFormCount: string
  approvalStatus: number
}

export const getPendingInspectionStatisticsApi = (modelId: string) => {
  return axios.postJson<PendingInspectionStatisticsResponse[]>(
    `${baseUrl}/qualityConfirm/dashboard/toBeCheckStat`,
    { modelId }
  )
}

// 型号实施情况统计
export interface ModelImplementationStatisticsResponse {
	processPlanId: string;
	processPlanName: string;
	processPlanExecutionId: string;
	executionTitle: string;
	collectingFormCount: string;
	completedFormCount: string;
	totalFormCount: string;
	approvalStatus: number;
	totalNodeCount: string;
	completedNodeCount: string;
}
export const getModelImplementationStatisticsApi = (modelId: string) => {
  return axios.postJson<ModelImplementationStatisticsResponse[]>(
    `${baseUrl}/qualityConfirm/dashboard/modelImplementationStat`,
    { modelId }
  )
}
