import axios from '@quality/utils/request'

const baseUrl = '/code-wave-quality-confirm'

// 分页查询型号设备关联列表
export const getModelSubsystemDevicePageApi = (data: {
  current?: number
  size?: number
  modelId?: number
  modelSubsystemId?: number
  deviceId?: number
  status?: string
  [key: string]: any
}) => {
  return axios.postJson<any>(
    `${baseUrl}/wave/model/subsystem/device/page`,
    data
  )
}

// 根据型号ID查询型号设备关联列表
export const getModelSubsystemDeviceByModelIdApi = (
  modelId: number | string
) => {
  return axios.post(`${baseUrl}/wave/model/subsystem/device/listByModelId`, {
    modelId,
  })
}

// 根据型号分系统关联ID查询型号设备关联列表
export const getListByModelSubsystemIdApi = (
  modelSubsystemId: number | string
) => {
  return axios.post(
    `${baseUrl}/wave/model/subsystem/device/listByModelSubsystemId`,
    { modelSubsystemId }
  )
}

// 根据ID查询型号设备关联详情
export const getModelSubsystemDeviceDetailApi = (id: number | string) => {
  return axios.post(`${baseUrl}/wave/model/subsystem/device/getById`, {
    id,
  })
}

// 新增型号设备关联
export const createModelSubsystemDeviceApi = (data: {
  modelId?: number | string
  modelSubsystemId: number | string
  deviceId: number | string
  quantity?: number
  status?: string
  remark?: string
}) => {
  return axios.postJson(`${baseUrl}/wave/model/subsystem/device/save`, data)
}

// 更新型号设备关联
export const updateModelSubsystemDeviceApi = (data: {
  id: number | string
  modelId?: number | string
  modelSubsystemId: number | string
  deviceId: number | string
  quantity?: number
  status?: StatusEnum
  remark?: string
}) => {
  return axios.postJson(`${baseUrl}/wave/model/subsystem/device/update`, data)
}

// A
// A类设备
// B
// B类设备
// C
// C类设备
// D
// D类设备
// E_A
// E类设备-A类设备组合
// E_B
// E类设备-B类设备组合
// E_C
// E类设备-C类设备组合
// E_D
// E类设备-D类设备组合
export enum StatusEnum {
  A = 'A',
  B = 'B',
  C = 'C',
  D = 'D',
  E_A = 'E-A',
  E_B = 'E-B',
  E_C = 'E-C',
  E_D = 'E-D',
}

// 删除型号设备关联（逻辑删除）
export const deleteModelSubsystemDeviceApi = (id: number | string) => {
  return axios.post(`${baseUrl}/wave/model/subsystem/device/delete`, { id })
}

// 批量删除型号设备关联（逻辑删除）
export const batchDeleteModelSubsystemDeviceApi = (
  ids: (number | string)[]
) => {
  return axios.postJson(
    `${baseUrl}/wave/model/subsystem/device/batchDelete`,
    ids
  )
}
