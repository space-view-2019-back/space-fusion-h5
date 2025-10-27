import request from '@/utils/request'

/**
 * 创建收入计划
 */
export function createRevenueSchemeApi(data: any) {
  return request.postJson<any>(
    '/space-fusion-biz-ops/revenue-scheme/create',
    data
  )
}

/**
 * 收入计划查询
 */
export function getRevenueSchemeListApi(data: any) {
  return request.postJson<any>(
    '/space-fusion-biz-ops/revenue-scheme/listPage',
    data
  )
}

/**
 * 编辑收入计划
 */
export function editRevenueSchemeApi(data: any) {
  return request.postJson<any>(
    '/space-fusion-biz-ops/revenue-scheme/update',
    data
  )
}

/**
 * 删除收入计划
 */
export function deleteRevenueSchemeApi(data: {
  dataId: string
  nodeVos: any[]
}) {
  return request.postJson<any>(
    '/space-fusion-biz-ops/revenue-scheme/delete',
    data
  )
}

/**
 * 获取收入计划详情
 */
export function getRevenueSchemeDetailApi(id: string) {
  return request.post<any>('/space-fusion-biz-ops/revenue-scheme/detail', {
    dataId: id,
  })
}
