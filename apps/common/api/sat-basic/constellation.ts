import axios from '../../utils/request'

/**
 * 获取星座列表
 */
export interface ConstellationList {
  id: string
  constellationName: string
}
export const getConstellationListApi = () => {
  return axios.get<ConstellationList[]>(`/sat-basic/constellation/list`, {})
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
  optionsStr?: string

  paramId?: string
  rawValue?: string
  paramValue?: string
  satelliteTime?: string
  insertTime?: string
  paraCode?: string
  paraName?: string
  packageId?: string
}

export enum QuerySourceEnum {
  DEFAULT = 0,
  HISTORY_TELEMETRY = 1,
}
export const getParamAssignInfoApi = (
  satelliteId: number | string,
  onlyPackage: boolean = false,
  showDesc: boolean = false,
  querySource: QuerySourceEnum = QuerySourceEnum.DEFAULT
) => {
  const query: any = {
    satelliteId,
    onlyPackage,
    showDesc,
  }
  if (querySource) {
    query.querySource = querySource
  }

  return axios.postJson<ParamAssignInfo[]>(
    `/sat-basic/param/getParamAssignInfo`,
    query
  )
}

/**
 * 获取卫星最近的圈次信息
 */
export interface LastTelemetryPlan {
  scheduledStartTime: string // 计划开始时间
  scheduledEndTime: string // 计划结束时间
  actualStartTime: string // 实际开始时间
  actualEndTime: string // 实际结束时间
  code: string
  id: string
  telemetryStation: string
  instructionStation: string
  satelliteId: string
}
export const getLastTelemetryPlanApi = (satelliteId: number | string) => {
  return axios.postJson<LastTelemetryPlan>(
    `/sat-basic/telemetryPlan/getLastTelemetryPlan`,
    {
      satelliteId,
    }
  )
}
