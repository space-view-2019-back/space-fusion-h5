import axios from '@oa/utils/request'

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
    '/space-cloud-office-platform/meetingRoom/listPage',
    data
  )
}

/**
 * 添加或更新会议室
 */
export const saveMeetingRoomApi = (data: MeetingRoomItem) => {
  return axios.postJson(
    '/space-cloud-office-platform/meetingRoom/saveMeetingRoom',
    data
  )
}

/**
 * 保存或更新会议室预约
 */
export const saveMeetingApi = (data: any) => {
  return axios.postJson(
    '/space-cloud-office-platform/meeting/saveMeeting',
    data
  )
}

/**
 * 一键锁会或者解锁
 */
export const lockMeetingApi = (data: LockMeetingType) => {
  return axios.postJson(
    '/space-cloud-office-platform/meetingRoom/lockMeeting',
    data
  )
}

/**
 * 删除会议室
 */
export const removeMeetingRoomApi = (meetingRoomId: string) => {
  return axios.post('/space-cloud-office-platform/meetingRoom/remove', {
    meetingRoomId,
  })
}

/**
 * 删除会议室
 */
export const getMeetingRoomDetailApi = (meetingRoomId: string) => {
  return axios.post<any>('/space-cloud-office-platform/meetingRoom/detail', {
    id: meetingRoomId,
  })
}

/**
 * 群组查看类型枚举
 */
export enum ViewTypeEnum {
  PRIVATE = 1,
  PUBLIC = 2,
}

/**
 * 新增会议用户群组
 */
export interface SaveMeetingUserGroupType {
  id?: number | string
  groupName: string
  viewType: ViewTypeEnum
  groupUserIdList: string[]
}
export const saveMeetingUserGroupApi = (data: SaveMeetingUserGroupType) => {
  return axios.postJson<any>(
    '/space-cloud-office-platform/meetingUserGroup/add',
    data
  )
}

/**
 * 分页查询会议用户群组列表
 */
export interface ListPageMeetingUserGroupType {
  id: string
  createAt: string
  createBy: string
  groupName: string
  groupUserIds: string
  userId: string
  viewType: ViewTypeEnum
  groupUserIdList: string[]
}
export const listPageMeetingUserGroupApi = (data: any) => {
  return axios.postJson<{
    records: ListPageMeetingUserGroupType[]
    total: number
    size: number
    current: number
    pages: number
  }>('/space-cloud-office-platform/meetingUserGroup/listPageData', data)
}

/**
 * 编辑会议用户群组
 */
export const editMeetingUserGroupApi = (data: {
  id: string
  groupUserIdList: string[]
  groupName: string
  viewType: ViewTypeEnum
}) => {
  return axios.postJson<any>(
    '/space-cloud-office-platform/meetingUserGroup/edit',
    data
  )
}

/**
 * 批量删除会议用户群组
 */
export const deleteMeetingUserGroupApi = (ids: string[]) => {
  return axios.postJson(
    '/space-cloud-office-platform/meetingUserGroup/delete',
    ids
  )
}
