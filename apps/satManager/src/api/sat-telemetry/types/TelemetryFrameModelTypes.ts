export type queryFrameQualityDataQuery = {
  satelliteId?: string
  planId?: string
}

export type queryFrameQualityDataRES = {
  timeList: string[]
  rightCountList: number[]
  wrongCountList: number[]
  emptyCountList: number[]
}

export interface saveOrUpdateGroupQuery {
  id: string[]
  paramId: string
  satelliteId: string
  groupInfo: GroupInfo[]
}

interface GroupInfo {
  groupName: string
}

export interface querySubscribeParamGroupRES {
  id: string
  groupName: string
  userId: string
  satelliteId: string
  createTime: string
  params: Param[]
  subscribe: boolean
}

interface Param {
  id: string
  paraCode: string
  paraName: string
  paraLen: number
  paraOffset: number
  paraMask: string
  procDesc: string
  procId: number
  updateTime: number
  minValue: number
  maxValue: number
  satelliteId: string
  isCompareWithPrevious: boolean
  pkgId: string
  categoryType: number
  type: number
  pkgCode: string
  bitStart: number
  bitEnd: number
  maskedRightShiftNum: number
  needMask: boolean
  paraUnit?: string
}

export interface AuthedParamInfoQuery {
  paramInfo: string
  satelliteId: string
}

export interface AuthedParamInfoRES {
  id: string
  paraCode: string
  paraName: string
  pkgId: string
  customized: boolean
  procId: number
  procDesc: string
  type: number
  paraInfo: string
}

export interface ParamDataQueryQuery {
  satelliteId: string
  paramIds: string[]
  paramTypes: number[]
  timeType: number
  searchTimeRange: string[]
}

export interface ParamDataQueryRES {
  [key: string]: {
    paramDataList: Array<Array<string>>
    maxValue: number
    minValue: number
    maxViewValue: number
    minViewValue: number
  }
}

interface paramDataQueryItem {
  rawValue: string
  paramValue: number
  paramValueDetail: string
  delayFlag: boolean
  satelliteTime: string
  insertTime: string
  paramId: string
  satelliteId: string
  packageId: string
  paraCode: string
}

export interface FrameQuery {
  current: number
  size: number
  satelliteIds: string[]
  timeType?: TimeTypeEnum // 时间类型
  startTime: string
  endTime: string
  telemetryTypes: Array<TelemetryTypesEnum> // 查询类型
  decryptData: boolean // 是否数据解扰
}
export enum TimeTypeEnum {
  STARTIME = 0, // 星时
  INSERTTIME = 1, // 入库时间
}
export enum TelemetryTypesEnum {
  REALTIME = 1, // 测控实时
  DELAYED, // 测控延时
  CAN_REALTIME, // CAN实时
  MIXED = 5, // 实时
  CAN_MIXED, // CAN
}

export interface FramelistPageRes {
  current: number
  size: number
  pages: number
  total: number
  records: FrameRecord[]
}

export interface FrameRecord {
  satelliteId: string
  satelliteTime: string
  insertTime: string
  telemetryType: TelemetryTypesEnum
  frameData: string
  packageVoList: PackageVo[]
  [key: string]: any
}

export interface PackageVo {
  pkgCode: string
  pkgName: string
  pkgData: string
  type: number
}
export interface queryTelemetryFrameQualityData {
  timeList: string[]
  rightList: number[]
  wrongCountList?: number[]
  emptyList: number[]
  tags?: {
    idx: number
    types: (1 | 2 | 3 | 4 | 5 | 6 | 7)[]
  }[]
}

export interface UnpackPackageRes {
  paraCode: string
  paraName: string
  rawValue: string
  paramValue: string
  idxList: number[]
}

export interface PackageQuery {
  current: number
  size: number
  satelliteId: string
  packageIds: string[]
  timeType?: TimeTypeEnum // 时间类型
  startTime: string
  endTime: string
  telemetryTypes: Array<TelemetryTypesEnum> // 查询类型
}

export interface PackageRecord {
  satelliteId: string
  satelliteTime: string
  insertTime: string
  packageVo: PackageVo
}

export interface PackageQueryRes {
  current: number
  size: number
  pages: number
  total: number
  records: PackageRecord[]
}

export interface ParamDataJoiInstructionRES {
  records: ParamDataJoiInstructionInfo[]
  total: number
  size: number
  current: number
  pages: number
}

export interface ParamDataJoiInstructionInfo {
  insInfo?: string
  satelliteId?: string
  telemetryCode?: string
  satelliteTime: string
  sendLogList: SendLogList[]
  paraDataGroup: ParaDataGroup
  beforeDataList: any[]
  afterDataList: any[]
}

interface ParaDataGroup {
  [key: string]: ParaDataGroupItem
}

interface ParaDataGroupItem {
  rawValue: string
  paramValue: number
  paramValueDetail: string
  delayFlag: boolean
  satelliteTime: string
  insertTime: string
  paramId: string
  satelliteId: string
  packageId: string
  paraName: string
  paraCode: string
}

interface SendLogList {
  newValue: number
  newDesc: string
  satelliteTime: string
  insertTime: string
  instructionId: string
}

export interface paramDataJoinParamRES {
  satelliteId: string
  satelliteTime: string
  insertTime: string
  paraDataGroup: {
    [index: string]: JoinParaDataGroupItem
  }
  beforeDataList: any[]
  afterDataList: any[]
}

export interface JoinParaDataGroupItem {
  rawValue: string
  paramValue: number
  paramValueDetail: string
  delayFlag: boolean
  satelliteTime: string
  insertTime: string
  paramId: string
  satelliteId: string
  packageId: string
  paraName: string
  paraCode: string
}
