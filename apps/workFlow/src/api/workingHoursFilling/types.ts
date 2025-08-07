/**
 * 基础返回信息
 */
export interface BasicModel<T> {
  success: boolean
  info: T
  msg?: string
  code?: string
}

/**
 * 登录用户信息
 */
export interface UserInfo {
  createTime: string
  id: string
  mobile: string
  nickname: string
  onLine: boolean
  password: string
  role: string
  status: number
  techGroup: string
  username: string
}

export interface ShowConfig {
  hide: boolean
  idList: any[]
}

export interface WorkTypeSave {
  id: number
  name: string
  parentId: number
}

export interface WorkTypeSwap {
  swapId: number | string
  topId: number | string
}

export interface WorkTimeUpdateRecord {
  recordType: 1 | 2
  signKey: string
  typeId: number | string
  workDate: string
  workTime: number
}

interface IChildren {
  id: string
  parentId: string
  name: string
  createUser: string
  createTime: string
  sort: number
  level: number
  show: any
  path: string
  children: IChildren[]
}

export interface WorkTypeList {
  id: string
  parentId: string
  name: string
  createUser: string
  createTime: string
  sort: number
  level: number
  show: any
  path: string
  children: IChildren[]
  removeLoading?: boolean
}

export interface WorkTimeRecordDetail {
  groupName: string
  model: boolean
  workTime?: string | number
  detailList: DetailList2[]
}

interface DetailList2 {
  groupName?: string
  model?: boolean
  mainName: string
  subName?: null | string | string
  workTime?: string | number
  reqId?: string
  styleId: string
  delete: boolean
  signKey?: string
  recordType: number
  detailList: DetailList[]
}

interface DetailList {
  mainName: string
  subName: string
  workTime: number
  reqId: string
  styleId: string
  delete: boolean
  signKey: string
  recordType: number
  detailList?: any
}

export interface WorkTimeAddStyleRecord {
  description?: string
  styleId?: number
  typeId?: number | string
  workDate?: string
}

export interface WorkTypeModelList {
  label: string
  value: string
  children: Child[]
}

interface Child {
  label: string
  value: string
  children: any[]
}

export interface ProcessSelectList {
  label: string
  value: string
  children?: any
}

export interface WorkTimeRecordTotal {
  workTimeTotal: number
  inputType?: number
  workDate: string
  dayCode: number
  workTimeAvg: number
  dayDetailList: DetailList[]
}

interface DetailList {
  name: string
  workTime: number
}

export interface WbsReportTotal {
  endTime: string
  startDate: string
  styleId: string | null
}

export interface WbsReportTotalRES {
  seqNo: string
  taskName: string
  techGroupList: string[]
  workTimeTotal: string
  detailDataList: string[]
  children: Child[]
  userTimeMap: UserTimeMap
  techGroupSet: string[]
  workTimeTempTotal: number
}

interface UserTimeMap {
  [key: string]: number
}

interface Child {
  seqNo: string
  taskName: string
  techGroupList: any[]
  workTimeTotal: string
  detailDataList: string[]
  children: any[]
  userTimeMap: UserTimeMap
  techGroupSet: any[]
  workTimeTempTotal: number
}

export interface WorkTimeReportTotalRES {
  seqNo: string
  mainDept: string
  subDept: string
  techGroup: string
  userName: string
  workTimeTotal: string
  detailDataList: string[]
  styleTimeMap: StyleTimeMap
  workTimeTempTotal: number
}

interface StyleTimeMap {
  [key: string]: number
}

// DEPT(1, "部门"),
// GROUP(2, "科室"),
type DeptType = '1' | '2'

export interface DeptSave {
  deptName: string

  deptType: DeptType
  id?: number | string
  parentId?: number | string
}

export interface DeptListRES {
  id: string
  deptName: string
  parentId: string
  deptType: DeptType
  children: DeptListRESChild[]
}

interface DeptListRESChild {
  id: string
  deptName: string
  parentId: string
  deptType: DeptType
  children?: any
}

export interface DeptSelectListRES {
  label: string
  value: string
  children: deptListRESChild[]
}

interface deptListRESChild {
  label: string
  value: string
  children: deptListRESChild[]
}

export interface GetDingWorkTime {
  date: string
  userId: string
}

export interface GetDingWorkTimeRES {
  success: boolean
  code: null
  msg: null
  info: number
}

export interface WbsProgressReportData {
  endTime: string
  startDate: string
  styleId: string
}

export interface WbsProgressReportRES {
  children: WbsProgressReportRESChild[]
  detailDataList: any[]
  endTime: string
  firstEndTime: string
  firstStartTime: string
  lastEndTime: string
  lastStartTime: string
  seqNo: string
  startTime: string
  taskName: string
  techGroupList: any[]
  workTime: number
  workTimeOffset: number
}

interface WbsProgressReportRESChild {
  children: WbsProgressReportRESChild[]
  detailDataList: any[]
  endTime: string
  firstEndTime: string
  firstStartTime: string
  lastEndTime: string
  lastStartTime: string
  seqNo: string
  startTime: string
  taskName: string
  techGroupList: any[]
  workTime: number
  workTimeOffset: number
}

export interface UserWorkTimeReportRES {
  username: string
  reportVos: ReportVo[]
}

interface ReportVo {
  seqNo: string
  workTime: string
  factWorkTimeTotal: string
  workTimeTotal: string
  detailDataList: string[]
}
