import axios from '../../utils/request'
import { ParamTotal } from './types/ParamTypes'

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
}
