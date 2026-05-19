import axios from '@/utils/request'

const SERVICE_PREFIX = '/sat-space-dynamics'

export interface TleEclipseWindowQueryDTO {
  satelliteId: string
  date: string
}

export interface TleEclipseWindowVo {
  startTime?: string
  stopTime?: string
  durationMin?: number
}

export default {
  queryTleEclipseWindows(params: TleEclipseWindowQueryDTO) {
    return axios.postJson<TleEclipseWindowVo[]>(
      `${SERVICE_PREFIX}/orekit/queryTleEclipseWindows`,
      params
    )
  },
}
