import { ParamAssignInfo } from '@common/api/sat-basic/constellation'

import axios from '@/utils/request'

import {
  AuthedParamInfoQuery,
  AuthedParamInfoRES,
  FramelistPageRes,
  FrameQuery,
  PackageQuery,
  PackageQueryRes,
  ParamDataJoiInstructionRES,
  paramDataJoinParamRES,
  ParamDataQueryQuery,
  ParamDataQueryRES,
  queryFrameQualityDataQuery,
  queryFrameQualityDataRES,
  querySubscribeParamGroupRES,
  queryTelemetryFrameQualityData,
  UnpackPackageRes,
} from './types/TelemetryFrameModelTypes'

export const queryFrameQualityData = (data: queryFrameQualityDataQuery) => {
  return axios.post<queryFrameQualityDataRES>(
    `/sat-telemetry-consumer/telemetryFrame/queryFrameQualityData`,
    data
  )
}

/**
 * 获取可订阅分组
 */
export const querySubscribeGroup = (data: {
  satelliteId: string
  authType: string
}) => {
  return axios.postJson<querySubscribeParamGroupRES[]>(
    `/sat-basic/authRange/queryEditList`,
    data
  )
}

/**
 * 获取已订阅分组
 */
export const querySubscribeParamGroup = () => {
  return axios.post<{ [key: string]: querySubscribeParamGroupRES[] }>(
    `/sat-basic/subscribe/querySubscribeParamGroup`,
    {}
  )
}

/**
 * 跨包查询
 * @param ("paramInfo") String
 * @param ("satelliteId") String
 */
export const queryAuthedParamInfo = (data: AuthedParamInfoQuery) => {
  return axios.post<AuthedParamInfoRES[]>(
    `/sat-basic/user/queryAuthedParamInfo`,
    data
  )
}

/**
 * 遥测参数查询
 * @param satelliteId  卫星id
 * @param paramIds  参数id数组
 * @param paramTypes  1-实时数据 2-延时数据 3-CAN实时数据 4-CAN延时数据
 * @param timeType  查询时间类型 1-星上时间 2-插入时间
 * @param searchTimeRange  查询时间范围
 */
export const paramDataQuery = (data: ParamDataQueryQuery) => {
  return axios.postJson<ParamDataQueryRES[]>(
    `/sat-telemetry/paramData/query`,
    data
  )
}

/**
 * 保存授权信息
 */
interface SaveAuthedParamInfo {
  satelliteId: number | string
  id?: number | string | null
  authName: string
  authType: string | number
  authRange: string | number
  refId: string | number
}
export const saveAuthRange = (data: SaveAuthedParamInfo) => {
  return axios.postJson<queryFrameQualityDataRES>(
    `/sat-basic/authRange/save`,
    data
  )
}

/**
 * 获取当前卫星的报警参数
 */
export interface ErrorParamA {
  paramId: string
  rawValue: string
  paramValue: string
  satelliteTime: string
  insertTime: string
  paraCode: string
  paraName: string
  packageId: string
  l: string
  v: string
  k: string
  atv: number
}
export const getErrorParamApi = (satelliteId: string) => {
  return axios.postJson<ErrorParamA[]>(`/sat-basic/param/getErrorParam`, {
    satelliteId,
  })
}

/**
 * 获取用户收藏的参数
 */
export const getAuthRangeParamApi = (satelliteId: string) => {
  return axios.postJson<ParamAssignInfo[]>(
    `/sat-basic/param/getAuthRangeParam`,
    {
      satelliteId,
    }
  )
}

/**
 * 查询遥测帧质量数据。
 */
export const queryTelemetryFrameQualityDataApi = (data: {
  satelliteId: string
  telemetryPlanId: string
  confirmKey?: string
}) => {
  return axios.postJson<queryTelemetryFrameQualityData>(
    `/sat-telemetry/telemetryFrame/queryFrameQualityData`,
    data
  )
}

/**
 * 移除授权的某个参数
 */
interface AuthRangeMoveRef {
  satelliteId: string | number
  id: string | number
  refId: string | number
}
export const authRangeMoveRefApi = (data: {
  satelliteId: string | number
  id: string | number
  refId: string | number
}) => {
  return axios.postJson<ParamAssignInfo[]>(`/sat-basic/authRange/moveRef`, data)
}

/**
 * 移除授权（删除自定义参数包）
 */
