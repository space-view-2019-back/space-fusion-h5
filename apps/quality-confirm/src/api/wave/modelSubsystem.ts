import axios from '@quality/utils/request'

const baseUrl = '/code-wave-quality-confirm'

// 分页查询型号分系统关联列表
export const getModelSubsystemPageApi = (data: {
  current?: number
  size?: number
  modelId?: number
  subsystemId?: number
  [key: string]: any
}) => {
  return axios.postJson<any>(`${baseUrl}/wave/model/subsystem/page`, data)
}

// 根据型号ID查询型号分系统关联列表
export const getModelSubsystemByModelIdApi = (modelId: number | string) => {
  return axios.post<any>(`${baseUrl}/wave/model/subsystem/listByModelId`, {
    modelId,
  })
}

// 根据分系统ID查询型号分系统关联列表
export const getModelSubsystemBySubsystemIdApi = (
  subsystemId: number | string
) => {
  return axios.post(`${baseUrl}/wave/model/subsystem/listBySubsystemId`, {
    subsystemId,
  })
}

// 根据ID查询型号分系统关联详情
export const getModelSubsystemDetailApi = (id: number | string) => {
  return axios.post(`${baseUrl}/wave/model/subsystem/getById`, { id })
}

// 新增型号分系统关联
export const createModelSubsystemApi = (data: {
  modelId: number | string
  subsystemId: number | string
}) => {
  return axios.postJson(`${baseUrl}/wave/model/subsystem/save`, data)
}

// 更新型号分系统关联
export const updateModelSubsystemApi = (data: {
  id: number | string
  modelId: number | string
  subsystemId: number | string
}) => {
  return axios.postJson(`${baseUrl}/wave/model/subsystem/update`, data)
}

// 删除型号分系统关联（逻辑删除）
export const deleteModelSubsystemApi = (id: number | string) => {
  return axios.post(`${baseUrl}/wave/model/subsystem/delete`, { id })
}

// 批量删除型号分系统关联（逻辑删除）
export const batchDeleteModelSubsystemApi = (ids: (number | string)[]) => {
  return axios.postJson(`${baseUrl}/wave/model/subsystem/batchDelete`, ids)
}
