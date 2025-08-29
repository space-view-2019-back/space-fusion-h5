import axios from '@/utils/request'

import { ProcessAssignListRES } from './types'

/**
 * 审批节点
 */
export function getProcessApplyList(data: any) {
  return axios.postJson<ProcessAssignListRES>(
    '/space-cloud-wfms/processNode/apply',
    data
  )
}

/**
 * 我的节点
 */
export function getProcessAssignList(data: any) {
  return axios.postJson<ProcessAssignListRES>(
    '/space-cloud-wfms/processNode/assign',
    data
  )
}

/**
 * 我的节点
 */
export function geCompleteNode() {
  return axios.postJson<ProcessAssignListRES>(
    '/space-cloud-wfms/processNode/complete',
    {}
  )
}
