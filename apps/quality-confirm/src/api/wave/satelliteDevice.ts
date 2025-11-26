import axios from '@quality/utils/request'

const baseUrl = '/code-wave-quality-confirm'

// 分页查询星上设备列表
export const getDevicePageApi = (data: {
  current?: number
  size?: number
  deviceCode?: string
  deviceName?: string
  [key: string]: any
}) => {
  return axios.postJson<any>(`${baseUrl}/wave/satellite/device/page`, data)
}

// 获取所有星上设备列表
export const getAllDeviceListApi = (data?: any) => {
  return axios.postJson<any>(
    `${baseUrl}/wave/satellite/device/list`,
    data || {}
  )
}

// 根据ID查询星上设备详情
export const getDeviceDetailApi = (id: number | string) => {
  return axios.post(`${baseUrl}/wave/satellite/device/getById`, { id })
}

// 新增星上设备
export const createDeviceApi = (data: {
  deviceCode: string
  deviceName: string
  remark?: string
}) => {
  return axios.postJson(`${baseUrl}/wave/satellite/device/save`, data)
}

// 更新星上设备
export const updateDeviceApi = (data: {
  id: number | string
  deviceCode: string
  deviceName: string
  remark?: string
}) => {
  return axios.postJson(`${baseUrl}/wave/satellite/device/update`, data)
}

// 删除星上设备（逻辑删除）
export const deleteDeviceApi = (id: number | string) => {
  return axios.post(`${baseUrl}/wave/satellite/device/delete`, { id })
}

// 批量删除星上设备（逻辑删除）
export const batchDeleteDeviceApi = (ids: (number | string)[]) => {
  return axios.postJson(`${baseUrl}/wave/satellite/device/batchDelete`, ids)
}

// 校验设备编码唯一性
export const checkDeviceCodeUniqueApi = (
  deviceCode: string,
  excludeId?: number | string
) => {
  return axios.post(`${baseUrl}/wave/satellite/device/checkDeviceCode`, {
    deviceCode,
    excludeId,
  })
}
