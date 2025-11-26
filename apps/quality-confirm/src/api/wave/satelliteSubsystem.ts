import axios from '@quality/utils/request'

const baseUrl = '/code-wave-quality-confirm'

// 分页查询卫星分系统列表
export const getSubsystemPageApi = (data: {
  current?: number
  size?: number
  subsystemCode?: string
  subsystemName?: string
  [key: string]: any
}) => {
  return axios.postJson<any>(`${baseUrl}/wave/satellite/subsystem/page`, data)
}

// 获取所有卫星分系统列表
export const getAllSubsystemListApi = (data?: any) => {
  return axios.postJson<any>(
    `${baseUrl}/wave/satellite/subsystem/list`,
    data || {}
  )
}

// 根据ID查询卫星分系统详情
export const getSubsystemDetailApi = (id: number | string) => {
  return axios.postJson(`${baseUrl}/wave/satellite/subsystem/detail`, { id })
}

// 新增卫星分系统
export const createSubsystemApi = (data: {
  subsystemCode: string
  subsystemName: string
  remark?: string
}) => {
  return axios.postJson(`${baseUrl}/wave/satellite/subsystem/save`, data)
}

// 更新卫星分系统
export const updateSubsystemApi = (data: {
  id: number | string
  subsystemCode: string
  subsystemName: string
  remark?: string
}) => {
  return axios.postJson(`${baseUrl}/wave/satellite/subsystem/update`, data)
}

// 删除卫星分系统（逻辑删除）
export const deleteSubsystemApi = (id: number | string) => {
  return axios.post(`${baseUrl}/wave/satellite/subsystem/delete`, { id })
}

// 批量删除卫星分系统（逻辑删除）
export const batchDeleteSubsystemApi = (ids: (number | string)[]) => {
  return axios.postJson(`${baseUrl}/wave/satellite/subsystem/batchDelete`, ids)
}

// 校验分系统代字唯一性
export const checkSubsystemCodeUniqueApi = (
  subsystemCode: string,
  excludeId?: number | string
) => {
  return axios.post(`${baseUrl}/wave/satellite/subsystem/checkSubsystemCode`, {
    subsystemCode,
    excludeId,
  })
}
