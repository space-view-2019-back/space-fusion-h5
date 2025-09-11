import dayjs from 'dayjs'
import { uniqBy } from 'lodash-es'

import { ref, shallowRef } from 'vue'

import { defineStore } from 'pinia'

import { MeetingDeviceConfig } from '@oa/api/space-cloud-office-platform/meetingCommom'
import {
  MeetingRoomItemTransform,
  MeetingVo,
} from '@oa/api/space-cloud-office-platform/types/meetingRoomType'
import { store } from '@oa/store'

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

  const meetingRoomList = ref<MeetingRoomItemTransform[]>([])
  const setMeetingRoomList = (data: MeetingRoomItemTransform[]) => {
    meetingRoomList.value = data
  }

  const meetingRoomListOptions = ref<any[]>([])
  const setMeetingRoomListOptions = (data: any[]) => {
    meetingRoomListOptions.value = data
  }

  const updateMeetingVoList = (list: MeetingVo[]) => {
    list.forEach((item) => {
      const findRoom = meetingRoomList.value.find(
        (i) => i.id === item.meetingRoomId
      )
      if (findRoom) {
        const newMeetingVoList: MeetingVo[] = [
          ...findRoom.meetingVoList,
          ...list,
        ]
        findRoom.meetingVoList = uniqBy(newMeetingVoList, 'id')
      }
    })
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

  const isEditMeetingId = ref<string>('')
  const setIsEditMeetingId = (data: string) => {
    isEditMeetingId.value = data
  }

  return {
    userSelect,
    setUserSelect,
    departmentList,
    setDepartmentList,
    userNicknameMap,
    setUserNicknameMap,
    meetingRoomList,
    setMeetingRoomList,
    updateMeetingVoList,
    currentMeetingRoomId,
    setCurrentMeetingRoomId,
    currentMeetingRoomTimeRange,
    setCurrentMeetingRoomTimeRange,
    systemTime,
    setSystemTime,
    meetingDeviceConfigList,
    setMeetingDeviceConfigList,
    isEditMeetingId,
    setIsEditMeetingId,
    meetingRoomListOptions,
    setMeetingRoomListOptions,
  }
})

export function useMeetingSystemStoreHook() {
  return useMeetingSystemStore(store)
}
