import request, { ContentType } from '@planManage/utils/request'

import { BaseData } from './types'

/**
 * 保存基本信息
 */
export interface SaveBasicInfoApiData {
  id?: number | string
  name: string
  code: string
  type: string
  satelliteCount: number | string
  useAccount: string
  runDate: string
  outFactoryDate: string
  projectUserId: number | string
  spaceWeight: number | string
}
export function saveBasicInfoApi(data: SaveBasicInfoApiData) {
  return request.postJson(
    '/space-fusion-production-planning/model/saveBasicInfo',
    data
  )
}

/**
 * 获取型号列表
 */
export interface GetModelListApiData {
  name?: string
  code?: string
  area?: string
  status?: string
  user?: string
  leader?: string[]
}
export interface getModelListApiRES {
  id: string
  name: string
  code: string
  type: string
  satelliteCount: number
  useAccount: string
  runDate: string
  outFactoryDate: string
  projectUserId: string
  spaceWeight: number
}
export function getModelListApi(data: GetModelListApiData) {
  return request.postJson<getModelListApiRES[]>(
    '/space-fusion-production-planning/model/list',
    data
  )
}

/**
 * 删除型号信息
 */
export function removeModelApi(id: string | number) {
  return request.postJson(
    `/space-fusion-production-planning/model/remove?modelId=${id}`,
    {}
  )
}
