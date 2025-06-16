import axios from '@/utils/request'

import { MeetingVo } from '../types/meetingRoomType'
import type {
  excelExportData,
  GetMeetingListData,
  GetMeetingListRES,
  JoinUserConflictRES,
  SaveMeetingData,
} from './types'

/**
 * 获取会议列表
 */
export const getMeetingListApi = (data: GetMeetingListData) => {
  return axios.postJson<GetMeetingListRES>(
    '/oa-official-manage/meeting/listPage',
    data
  )
}

/**
 * 取消会议
 */
export const cancelMeetingApi = (id: number | string) => {
  return axios.post(`/oa-official-manage/meeting/cancelMeeting`, {
    id,
  })
}

/**
 * 获取会议详情
 */
export const getMeetingDetailApi = (id: number | string) => {
  return axios.post<{ bmeeting: any; bmeetingRoom: any }>(
    `/oa-official-manage/meeting/detail`,
    {
      id,
    }
  )
}

/**
 * 一键锁会
 */
export const lockMeetingApi = () => {
  return axios.post(`/oa-official-manage/meeting/lockMeeting`, {})
}

/**
 * 解锁会议
 */
export const unlockMeetingApi = () => {
  return axios.post(`/oa-official-manage/meeting/unlockMeeting`, {})
}

/**
 * 是否锁定
 */
export const getLockMeetingApi = () => {
  return axios.get(`/oa-official-manage/meeting/getLockMeeting`, {})
}

/**
 * 保存或更新会议，并发起流程
 */
export const saveMeetingApi = (data: SaveMeetingData) => {
  return axios.postJson(`/oa-official-manage/meeting/saveMeeting`, data)
}

/**
 * 获取系统时间
 */
export const getSystemTimeApi = () => {
  return axios.get<string>(`/oa-official-manage/meeting/getSystemTime`, {})
}

/**
 * 删除流程
 */
export const removeProcessApi = (dataId: string | number) => {
  return axios.post(`/oa-official-manage/process/remove?dataId=${dataId}`, {})
}

/**
 * 获取预约日期会议
 */
export const listAppointDateMeetingApi = (
  appointDate: string,
  meetingRoomId: string
) => {
  return axios.postJson<MeetingVo[]>(
    `/oa-official-manage/meeting/listAppointDateMeeting`,
    {
      appointDate,
      meetingRoomId,
    }
  )
}

/**
 * 导出会议
 */
export const excelExportApi = (data: excelExportData) => {
  return axios.postJson(`/oa-official-manage/meeting/excelExport`, data, {
    responseType: 'blob',
    responseRaw: true, // 标记为返回原始响应
  })
}

/**
 * 查询会议室占用情况
 * @param meetingRoomId 会议室ID
 * @param startTime 开始时间
 * @param endTime 结束时间
 * @param meetingId 会议ID, 编辑的时候传，用于排除自己
 * @returns 会议室占用情况
 */
export const queryMeetingRoomUseApi = (
  meetingRoomId: string,
  startTime: string,
  endTime: string,
  meetingId?: string
) => {
  return axios.postJson(`/oa-official-manage/meeting/queryMeetingRoomUse`, {
    meetingRoomId,
    startTime,
    endTime,
    meetingId,
  })
}

/**
 * 参会人同时间参会冲突检测
 * @param startTime 会议开始时间
 * @param endTime 会议结束时间
 * @param meetingJoinUserIdList 参会人ID
 * @returns 会议室占用情况
 */
export const joinUserConflictApi = (data: {
  startTime: string
  endTime: string
  meetingJoinUserIdList: number[] | string[]
}) => {
  return axios.postJson<JoinUserConflictRES[]>(
    `/oa-official-manage/meeting/joinUserConflict`,
    data
  )
}
