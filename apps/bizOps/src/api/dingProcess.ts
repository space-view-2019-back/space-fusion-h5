import request from '@/utils/request'

/**
 * 创建合同
 */
export function getDingProcessListApi(
  processType: string,
  contractNodeId: string
) {
  return request.postJson<any>('/space-fusion-biz-ops/dingProcess/list', {
    processType,
    contractNodeId,
  })
}
