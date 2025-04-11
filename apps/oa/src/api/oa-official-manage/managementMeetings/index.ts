import axios from '@/utils/request'

import { MeetingVo } from '../types/meetingRoomType'
import type {
  excelExportData,
  GetMeetingListData,
  GetMeetingListRES,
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
  return axios.post(`/oa-official-manage/meeting/detail`, {
    id,
  })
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
<<<<<<< HEAD
 * 删除流程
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

/*
=======
>>>>>>> b0fce6870c2e3135c60677ffaa2010daa5a1b918
 * 导出会议
 */
export const excelExportApi = (data: excelExportData) => {
  return axios.postJson(`/oa-official-manage/meeting/excelExport`, data, {
    responseType: 'blob',
  })
}
