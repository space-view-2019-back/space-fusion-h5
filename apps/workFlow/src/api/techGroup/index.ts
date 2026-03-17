import axios from '@/utils/request'

import {
  BatchDeleteDTO,
  BTechGroup,
  QueryTechGroupDTO,
  SaveTechGroupDTO,
  TechGroupPageRES,
} from './types'

const BASE = '/space-cloud-wfms/techGroup'

/**
 * 分页查询专业组列表
 */
export function getTechGroupListPageApi(data: QueryTechGroupDTO) {
  return axios.postJson<TechGroupPageRES>(`${BASE}/getListPage`, data)
}

/**
 * 获取所有专业组（不分页）
 */
export function getAllTechGroupListApi() {
  return axios.postJson<BTechGroup[]>(`${BASE}/getAllList`,{})
}

/**
 * 新增/修改专业组
 * @param data.id - 修改时必传
 * @param data.techGroup - 专业组名称
 */
export function saveOrUpdateTechGroupApi(data: SaveTechGroupDTO) {
  return axios.postJson<BTechGroup>(`${BASE}/saveOrUpdate`, data)
}

/**
 * 删除专业组
 * @param id - 专业组ID（Query参数）
 */
export function removeTechGroupApi(id: number) {
  return axios.post<null>(`${BASE}/remove`, {id})
}

/**
 * 批量删除专业组
 */
export function batchRemoveTechGroupApi(data: BatchDeleteDTO) {
  return axios.postJson<null>(`${BASE}/batchRemove`, data)
}
