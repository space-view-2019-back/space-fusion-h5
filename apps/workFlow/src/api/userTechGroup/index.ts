import axios from '@/utils/request'

import {
  BatchDeleteDTO,
  BatchUpdateTechGroupDTO,
  QueryUserTechGroupDTO,
  RemoveUserTechGroupDTO,
  SaveUserTechGroupDTO,
  UserTechGroupPageRES,
  UserTechGroupVo,
} from './types'

const BASE = '/space-cloud-wfms/userTechGroup'

/**
 * 获取用户专业组列表（分页）
 */
export function getUserTechGroupListPageApi(data: QueryUserTechGroupDTO) {
  return axios.postJson<UserTechGroupPageRES>(`${BASE}/getListPage`, data)
}

/**
 * 新增/修改用户专业组（id 为空时新增，不为空时修改）
 */
export function saveOrUpdateUserTechGroupApi(data: SaveUserTechGroupDTO) {
  return axios.postJson<UserTechGroupVo>(`${BASE}/saveOrUpdate`, data)
}

/**
 * 批量修改专业组
 */
export function batchUpdateTechGroupApi(data: BatchUpdateTechGroupDTO) {
  return axios.postJson<null>(`${BASE}/batchUpdateTechGroup`, data)
}

/**
 * 删除用户专业组（逻辑删除）
 */
export function removeUserTechGroupApi(data: RemoveUserTechGroupDTO) {
  return axios.postJson<null>(`${BASE}/remove`, data)
}

/**
 * 批量删除用户专业组（逻辑删除）
 */
export function batchRemoveUserTechGroupApi(data: BatchDeleteDTO) {
  return axios.postJson<null>(`${BASE}/batchRemove`, data)
}

/**
 * Excel 导入用户专业组
 * Excel 格式：第一列「姓名」，第二列「专业组」
 */
export function importExcelUserTechGroupApi(file: File) {
  const formData = new FormData()
  formData.append('file', file)
  return axios.postFile<ResponseData<null>>(`${BASE}/importExcel`, formData)
}



/**
 * 根据用户 id 查询专业组
 */
export function getUserTechGroupByUserIdApi(userId: number) {
  return axios.post<string>(`${BASE}/getUserTechGroup`, { userId })
}
