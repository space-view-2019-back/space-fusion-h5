import axios from '@quality/utils/request'

const baseUrl = '/code-wave-quality-confirm'

// 分页查询型号列表
export const getModelPageApi = (data: {
  current?: number
  size?: number
  modelCode?: string
  modelName?: string
  [key: string]: any
}) => {
  return axios.postJson<any>(`${baseUrl}/wave/model/page`, data)
}

// 获取所有型号列表
export const getAllModelListApi = (data?: any) => {
  return axios.postJson<any>(`${baseUrl}/wave/model/list`, data || {})
}

// 根据ID查询型号详情
export const getModelDetailApi = (id: number | string) => {
  return axios.post(`${baseUrl}/wave/model/getById`, { id })
}

// 新增型号
export const createModelApi = (data: {
  modelCode: string
  modelName: string
}) => {
  return axios.postJson(`${baseUrl}/wave/model/save`, data)
}

// 更新型号
export const updateModelApi = (data: {
  id: number | string
  modelCode: string
  modelName: string
}) => {
  return axios.postJson(`${baseUrl}/wave/model/update`, data)
}

// 删除型号（逻辑删除）
export const deleteModelApi = (id: number | string) => {
  return axios.post(`${baseUrl}/wave/model/delete`, { id })
}

// 批量删除型号（逻辑删除）
export const batchDeleteModelApi = (ids: (number | string)[]) => {
  return axios.postJson(`${baseUrl}/wave/model/batchDelete`, ids)
}

// 校验型号编码唯一性
export const checkModelCodeUniqueApi = (
  modelCode: string,
  excludeId?: number | string
) => {
  return axios.post(`${baseUrl}/wave/model/checkModelCode`, {
    modelCode,
    excludeId,
  })
}

// 获取型号绑定的分系统及设备列表
export const getModelSubsystemAndDeviceListApi = (modelId: number | string) => {
  return axios.postJson(`${baseUrl}/wave/model/subsystem/list`, {
    modelId,
  })
}
