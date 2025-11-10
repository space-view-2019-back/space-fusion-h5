import axios from '@quality/utils/request'

const baseUrl = '/code-wave-quality-confirm'

// 分页查询用户型号角色关联列表
export const getModelUserRolePageApi = (data: {
  current?: number
  size?: number
  userId?: number
  modelId?: number
  roleId?: number
  [key: string]: any
}) => {
  return axios.postJson<any>(`${baseUrl}/wave/model/user/role/page`, data)
}

// 根据用户ID查询用户型号角色关联列表
export const getModelUserRoleByUserIdApi = (userId: number | string) => {
  return axios.post<any>(`${baseUrl}/wave/model/user/role/listByUserId`, {
    userId,
  })
}

// 根据型号ID查询用户型号角色关联列表
export const getModelUserRoleByModelIdApi = (modelId: number | string) => {
  return axios.post<any>(`${baseUrl}/wave/model/user/role/listByModelId`, {
    modelId,
  })
}

// 根据ID查询用户型号角色关联详情
export const getModelUserRoleDetailApi = (id: number | string) => {
  return axios.post(`${baseUrl}/wave/model/user/role/getById`, { id })
}

// 新增用户型号角色关联
export const createModelUserRoleApi = (data: {
  userId: number | string
  modelId: number | string
  roleId: number | string
}) => {
  return axios.postJson(`${baseUrl}/wave/model/user/role/save`, data)
}

// 更新用户型号角色关联
export const updateModelUserRoleApi = (data: {
  id: number | string
  userId: number | string
  modelId: number | string
  roleId: number | string
}) => {
  return axios.postJson(`${baseUrl}/wave/model/user/role/update`, data)
}

// 删除用户型号角色关联（逻辑删除）
export const deleteModelUserRoleApi = (id: number | string) => {
  return axios.post(`${baseUrl}/wave/model/user/role/delete`, { id })
}

// 批量删除用户型号角色关联（逻辑删除）
export const batchDeleteModelUserRoleApi = (ids: (number | string)[]) => {
  return axios.postJson(`${baseUrl}/wave/model/user/role/batchDelete`, ids)
}
