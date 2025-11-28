import axios from '@/utils/request'

const baseUrl = '/sat-telemetry-statistics'

export default {
  /**
   * 获取轨道控制计划列表
   * @param satelliteId 卫星ID
   * @param startTime 开始时间
   * @param endTime 结束时间
   */
  getOrbitCtlPlanList(data: any) {
    return axios.postJson(
      `${baseUrl}/alnesOrbitCtl/listPage`,
      data
    )
  },

  /**
   * 获取轨道控制计划详情
   * @param id 轨道控制计划ID
   */
  getOrbitCtlPlanDetail(id: string) {
    return axios.get(`${baseUrl}/alnesOrbitCtl/detail/${id}`, {})
  },

  /**
   * 下载轨道控制计划文件
   * @param dataId 数据ID
   * @param key 数据KEY
   */
  downloadOrbitCtlPlanFile(data: any) {
    return axios.postJson<any>(
      `${baseUrl}/alnesOrbitCtl/generateFile`,
      data,
      {
        headers: { 'content-type': 'application/json;charset=UTF-8' },
        responseType: 'blob',
      }
    )
  },

  /**
   * 删除轨道控制计划
   * @param id 轨道控制计划ID
   */
  deleteOrbitCtlPlan(id: string) {
    return axios.post(`${baseUrl}/alnesOrbitCtl/delete`, { id })
  },

  /**
   * 手动轨道控制规划
   * @param satelliteIds 卫星ID列表
   * @param startTime 开始时间
   * @param endTime 结束时间
   * @param electricThrusterDuration 电推工作时长(s)
   * @param controlOrbitCount 轨控圈数(圈)
   * @param firstControlOrbitNumber 首控圈号
   */
  manualCalc(data: any) {
    return axios.postJson(
      `${baseUrl}/alnesOrbitCtl/manualCalc`,
      data
    )
  },
}
