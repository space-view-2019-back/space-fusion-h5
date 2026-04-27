import axios from '@ait/utils/request'

import { ParamGroupRes, ParamTotal } from './types/ParamTypes'

export default class ParamAPI {
  /**
   * 获取卫星参数统计
   */
  static getParamTotal(menuId: string, satelliteId?: string) {
    return axios.postJson<ParamTotal>(`/sat-basic/param/getParamTotal`, {
      menuId,
      satelliteId,
    })
  }
  /**
   * 获取参数包分组]
   * @param satelliteIds 卫星ID列表
   */

  static getParamGroup(satelliteIds: string[]) {
    return axios.postJson<ParamGroupRes[]>(`/sat-basic/param/paramGroup`, {
      satelliteIds,
    })
  }

  /**
   * 获取无权谢谢 参数包分组
   * @param satelliteIds 卫星ID列表
   */
  static getAitParamGroup(satelliteIds: string[]) {
    return axios.postJson<ParamGroupRes[]>(`/sat-ait-handle/pkg/paramGroup`, {
      satelliteIds,
    })
  }
}
