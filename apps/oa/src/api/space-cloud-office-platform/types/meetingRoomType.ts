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
  /** 是否存在区间锁定时段 */
  periodLockSign?: boolean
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
  /** 是否存在区间锁定时段 */
  periodLockSign?: boolean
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

/** 查询锁定时间段列表 */
export interface LockPeriodsQueryData {
  /** 会议室ID列表（可选，不传则查所有会议室） */
  meetingRoomIdList?: (number | string)[]
  startTime: string
  endTime: string
}

/** 锁定时间段请求 */
export interface LockPeriodData {
  /** 会议室ID列表（可选，不传则锁定当前用户作为审批人的所有会议室） */
  meetingRoomIdList?: (number | string)[]
  lockStartTime: string
  lockEndTime: string
  lockReason?: string
  title?: string
  content?: string
}

/** 会议室锁定时间段 */
export interface MeetingRoomLockPeriodVo {
  id: number | string
  meetingRoomId: number | string
  meetingRoomName?: string
  lockStartTime: string
  lockEndTime: string
  lockReason?: string
  createUserId?: number | string
  createUserName?: string
  createTime?: string
}
