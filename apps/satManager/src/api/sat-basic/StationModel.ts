import axios from '@/utils/request'

// The new project's axios wrapper typically handles baseURL, but let's keep the explicit path part from the old project
// assuming /sat-basic is the service prefix.
// In the new project, verify if baseUrl is needed or handled by proxy.
// Based on other files, it seems they use relative paths like /sat-telemetry/...
const SERVICE_PREFIX = '/sat-basic'

export default {
  /**
   * 获取地面站列表
   * @param params { status, name, providerId }
   */
  getStationList(params: any) {
    // const { status, name, providerId } = params || {}
    return axios.postJson<any>(`${SERVICE_PREFIX}/station/list`, params)
  },

  /**
   * 运营商获取
   */
  getProviderList() {
    return axios.get<any>(`${SERVICE_PREFIX}/provider/list`, {})
  },

  /**
   * 删除站点
   * @param params { ids: string }
   */
  removeStation(params: any) {
    // Old API expects { id: ids }
    return axios.post(`${SERVICE_PREFIX}/station/removeStation`, {
      id: params.ids,
    })
  },

  /**
   * 更改地面站状态
   * @param params { ids: string, isEnabled: boolean }
   */
  setStationStatus(params: any) {
    return axios.postJson(
      `${SERVICE_PREFIX}/station/changeDetailStatus`,
      params
    )
  },

  /**
   * 更改地面站行数据状态
   * @param params { ids: string, isEnabled: boolean }
   */
  setStationLowStatus(params: any) {
    return axios.postJson(`${SERVICE_PREFIX}/station/changeStatus`, params)
  },

  /**
   * 新建或修改站点
   * @param params Form data
   */
  saveOrUpdateStation(params: any) {
    return axios.postJson(
      `${SERVICE_PREFIX}/station/saveOrUpdateStation`,
      params
    )
  },
}
