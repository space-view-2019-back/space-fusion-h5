import dayjs from 'dayjs'

import { ref } from 'vue'

import { defineStore } from 'pinia'

import { store } from '@/store'

export const useMeetingSystemStore = defineStore('meetingSystem', () => {
  const userSelect = ref<any>([])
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

  const departmentList = ref<any>([])
  const setDepartmentList = (data: any) => {
    departmentList.value = data
    console.log(data, '----data----111-----')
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

  const meetingList = ref<any>([])
  const setMeetingList = (data: any) => {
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
  }
})

export function useMeetingSystemStoreHook() {
  return useMeetingSystemStore(store)
}
