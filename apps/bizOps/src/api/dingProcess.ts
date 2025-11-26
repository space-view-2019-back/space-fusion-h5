import request from '@/utils/request'

/**
 * 创建合同
 */
export function getDingProcessListApi(data: {
  processType: string
  contractNodeId: string
  current: number
  size: number
  [key: string]: any
}) {
  return request.postJson<any>('/space-fusion-biz-ops/dingProcess/list', data)
}
