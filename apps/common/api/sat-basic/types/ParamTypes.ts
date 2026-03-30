export interface ParamTotal {
  normalCount: number
  warningCount: number
  exceptionCount: number
  errorCount: number
}

export interface ParamIdMap {
  [key: string]: string
}

export interface ParamList {
  pc: string
  pn: string
  paramIdMap: ParamIdMap
}

export interface ParamGroupRes {
  pkgCode: string
  sysCode: string
  pkgId: ParamIdMap
  paramList: ParamList[]
  customParamMap?: Record<string, string[]>
}

export interface ParamList {
  pc: string
  pn: string
  paramIdMap: ParamIdMap
}

export interface ParamDataList {
  paramId: string
  rawValue: string
  paramValue: string
  error: boolean
}

export interface onWSAitMessageOBJ {
  packageId: string
  satelliteTime: string
  insertTime: string
  paramDataList: ParamDataList[]
}

export interface CustomParamDataList {
  paramId: string
  rawValue: string
  paramValue: string
  satelliteTime: string
  insertTime: string
  paraCode: string
  paraName: string
  packageId: string
}
