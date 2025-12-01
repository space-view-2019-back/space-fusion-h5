import axios from '@/utils/request'

const SERVICE_PREFIX = '/sat-basic'

export default {
  /**
   * 任务类型查询
   */
  getTaskDataType() {
    return axios.postJson(`${SERVICE_PREFIX}/taskData/getTaskDataType`, {})
  },
  /**
   * 任务数据查询
   * @param condition 查询条件
   */
  listPaging(condition: any) {
    return axios.postJson(`${SERVICE_PREFIX}/taskData/listPaging`, condition)
  },
  /**
   * 获取任务数据处理配置
   */
  getHandleConfig(satelliteId: string) {
    return axios.post(`${SERVICE_PREFIX}/taskData/getHandleConfig`, {
      satelliteId: satelliteId,
    })
  },
  /**
   * 获取任务数据处理历史日志
   */
  getHistoryLog(id: string) {
    return axios.post(`${SERVICE_PREFIX}/taskData/getHistoryLog`, {
      id: id,
    })
  },
  /**
   * 处理任务数据文件
   * @param config 文件处理配置
   */
  handleTaskData(config: any) {
    return axios.postJson(`${SERVICE_PREFIX}/taskData/handleTaskData`, config)
  },
}

