import type { DataVolumeQueryDTO } from '@/api/generated/sat-basic/models/data-volume-query-dto'
import type { SatelliteVolume } from '@/api/generated/sat-basic/models/satellite-volume'
import type { TaskStatisticsQueryDTO } from '@/api/generated/sat-basic/models/task-statistics-query-dto'
import type { TaskStatisticsResult } from '@/api/generated/sat-basic/models/task-statistics-result'
import request from '@/utils/request'

const SERVICE_PREFIX = '/sat-basic/satelliteDataAnalysis'

export type TimeGrouping = 'DAY' | 'WEEK' | 'MONTH'

export default {
  /** 数传量统计 */
  dataVolume(params: DataVolumeQueryDTO) {
    return request.postJson<SatelliteVolume[]>(
      `${SERVICE_PREFIX}/dataVolume`,
      params
    )
  },

  /** 任务统计 */
  taskStatistics(params: TaskStatisticsQueryDTO) {
    return request.postJson<TaskStatisticsResult>(
      `${SERVICE_PREFIX}/taskStatistics`,
      params
    )
  },

  /** 获取卫星-厂商映射 */
  getSatelliteProviderMapping() {
    return request.postJson<Record<string, string>>(
      `${SERVICE_PREFIX}/getSatelliteProviderMapping`,
      {}
    )
  },

  /** 更新卫星-厂商映射，body 为 { [卫星名称]: 厂商 } */
  updateSatelliteProviderMapping(mapping: Record<string, string>) {
    return request.postJson<Record<string, string>>(
      `${SERVICE_PREFIX}/updateSatelliteProviderMapping`,
      mapping
    )
  },
}
