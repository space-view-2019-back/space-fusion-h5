export type queryAuthedSatelliteGroupRES = {
  [key: string]: Satellite[]
}

export interface Satellite {
  id: string
  cnName: string
  enName: string
  catalogNumber: string
  stationCatalogNumber: string
  labelName: string
  status: boolean
  launchTime: string
  expInfo: string
  delayOffsetRange: string
  constellationId: string
  alias: string
  orbitDip: string
  orbitHeight: string
  signCode: string
  instructionXorKey: string
  instructionMethodCodeMap: string
  handleDataConfig: string
  codeRateConfig: string
  periodNumOffset: number
  systemConfig: string
  error: boolean
  frameParseConfig: string
  frameType: number
  sort: number
  constellation: string
  stationCount: string
  robotCount: string
  outAssistData: boolean
  regularFrameParseConfig: RegularFrameParseConfig
  cIds: string[]
}

interface RegularFrameParseConfig {
  frameRegex: string
  checkSumDataType: string
  satelliteTimeBaseTime: string
  frameByteLen: number
  frameHeader: string
  identifier: string
  frameMatchIdentifier: string
  fixedPackageDataByteStart: number
  fixedPackageDataByteLen: number
  frameCountByteStart: number
  frameCountByteLen: number
  firstPackageHeaderPointerByteStart: number
  firstPackageHeaderPointerByteLen: number
  dataByteStart: number
  dataByteLen: number
  checksumByteStart: number
  checksumByteLen: number
}

/**
 * 获取用户参数分配信息。 | 卫星参数
 */
export interface ParamAssignInfo {
  l: string
  v: string
  k: string
  c: PackParam[]
  atv: number
  paraName?: string
  label?: string
}
export interface PackParam {
  l: string
  k: string
  v: string
  p?: string
  atv: number

  paramId?: string
  rawValue?: string
  paramValue?: string
  satelliteTime?: string
  insertTime?: string
  paraCode?: string
  paraName?: string
  packageId?: string
}

/**
 * 卫星参数级联选择对象
 */
export interface SatelliteParamCascadeSelect {
  label: string
  key: string
  value: string
  cIds: string[]
  children: { label: string; key: string; id: string }[]
}
