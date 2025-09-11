import axios from '@oa/utils/request'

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
    '/space-cloud-office-platform/meeting/listPage',
    data
  )
}

/**
 * 取消会议
 */
export const cancelMeetingApi = (id: number | string) => {
  return axios.post(`/space-cloud-office-platform/meeting/cancelMeeting`, {
    id,
  })
}

/**
 * 获取会议详情
 */
export const getMeetingDetailApi = (id: number | string) => {
  return axios.post<{ bmeeting: any; bmeetingRoom: any }>(
    `/space-cloud-office-platform/meeting/detail`,
    {
      id,
    }
  )
}

/**
 * 一键锁会
 */
export const lockMeetingApi = () => {
  return axios.post(`/space-cloud-office-platform/meeting/lockMeeting`, {})
}

/**
 * 解锁会议
 */
export const unlockMeetingApi = () => {
  return axios.post(`/space-cloud-office-platform/meeting/unlockMeeting`, {})
}

/**
 * 是否锁定
 */
export const getLockMeetingApi = () => {
  return axios.get(`/space-cloud-office-platform/meeting/getLockMeeting`, {})
}

/**
 * 保存或更新会议，并发起流程
 */
export const saveMeetingApi = (data: SaveMeetingData) => {
  return axios.postJson(
    `/space-cloud-office-platform/meeting/saveMeeting`,
    data
  )
}

/**
 * 获取系统时间
 */
export const getSystemTimeApi = () => {
  return axios.get<string>(
    `/space-cloud-office-platform/meeting/getSystemTime`,
    {}
  )
}

/**
 * 删除流程
 */
export const removeProcessApi = (dataId: string | number) => {
  return axios.post(
    `/space-cloud-office-platform/process/remove?dataId=${dataId}`,
    {}
  )
}

/**
 * 获取预约日期会议
 */
export const listAppointDateMeetingApi = (
  appointDate: string,
  meetingRoomId: string
) => {
  return axios.postJson<MeetingVo[]>(
    `/space-cloud-office-platform/meeting/listAppointDateMeeting`,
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
  return axios.postJson(
    `/space-cloud-office-platform/meeting/excelExport`,
    data,
    {
      responseType: 'blob',
      responseRaw: true, // 标记为返回原始响应
    }
  )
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
  return axios.postJson(
    `/space-cloud-office-platform/meeting/queryMeetingRoomUse`,
    {
      meetingRoomId,
      startTime,
      endTime,
      meetingId,
    }
  )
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
    `/space-cloud-office-platform/meeting/joinUserConflict`,
    data
  )
}
