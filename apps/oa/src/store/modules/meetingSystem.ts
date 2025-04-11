import dayjs from 'dayjs'

import { ref, shallowRef } from 'vue'

import { defineStore } from 'pinia'

import { MeetingDeviceConfig } from '@/api/oa-official-manage/meetingCommom'
import { MeetingRoomItemTransform } from '@/api/oa-official-manage/types/meetingRoomType'
import { store } from '@/store'

export const useMeetingSystemStore = defineStore('meetingSystem', () => {
  const userSelect = shallowRef<any>([])
  const setUserSelect = (data: any) => {
    userSelect.value = data
    setDepartmentList(
      data.map((i: any) => ({
        label: i.label,
        value: i.value,
      }))
    )

    // 递归设置用户昵称
    setUserNicknameMap(data)
  }

  const departmentList = shallowRef<any>([])
  const setDepartmentList = (data: any) => {
    departmentList.value = data
  }

  const userNicknameMap = ref<{ [key: string]: string }>({})
  const setUserNicknameMap = (data: any) => {
    data.forEach((i: any) => {
      userNicknameMap.value[i.value] = i.label
      if (i.children) {
        setUserNicknameMap(i.children)
      }
    })
  }

  const meetingList = ref<MeetingRoomItemTransform[]>([])
  const setMeetingList = (data: MeetingRoomItemTransform[]) => {
    meetingList.value = data
  }

  const currentMeetingRoomId = ref<string>('')
  const setCurrentMeetingRoomId = (data: string) => {
    currentMeetingRoomId.value = data
  }

  const currentMeetingRoomTimeRange = ref<string[]>([])
  const setCurrentMeetingRoomTimeRange = (data: string[]) => {
    currentMeetingRoomTimeRange.value = data
  }

  const systemTime = ref<string>(dayjs().format('YYYY-MM-DD HH:mm:ss'))
  const setSystemTime = (data: string) => {
    systemTime.value = data
  }

  const meetingDeviceConfigList = shallowRef<MeetingDeviceConfig[]>([])
  const setMeetingDeviceConfigList = (data: MeetingDeviceConfig[]) => {
    meetingDeviceConfigList.value = data
  }

  return {
    userSelect,
    setUserSelect,
    departmentList,
    setDepartmentList,
    userNicknameMap,
    setUserNicknameMap,
    meetingList,
    setMeetingList,
    currentMeetingRoomId,
    setCurrentMeetingRoomId,
    currentMeetingRoomTimeRange,
    setCurrentMeetingRoomTimeRange,
    systemTime,
    setSystemTime,
    meetingDeviceConfigList,
    setMeetingDeviceConfigList,
  }
})

export function useMeetingSystemStoreHook() {
  return useMeetingSystemStore(store)
}
