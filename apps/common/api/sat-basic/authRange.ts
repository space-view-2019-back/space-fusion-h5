import axios from '../../utils/request'
import { deptRES } from './types/deptModel'

const baseUrl = '/sat-telemetry-consumer'
/**
 * 授权信息模型接口
 */
export interface AuthRequest {
  satelliteId: number | string // 必需: 卫星ID
  id?: number | string // 可选: ID
  authName: string // 必需: 授权名称
  authType: 0 | 1 | 2 // 可选: 授权类型 (枚举值) 0参数订阅  1 参数查询 2多星参数查询
  authRange: 0 | 1 | 2 // 可选: 授权范围 (枚举值, 默认值: 0)  0 私人可见  1 公开可见  2 项目组可见
  refId?: number // 可选: 关联ID
  refIds?: number[] | string[] // 可选: 关联ID集合 (默认值: [])
  authIds?: number[] | string[] // 可选: 授权ID集合
  authDetail?: string // 可选: 授权详情 (默认值: '') JSON串
}
/**
 * 授权范围保存接口
 *
 * @param data - 授权信息数据，类型为 ApifoxModel
 * @returns 返回一个 Promise，类型为 deptRES
 */
export const authRangeApi = (data?: AuthRequest) => {
  return axios.postJson<deptRES>(`/sat-basic/authRange/save`, data)
}

/**
 * 获取授权列表
 */
export interface AuthQueryListRequest {
  satelliteId: number | string // 必需: 卫星ID
  authType: 0 | 1 | 2 // 可选: 授权类型 (枚举值) 0参数订阅  1 参数查询 2多星参数查询
}
export interface authQueryListRES {
  id: string
  authName: string
  authType: number
  refIds: string
  authDetail: string
  edit: boolean
  createAt: string
  createUser?: string
  groupName: string
  authRange: string
}
export const authQueryListApi = (data?: AuthQueryListRequest) => {
  return axios.postJson<authQueryListRES[]>(
    `${baseUrl}/authRange/queryList`,
    data
  )
}

/**
 * 移除授权
 */
export const authRangeRemoveApi = (data: {
  satelliteId: number | string // 必需: 卫星ID
  id: number | string // 必需: ID
}) => {
  return axios.postJson<deptRES>(`/sat-basic/authRange/moveAuth`, data)
}
