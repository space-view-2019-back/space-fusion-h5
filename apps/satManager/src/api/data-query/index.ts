import axios from '@/utils/request'

// const baseUrl = '/sat-telemetry-processing'
const baseUrl = '/sat-basic'

export const queryAuthRangeList = (data: any) => {
  return axios.postJson(`${baseUrl}/authRange/queryList`, data)
}
