import axios from '@/utils/request'
import { AccessStatusEnum } from '@/views/flow/types'

import { saveOrUpdate } from '../process/types'
import { NodeLogsType, Operation, UpdateNode } from './types'

/**
 * 获取流程节点列表
 * node为true时，id为节点id(joinNodeId)，不传或否则为流程id(processId)
 */
export function getNodeListApi(id: string, node?: boolean) {
  return axios.post<any>('/processNode/getList', { dataId: id, node })
}

/**
 * 保存或更新节点
 */
export function saveOrUpdateApi(data: any) {
  return axios.post<any>('/processNode/saveOrUpdate', data)
}

/**
 * 添加流程节点
 */
export function saveNodeApi(data: any) {
  return axios.post<any>('/processNode/saveNode', data)
}

/**
 * 删除流程节点
 */
export function removeNodeApi(id: string) {
  return axios.post<any>('/processNode/remove', { processNodeId: id })
}

/**
 * 批量保存流程节点
 */
export function updateNodeListApi(data: any) {
  return axios.post<any>('/processNode/updateNodeList', data)
}

/**
 * 批量保存流程节点
 */
export function operationApi(data: Operation) {
  return axios.post<any>('/processNode/operation', data)
}

/**
 * 批量保存流程节点
 */
export function getNodeLogsApi(id: string) {
  return axios.post<NodeLogsType[]>('/processNode/getNodeLogs', {
    processNodeId: id,
  })
}

/**
 * 获取节点更新时间
 */
export function getNodeUpdateTime(id: string) {
  return axios.post<any>('/processNode/getNodeTime', { processNodeId: id })
}

/**
 * 设置节点的接入状态
 */
export function setNodeAccessApi(
  accessStatus: AccessStatusEnum,
  nodeId: string
) {
  return axios.post<any>('/processNode/setNodeAccess', {
    accessStatus,
    nodeId,
  })
}

/**
 * 节点关联流程
 */
export function joinProcessApi(
  processData: saveOrUpdate | null,
  nodeId: string
) {
  return axios.post<any>('/processNode/joinProcess', { nodeId, processData })
}

/**
 * 节点关联节点
 */
export function joinNodeApi(
  nodeId: string,
  joinNodeId: string | null,
  add: boolean
) {
  return axios.post<any>('/processNode/joinNode', { nodeId, joinNodeId, add })
}

/**
 * 保存流程节点
 */
export function updateNodeApi(data: UpdateNode) {
  return axios.post<any>('/processNode/updateNode', data)
}

/**
 * 节点移动
 * preNodeId, 如果是分支内group的第一个节点，则传groupid
 * groupNodeId, 只有移动到分支里边的时候，才有值
 */
export function moveNodeApi(
  processId: string,
  nodeId: string,
  preNodeId: string | null,
  groupNodeId: string | null
) {
  return axios.post<any>('/processNode/move', {
    processId,
    nodeId,
    preNodeId,
    groupNodeId,
  })
}

/**
 * 根据节点Id获取流程信息
 *  @dataId 节点id
 */
export function getProcessInfoApi(dataId: string) {
  return axios.post<any>('/processNode/getByNodeProcessInfo', {
    dataId,
  })
}
