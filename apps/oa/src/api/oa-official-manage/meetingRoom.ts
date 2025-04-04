import axios from '@/utils/request'

import {
  ListPageData,
  LockMeetingType,
  MeetingRoomItem,
} from './types/meetingRoomType'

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

/**
 * 一键锁会或者解锁
 */
export const lockMeetingApi = (data: LockMeetingType) => {
  return axios.postJson('/oa-official-manage/meetingRoom/lockMeeting', data)
}

/**
 * 删除会议室
 */
export const removeMeetingRoomApi = (meetingRoomId: string) => {
  return axios.postJson('/oa-official-manage/meetingRoom/remove', {
    meetingRoomId,
  })
}

/**
 * 删除会议室
 */
export const getMeetingRoomDetailApi = (meetingRoomId: string) => {
  return axios.post<any>('/oa-official-manage/meetingRoom/detail', {
    id: meetingRoomId,
  })
}
