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

export interface StationVisibilityQueryDTO {
  /** 平根轨道ID */
  meanOrbitId: number | string
  /** 开始时间（格式：yyyy-MM-dd HH:mm:ss） */
  startTime: string
  /** 结束时间（格式：yyyy-MM-dd HH:mm:ss） */
  endTime: string
}

export default {
  queryTleEclipseWindows(params: TleEclipseWindowQueryDTO) {
    return axios.postJson<TleEclipseWindowVo[]>(
      `${SERVICE_PREFIX}/orekit/queryTleEclipseWindows`,
      params
    )
  },

  /**
   * 地面站可见性分析
   * @param meanOrbitId 平根轨道ID
   * @param startTime 开始时间
   * @param endTime 结束时间
   */
  analysisStationVisibility(params: StationVisibilityQueryDTO) {
    return axios.postJson(
      `${SERVICE_PREFIX}/alnesOrbitCalc/analysisStation`,
      params
    )
  },
}