export const authRangeMoveAuthApi = (data: {
  satelliteId: string | number
  id: string | number
}) => {
  return axios.postJson<void>(`/sat-basic/authRange/moveAuth`, data)
}

/**
 * 历史遥测（Echarts）
 * @param satelliteId  卫星id
 * @param paramIds  参数id数组
 * @param paramTypes   1-全部类型 2-实时遥测参数 3-延时遥测参数
 * @param timeType  查询时间类型 1-星上时间 2-插入时间
 * @param searchTimeRange  查询时间范围
 * @param showErrorSatelliteTimeData  显示错误星时数据
 * @param showInstructionInfo  是否关联指令查询（queryForTable接口用）
 * @param showRawValue  是否显示源码值（exportToExcel接口用）
 * @param showParamValue  是否显示工程值（不带单位）（exportToExcel接口用）
 * @param showParamValueDetail  是否显示工程值（带单位）（exportToExcel接口用）
 * @param showInsertTime  是否显示插入时间（exportToExcel接口用）
 * @param showSatelliteTime  是否显示星上时间（exportToExcel接口用）
 * @param accurateSatelliteTime  是否显示精确的星上时间（星时根据毫秒值聚合）
 * @param showErrorSatelliteTimeData  是否显示星时错误数据
 */
export const queryHistoryTelemetryApi = (data: {
  satelliteId: string
  paramIds: string[]
  paramTypes: number[]
  algorithmParamIds: string[]
  timeType: number
  searchTimeRange: string[]
}) => {
  return axios.postJson<ParamDataQueryRES>(
    `/sat-telemetry-statistics/paramData/queryForEcharts`,
    data
  )
}

/**
 * 算法计算曲线图数据
 *
 * */
export const queryAlgorithmForEchartsApi = (data: {
  satelliteId: string
  paramIds: string[]
  paramTypes: number[]
  timeType: number
  searchTimeRange: string[]
}) => {
  return axios.postJson<ParamDataQueryRES>(
    `/sat-telemetry-statistics/algorithm/queryAlgorithmForEcharts`,
    data
  )
}

/**
 * 参数检索。
 */
export interface QueryParamInfo {
  packageInfo: string
  packageId: string
  paramInfo: string
  paramId: string
}
export const queryParamInfoApi = (data: {
  satelliteId: number | string
  paramInfo: string
}) => {
  return axios.postJson<QueryParamInfo[]>(`/sat-basic/param/searchParam`, data)
}

/**
 * 根据卫星ID获取配置的遥测参数集合
 */
export const watchRuleSatelliteParamApi = (satelliteId: string) => {
  return axios.postJson<{ [key: string]: string[] }>(
    `/sat-basic/watchRule/querySatelliteParam`,
    {
      satelliteId,
    }
  )
}

export const queryFrameQualityData2 = (
  satelliteId: string,
  telemetryPlanId: string,
  confirmKey?: string
) => {
  return axios.postJson<queryFrameQualityDataRES>(
    `/sat-telemetry/telemetryFrame/queryFrameQualityData`,
    {
      satelliteId,
      telemetryPlanId,
      confirmKey,
    }
  )
}

/**
 * 查询遥测帧数据
 */
export const framelistPage = (data: FrameQuery) => {
  return axios.postJson<FramelistPageRes>(
    `/sat-telemetry/telemetryFrame/listPage`,
    data
  )
}

/**
 * 历史遥测【表格】
 *
 * @param satelliteId  卫星id 必需
 * @param paramIds  array[integer]参数ID数组 可选
 * @param paramTypes  参数类型 1-全部类型 2-实时遥测参数 3-延时遥测参数 可选
 * @param timeType  查询时间类型 1-星上时间 2-插入时间 可选
 * @param searchTimeRange  array[string]查询时间范围 可选
 * @param showInstructionInfo  是否关联指令查询（queryForTable接口用） 可选
 * @param showRawValue  是否显示源码值（exportToExcel接口用） 可选
 * @param showParamValueDetail  是否显示工程值（不带单位）（exportToExcel接口用） 可选
 * @param showInsertTime  是否显示工程值（带单位）（exportToExcel接口用） 可选
 * @param showSatelliteTime  是否显示插入时间（exportToExcel接口用）可选
 * @param accurateSatelliteTime  是否显示精确的星上时间（星时根据毫秒值聚合）可选
 * @param showErrorSatelliteTimeData  是否显示星时错误数据 可选
 *
 */
