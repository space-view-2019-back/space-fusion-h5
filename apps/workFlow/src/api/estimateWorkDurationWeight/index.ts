import axios from '@/utils/request'

import {
  BatchDeleteWeightDTO,
  EstimateWorkDurationWeightPageRES,
  EstimateWorkDurationWeightVo,
  QueryEstimateWorkDurationWeightDTO,
  RemoveEstimateWorkDurationWeightDTO,
  SaveEstimateWorkDurationWeightDTO,
} from './types'

const BASE = '/space-cloud-wfms/estimateWorkDurationWeight'

/**
 * 分页查询预计工时加权配置列表
 */
export function getEstimateWorkDurationWeightListPageApi(
  data: QueryEstimateWorkDurationWeightDTO
) {
  return axios.postJson<EstimateWorkDurationWeightPageRES>(
    `${BASE}/getListPage`,
    data
  )
}

/**
 * 新增/修改预计工时加权配置
 * @param data.id - 修改时必传
 */
export function saveOrUpdateEstimateWorkDurationWeightApi(
  data: SaveEstimateWorkDurationWeightDTO
) {
  return axios.postJson<EstimateWorkDurationWeightVo>(
    `${BASE}/saveOrUpdate`,
    data
  )
}

/**
 * 删除预计工时加权配置
 */
export function removeEstimateWorkDurationWeightApi(
  data: RemoveEstimateWorkDurationWeightDTO
) {
  return axios.postJson<null>(`${BASE}/remove`, data)
}

/**
 * 批量删除预计工时加权配置
 */
export function batchRemoveEstimateWorkDurationWeightApi(
  data: BatchDeleteWeightDTO
) {
  return axios.postJson<null>(`${BASE}/batchRemove`, data)
}

/**
 * 预计工时加权配置
 */
export function importExcelExpectedHourWeightedAllocation(file: File) {
  const formData = new FormData()
  formData.append('file', file)
  return axios.postFile<ResponseData<null>>(
    `space-cloud-wfms/estimateWorkDurationWeight/importExcel`,
    formData
  )
}
