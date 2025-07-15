export interface BaseData<T> {
  info: T
  success: boolean
}

/**
 * 保存基本信息
 */
export type ApplyInfoList = {
  applyStatus: string | number
  operateType: string | number
  userId: string | number
}
export interface SaveBasicInfoData {
  applyInfoList: ApplyInfoList[]
  area: string | number
  code: string
  description: any
  name: string
}

/**
 * 保存合同信息
 */
export interface SaveContractInfoData {
  name: string
  planCompleteTime: string
  checkNode: string
  completeType: string
  description: string
  modelId: string
  id: string
}

/**
 * 查询合同信息列表
 */
export interface GetContractListResult {
  checkNode: boolean
  completeType: string
  createTime: string
  createUserId: number
  description: string
  id: number
  modelVersionId: number
  name: string
  planCompleteTime: string
  status: string
  updateTime: string
  updateUserId: number
}

/**
 * 保存基本信息
 */
export interface GetModelListData {
  area: string | number
  code: string
  launchResult: boolean | null
  name: string
  status: string
}

export interface SaveBasicInfoResult {
  info: {}
}

/**
 * 获取指定类型的下拉列表
 */
export interface getSelectOptionsData {
  typeList: number[]
}

export interface getSelectOptionsResult {
  success: boolean
  info: {
    [key: string]: { label: string; value: string; children: [] }[]
  }
}

/**
 * 保存型号详情
 */
export interface SaveApplyDetailData {
  applyInfoList: ApplyInfoList
  applyStatus: string
  area: string
  code: string
  description: string
  devStage: string
  flagStatus: string
  group: string
  id: number
  launchAddr: string
  launchCarry: boolean
  launchInFactoryTime: string
  launchMix: boolean
  launchOutFactoryTime: string
  launchPlanTime: string
  launchResult: boolean
  launchRocket: string
  launchSatellite: string
  name: string
  projectUser: string
  runTime: string
  satelliteCount: number
  spaceWeight: string
  status: string
  techUserId: string
  type: string
  useAccount: string
}

/**
 * 查询合同信息
 */

export interface getQueryContractListData {
  endTime: string
  modelId: number
  startTime: string
}

/**
 * 更新所有计划描述
 */

export interface updatePlanDescData {
  dataId: string
  applyType: string
  description: string
}