export interface QueryHistoryTelemetryTable {
  satelliteId: number | string
  paramIds?: number[] | string[]
  paramTypes?: string[]
  timeType?: string //  * 星上时间 0  入库时间 1
  searchTimeRange?: string[]
  showInstructionInfo?: boolean
  showRawValue?: boolean
  showParamValue?: boolean
  showParamValueDetail?: boolean
  showInsertTime?: boolean
  showSatelliteTime?: boolean
  accurateSatelliteTime?: boolean
  showErrorSatelliteTimeData?: boolean
  params?: any[]
}

export const queryHistoryTelemetryTableApi = (
  data: QueryHistoryTelemetryTable
) => {
  return axios.postJson<ParamDataQueryRES[]>(
    `/sat-telemetry-statistics/paramData/queryForTable`,
    data
  )
}
/**
 * 遥测包解析
 * @param satelliteId 卫星id
 * @param pkgCode 包ID
 * @param data 包数据
 */
export const unpackPackage = (
  satelliteId: string,
  pkgCode: string,
  data: string
) => {
  return axios.postJson<UnpackPackageRes[]>(
    `/sat-telemetry/paramData/unpackPackage`,
    {
      satelliteId,
      pkgCode,
      data,
    }
  )
}

/**
 * 查询遥测帧数据包
 */
export const packageListPage = (data: PackageQuery) => {
  return axios.postJson<PackageQueryRes>(
    `/sat-telemetry/packageData/listPage`,
    data
  )
}

/**
 * 指令关联参数查询。
 * @param size  每页条数
 * @param current  当前页
 * @param timeType  查询时间类型 1-星上时间 2-插入时间
 * @param startTime  开始时间
 * @param endTime  结束时间
 * @param satelliteId  卫星id               必需
 * @param instructionIds  指令ID数组        必需
 * @param paramIds  参数ID数组              必需
 * @param systemInstruction  系统指令
 *
 */
interface ParamDataJoiInstruction {
  size?: string
  current?: string
  timeType?: string
  startTime: string
  endTime: string
  satelliteId: string
  instructionIds: string[]
  paramIds: string[]
  joinTime?: string
  systemInstruction?: string
}
export const paramDataJoiInstructionApi = (data: ParamDataJoiInstruction) => {
  return axios.postJson<ParamDataJoiInstructionRES>(
    `/sat-telemetry/paramData/joiInstruction`,
    data
  )
}

/**
 * 指令关联参数查询。
 * @param timeType  查询时间类型 0-星上时间 1-插入时间
 * @param startTime  开始时间
 * @param endTime  结束时间
 * @param satelliteId  卫星id               必需
 * @param mainParamId  [主]参数ID           必需
 * @param subParamList  [从]参数ID集合      必需
 * @param joinTime  关联时间                关联时间(S)
 * @param telemetryType  遥测类型
   telemetryType
      REALTIME((byte) 1, "测控实时"),
      DELAYED((byte) 2, "测控延时"),
      CAN_REALTIME((byte) 3, "CAN实时"),
 */
interface ParamDataJoiInstruction {
  size?: string
  current?: string
  timeType?: string
  startTime: string
  endTime: string
  satelliteId: string
  instructionIds: string[]
  paramIds: string[]
  joinTime?: string
  systemInstruction?: string
}
export const paramDataJoinParamApi = (data: ParamDataJoiInstruction) => {
  return axios.postJson<paramDataJoinParamRES[]>(
    `/sat-telemetry/paramData/joinParam`,
    data
  )
}

interface AlnesPushChannelParams {
  satelliteIds: string[] | number[]
  pushChannel?: string
}

/**
 *  卫星ID
 *  private List<Long> satelliteIds;
 *  微厘数推送渠道 (01:S频道, 06:X频道，如果为空，推送全部)
 *  private String pushChannel;
 */
export const updateAlnesPushChannel = (data: AlnesPushChannelParams) => {
  return axios.postJson<paramDataJoinParamRES[]>(
    `/sat-telemetry-processing/telemetryFrame/updateAlnesPushChannel`,
    data
  )
}

// 获取当前推送渠道
export const getCurrentPushChannel = (data: AlnesPushChannelParams) => {
  return axios.postJson<{
    pushChannel: string
    update: boolean
  }>(`/sat-telemetry-processing/telemetryFrame/getAlnesPushChannel`, data)
}
