import axios from '@/utils/request'

// const baseUrl = '/sat-telemetry-processing'
const baseUrl = '/sat-basic'

export const queryAuthRangeList = (data: any) => {
  return axios.postJson(`${baseUrl}/authRange/queryList`, data)
}

// 根据参数ID获取正确的阈值范围
export interface WatchRuleByParamQuery {
  satelliteId: string | number
  paramIds: string[]
}
export const getWatchRuleByParam = (data: WatchRuleByParamQuery) => {
  return axios.postJson<{ [key: string]: any }>(
    `${baseUrl}/watchRule/queryByParam`,
    data
  )
}
