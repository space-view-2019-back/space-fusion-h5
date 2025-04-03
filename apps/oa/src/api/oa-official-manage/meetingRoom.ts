import axios from '@/utils/request'

import { ListPageData, MeetingRoomItem } from './types/meetingRoomType'

/**
 * 分页查询会议室信息
 */
export const listPageApi = (data: any) => {
  return axios.postJson<ListPageData>(
    '/oa-official-manage/meetingRoom/listPage',
    data
  )
}

/**
 * 添加或更新会议室
 */
export const saveMeetingRoomApi = (data: MeetingRoomItem) => {
  return axios.postJson('/oa-official-manage/meetingRoom/saveMeetingRoom', data)
}

/**
 * 保存或更新会议室预约
 */
export const saveMeetingApi = (data: any) => {
  return axios.postJson('/oa-official-manage/meeting/saveMeeting', data)
}
