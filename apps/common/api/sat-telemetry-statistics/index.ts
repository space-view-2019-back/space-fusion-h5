import axios from '../../utils/request'

const baseUrl = 'sat-telemetry-statistics'

/**
 * 历史数据导出任务发起下载任务接口
 */

export const ParamDataQueryConditionDTOParamTypesEnum = {
  REALTIME: '1',
  DELAYED: '2',
  CAN_REALTIME: '3',
  CAN_DELAYED: '4',
  MIXED: '5',
  CAN_MIXED: '6',
  DATA_TRANSMISSION: '7',
  BDS_REALTIME: '8',
} as const

export type ParamDataQueryConditionDTOParamTypesEnum =
  (typeof ParamDataQueryConditionDTOParamTypesEnum)[keyof typeof ParamDataQueryConditionDTOParamTypesEnum]

export const ParamDataQueryConditionDTOTimeTypeEnum = {
  SATELLITE_TIME: '0',
  INSERT_TIME: '1',
} as const

export type ParamDataQueryConditionDTOTimeTypeEnum =
  (typeof ParamDataQueryConditionDTOTimeTypeEnum)[keyof typeof ParamDataQueryConditionDTOTimeTypeEnum]

export interface ParamDataQueryConditionDTO {
  satelliteId: string
  paramIds?: Array<string>
  paramTypes?: Array<ParamDataQueryConditionDTOParamTypesEnum>
  timeType?: ParamDataQueryConditionDTOTimeTypeEnum
  searchTimeRange?: Array<string>
  showInstructionInfo?: boolean
  showRawValue?: boolean
  showParamValue?: boolean
  showParamValueDetail?: boolean
  showInsertTime?: boolean
  showSatelliteTime?: boolean
  accurateSatelliteTime?: boolean
  showErrorSatelliteTimeData?: boolean
  calcScore?: boolean
  algorithmParamIds?: Array<string>
}

/**
 * 发起下载任务
 */
export const getDownloadTaskListApi = (data: ParamDataQueryConditionDTO) => {
  return axios.postJson<ParamDataQueryConditionDTO>(
    `${baseUrl}/paramData/batchDownload`,
    data
  )
}
