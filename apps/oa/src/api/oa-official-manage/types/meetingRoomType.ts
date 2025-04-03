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
  status: MeetingRoomStatusEnum
  needApply: boolean
  location: string
  remark: string
  meetingRoomDeviceIds: string
  serviceStaffUserIds: string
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
  status: MeetingRoomStatusEnum
  needApply: boolean
  location: string
  remark: string
  meetingRoomDeviceIds: string[]
  serviceStaffUserIds: string[]
  startTime: string
  endTime: string
}

export enum MeetingRoomStatusEnum {
  DISABLE = 0,
  ENABLE = 1,
}
