import axios from '@oa/utils/request'

export interface MeetingDeviceConfig {
  id: string
  name: string
  createUserId: number
  createTime: string
  updateUserId: number
  updateTime: string
}

/**
 * 分页查询会议室信息
 */
export const listMeetingDeviceConfigApi = () => {
  return axios.get<MeetingDeviceConfig[]>(
    '/space-cloud-office-platform/meetingCommon/listMeetingDeviceConfig',
    {}
  )
}
