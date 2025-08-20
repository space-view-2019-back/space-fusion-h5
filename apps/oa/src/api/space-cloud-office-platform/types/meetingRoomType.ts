export interface ListPageData {
  current: number
  pages: number
  size: number
  total: number
  records: MeetingRoomItem[]
}

export interface MeetingRoomItem {
  id?: string
  name: string
  pic: string
  chairNum: number
  internalIpAddress: string
  responsibleUserIds: string
  applyUserIds: string
  applyCopyUserIds: string
  meetingVoList: MeetingVo[]
  needApply: boolean
  location: string
  remark: string
  meetingRoomDeviceIds: string
  serviceStaffUserIds: string
  lockSign: boolean
  // 临时
  timeRange?: string[]
  [key: string]: any
}

export interface MeetingRoomItemTransform {
  id?: string
  name: string
  pic: string
  chairNum: number
  internalIpAddress: string
  responsibleUserIds: string[]
  applyUserIds: string[]
  applyCopyUserIds: string[]
  meetingVoList: MeetingVo[]
  needApply: boolean
  location: string
  remark: string
  meetingRoomDeviceIds: string[]
  serviceStaffUserIds: string[]
  startTime: string
  endTime: string
  lockSign: boolean
  // 临时
  timeRange?: string[]
  [key: string]: any
}

export interface MeetingVo {
  endTime: string
  id: string
  meetingRoomId: string
  promoterUserId: string
  startTime: string
}

export enum MeetingRoomStatusEnum {
  DISABLE = 0,
  ENABLE = 1,
}

export enum DoubleStreamTypeEnum {
  NO_DOUBLE_STREAM = 0,
  RECEIVE_DOUBLE_STREAM = 1,
  SEND_DOUBLE_STREAM = 2,
}

export enum UnionDebugTypeEnum {
  NO_RECORD = 0,
  ACADEMY_INFO_CENTER_DOCKING_DEBUGGING = 1,
  SHENZHEN_ACADEMY_DOCKING_DEBUGGING = 2,
}

export enum WarnWaysEnum {
  BEFORE_FIFTEEN_MIN = 1,
  BEFORE_THIRTY_MIN = 2,
  BEFORE_ONE_HOUR = 3,
  BEFORE_TWO_HOUR = 4,
  BEFORE_ONE_DAY = 5,
  BEFORE_TWO_DAY = 6,
}

export interface LockMeetingType {
  lockType: LockTypeEnum
  meetingRoomIdList: string[]
  lockSign: boolean
  title?: string
  content?: string
}

export enum LockTypeEnum {
  LOCK_APPOINT_ROOM = 0,
  LOCK_UNDER_NAME = 1,
}
