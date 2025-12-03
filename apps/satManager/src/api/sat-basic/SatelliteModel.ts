import axios from '@/utils/request'

const SERVICE_PREFIX = '/sat-basic'

export default {
  /**
   * 获取卫星列表
   */
  getSatelliteList({ constellationId, cnName }: any) {
    return axios.post(`${SERVICE_PREFIX}/satellite/list`, {
      condition: JSON.stringify({
        constellationId,
        cnName,
      }),
    })
  },
  /**
   * 查询星座卫星信息
   * type = 9,即查询轨控卫星集合
   */
  querySatelliteGroup(type?: number) {
    return axios.post(`${SERVICE_PREFIX}/satellite/querySatelliteGroup`, {
      type,
    })
  },
  /**
   * 获取卫星指令虚拟信道识别字
   * @param satelliteId
   */
  getInstructionVirtualChannel(satelliteId: string) {
    return axios.post(
      `${SERVICE_PREFIX}/satellite/getInstructionVirtualChannel`,
      {
        satelliteId,
      }
    )
  },
}
