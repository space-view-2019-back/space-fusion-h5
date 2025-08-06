import axios from '@/utils/request'
import { StatusEnum } from '@/views/flow/types'

import {
  CopyProcess,
  ProcessInfo,
  QueryParams,
  RemoveBranch,
  SaveOrUpdateResult,
} from './types'

/**
 * 添加或修改流程
 */
export function saveOrUpdate(data: Partial<SaveOrUpdateResult>) {
  return axios.postJson<SaveOrUpdateResult>(
    '/space-cloud-wfms/process/saveOrUpdate',
    data
  )
}

/**
 * 获取所有流程
 */
export function getListPageApi(data: QueryParams) {
  return axios.postJson<any>('/space-cloud-wfms/process/getListPage', {
    ...data,
    current: 1,
    size: 5000,
  })
}

/**
 * 删除流程
 */
export function removeProcessApi(id: string) {
  return axios.post<any>('/space-cloud-wfms/process/remove', {
    processId: id,
  })
}

/**
 * 复制流程
 */
export function copyProcess(data: Partial<CopyProcess>) {
  return axios.postJson<SaveOrUpdateResult>(
    '/space-cloud-wfms/process/copy',
    data
  )
}

/**
 * 根据ID获取流程
 */
export function getProcessById(processId: string) {
  return axios.post<SaveOrUpdateResult>(
    '/space-cloud-wfms/process/getProcessById',
    {
      processId,
    }
  )
}

/**
 * 删除分支
 */
export function removeBranch(data: RemoveBranch) {
  return axios.postJson<any>('/space-cloud-wfms/processNode/removeBranch', data)
}

/**
 * 更新计算时间
 */
export function updateCalcTimeApi(calcHour: number, nodeId: string) {
  return axios.postJson<any>('/space-cloud-wfms/processNode/updateCalcTime', {
    calcHour,
    nodeId,
  })
}

/**
 * 获取流程更新时间
 */
export function getProcessTimeApi(processId: string) {
  return axios.post<ProcessInfo>('/space-cloud-wfms/process/getProcessTime', {
    processId,
  })
}

/**
 * 修改流程状态
 * @param dataId 流程id
 */
export function changeStatusApi(dataId: string, status: StatusEnum) {
  return axios.postJson<any>('/space-cloud-wfms/process/changeStatus', {
    dataId,
    status,
  })
}
