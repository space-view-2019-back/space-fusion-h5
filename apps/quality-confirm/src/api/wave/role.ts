import axios from '@quality/utils/request'

const baseUrl = '/code-wave-quality-confirm'

// 分页查询角色列表
export const getRolePageApi = (data: {
  current?: number
  size?: number
  roleName?: string
  [key: string]: any
}) => {
  return axios.postJson<any>(`${baseUrl}/wave/role/page`, data)
}

// 获取所有角色列表
export const getAllRoleListApi = (data?: any) => {
  return axios.postJson<any>(`${baseUrl}/wave/role/list`, data || {})
}

// 根据ID查询角色详情
export const getRoleDetailApi = (id: number | string) => {
  return axios.post(`${baseUrl}/wave/role/getById`, { id })
}

// 新增角色
export const createRoleApi = (data: { roleName: string }) => {
  return axios.postJson(`${baseUrl}/wave/role/save`, data)
}

// 更新角色
export const updateRoleApi = (data: {
  id: number | string
  roleName: string
}) => {
  return axios.postJson(`${baseUrl}/wave/role/update`, data)
}

// 删除角色（逻辑删除）
export const deleteRoleApi = (id: number | string) => {
  return axios.post(`${baseUrl}/wave/role/delete`, { id })
}

// 批量删除角色（逻辑删除）
export const batchDeleteRoleApi = (ids: (number | string)[]) => {
  return axios.postJson(`${baseUrl}/wave/role/batchDelete`, ids)
}

// 校验角色名称唯一性
export const checkRoleNameUniqueApi = (
  roleName: string,
  excludeId?: number | string
) => {
  return axios.post(`${baseUrl}/wave/role/checkRoleName`, {
    roleName,
    excludeId,
  })
}
