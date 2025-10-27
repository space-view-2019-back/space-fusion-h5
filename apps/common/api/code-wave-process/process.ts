import axios from '../../utils/request'

const baseUrl = '/code-wave-form'

export enum ProcessTypeEnum {
  START = 'start',
  APPROVER = 'approver',
  ROUTE = 'route',
  CONDITION = 'condition',
  NOTIFIER = 'notifier',
  AUDIT = 'audit',
}

export enum ApprovalTypeEnum {
  MANUAL = 'MANUAL', // 手动审批，默认值
  AUTO_AGREE = 'AUTO_AGREE', // 自动通过
  AUTO_REFUSE = 'AUTO_REFUSE', // 自动拒绝
}

// 自动通过/自动拒绝时，properties的值如下：
// properties: {
//   approvalType: 'AUTO_AGREE' | 'AUTO_REFUSE',
// },

export enum ActTypeEnum {
  DEFAULT = 'default', // 依次审批（按顺序同意或拒绝），默认值
  AND = 'and', // 会签（需要所有审批人都同意才可通过）
  OR = 'or', // 或签（其中一名审批人同意或拒绝即可）
}

export enum FormPermission {
  READONLY = 'READONLY',
  HIDDEN = 'HIDDEN',
  EDITABLE = 'EDITABLE',
}

export interface FormEditPermPropertiesList {
  tableName: string
  fieldName: string
  type: FormPermission
}

/**
 * 保存流程，第一步
 */
export const processSaveBasicApi = (data: any) => {
  return axios.postJson(`${baseUrl}/process/save/basic`, data)
}

/**
 * 保存流程，第二步
 * processJson不存在时
 */
export const processSaveApi = (configId: string, processJson: any) => {
  return axios.postJson(`${baseUrl}/process/save/data`, {
    configId,
    processJson,
  })
}

/**
 * 更新流程，第二步
 * processJson存在时
 */
export const processUpdateApi = (data: any) => {
  return axios.postJson(`${baseUrl}/process/update`, data)
}

/**
 * 分页查询转换记录
 */
export const processConversionsApi = (data: any) => {
  return axios.postJson<any>(`${baseUrl}/process/conversions`, data)
}

/**
 * 根据业务ID获取流程配置
 */
export const byBusinessApi = (busId: string) => {
  return axios.post<any>(`${baseUrl}/process/by-business`, { busId })
}

/**
 * 获取流程定义详情根据业务
 */
export const detailByBusApi = (busId: string, busType: string) => {
  return axios.postJson<any>(
    `${baseUrl}/process/version/definition/detailByBus`,
    {
      busId,
      busType,
    }
  )
}

/**
 * 创建流程定义
 */
export const createProcessDefinitionApi = (data: {
  busId: string
  busType: string
  processName: string
  description: string
}) => {
  return axios.postJson<any>(
    `${baseUrl}/process/version/definition/create`,
    data
  )
}

/**
 * 获取流程定义的所有版本列表
 */
export const getProcessDefinitionListApi = (processDefinitionId: string) => {
  return axios.post<any>(`${baseUrl}/process/version/definition/versions`, {
    processDefinitionId,
  })
}

/**
 * 创建流程版本
 */
export const createProcessVersionApi = (data: {
  processDefinitionId: string
  processJson: Object
  published: boolean
}) => {
  return axios.postJson<any>(`${baseUrl}/process/version/create`, data)
}

/**
 * 更新流程版本（仅限草稿版本published为false）
 */
export const updateProcessVersionApi = (data: {
  versionId: string
  processJson: Object
}) => {
  return axios.postJson<any>(`${baseUrl}/process/version/update`, data)
}

/**
 * 发布流程版本
 */
export const publishProcessVersionApi = (versionId: string) => {
  return axios.post<any>(`${baseUrl}/process/version/publish`, {
    versionId,
  })
}
