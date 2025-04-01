export interface ListPageData {
  current: number
  pages: number
  size: number
  total: number
  records: MeetingRoomItem[]
}

export interface MeetingRoomItem {
  id: string
  name: string
  pic: string
  chairNum: number
  internalIpAddress: string
  responsibleUserNames: string
  applyUserNames: string
  applyCopyUserNames: string
  status: number
  needApply: boolean
  location: string
  remark: string
  meetingRoomDeviceNames: string[]
}
