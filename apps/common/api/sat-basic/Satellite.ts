import axios from '../../utils/request'
import {
  SatelliteDetails,
  SatelliteQuery,
  TotalInfoRES,
} from './types/SatelliteTypes'

export default class SatelliteAPI {
  /**
   * 获取大屏供应商列表
   */
  static totalInfo(menuId: string) {
    return axios.get<TotalInfoRES>(`/sat-basic/satellite/totalInfo`, {
      menuId,
    })
  }
  /**
   * 卫星列表
   */
  static satelliteList(data?: SatelliteQuery) {
    return axios.postJson<SatelliteDetails[]>(`/sat-basic/satellite/list`, data)
  }
  /**
   * 更新卫星信息
   */
  static updateSatellite(params: SatelliteDetails) {
    return axios.postJson<SatelliteDetails[]>(
      `/sat-basic/satellite/updateSatellite`,
      params
    )
  }
  /**
   * 启用/禁用卫星
   */
  static toggleSatelliteStatus(satelliteId: string) {
    return axios.postJson<SatelliteDetails[]>(
      `/sat-basic/satellite/toggleSatelliteStatus`,
      {
        satelliteId,
      }
    )
  }
  /**
   * 批量获取卫星 ID 列表
   */
  static batchSatelliteIds(satelliteId: string) {
    return axios.postJson<string[]>(
      `/sat-basic/satellite/batchSatelliteIds`,
      { satelliteId }
    )
  }
}
