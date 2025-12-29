import axios from '@/utils/request'

import {
  ParamAssignInfo,
  queryAuthedSatelliteGroupRES,
} from './types/UserModelTypes'

/**
 * 查询星座卫星信息
 */
export const querySatelliteGroup = () => {
  return axios.get<queryAuthedSatelliteGroupRES>(
    `/sat-ait-handle/satelite/queryAuthedSatellite`,
    {}
  )
}

/**
 * 查询用户拥有权限的的星座卫星信息
 * @param menuId 可选，若传入，则传入对应页面用户拥有权限的星座卫星信息
 */
export const queryAuthedSatelliteGroup = (menuId: string, type?: number) => {
  return axios.get<queryAuthedSatelliteGroupRES>(
    `/sat-ait-handle/satellite/queryAuthedSatellite`,
    { menuId, type }
  )
}

export const getParamAssignInfoApi = (
  satelliteId: number | string,
  onlyPackage?: boolean
) => {
  return axios.postJson<ParamAssignInfo[]>(
    `/sat-ait-handle/param/getParamAssignInfo`,
    {
      satelliteId,
      onlyPackage,
    }
  )
}
