<template>
  <SearchRoomBar
    :meetingDeviceConfigList="meetingDeviceConfigList"
    v-model:searchForm="searchForm"
    :hasLockBtnAuth="hasLockBtnAuth"
    :isAllLock="isAllLock"
    :lockRoomListStr="lockRoomListStr"
  />
  <div class="h-[calc(100%-60px)] overflow-y-auto">
    <ConferenceRoomItem
      v-for="item in computedRoomList"
      :key="item.id"
      :roomDetails="item"
      :userMaps="userMaps"
      :userSelectList="userSelectList"
      :meetingDeviceConfigList="meetingDeviceConfigList"
    />
  </div>

  <AddOrUpdateConferenceRoom
    :userSelectList="userSelectList"
    :meetingDeviceConfigList="meetingDeviceConfigList"
    @refresh="getRoomList"
  />
  <InitiateConference
    :userSelectList="userSelectList"
    :meetingDeviceConfigList="meetingDeviceConfigList"
    :userMaps="userMaps"
  />
  <ConferenceRoomItemList
    :roomList="roomList"
    :userMaps="userMaps"
    :userSelectList="userSelectList"
    :meetingDeviceConfigList="meetingDeviceConfigList"
  />
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'

import { recursiveTree } from '@monorepo/utils'

import {
  listMeetingDeviceConfigApi,
  MeetingDeviceConfig,
} from '@/api/oa-official-manage/meetingCommom'
import { listPageApi } from '@/api/oa-official-manage/meetingRoom'
import { MeetingRoomItemTransform } from '@/api/oa-official-manage/types/meetingRoomType'
import { selectUserListRES } from '@/api/sat-basic/types/UserModelTypes'
import { getUserSelectList } from '@/api/sat-basic/UserModel'
import { useMeetingSystemStore, useUserStore } from '@/store'
import eventbus from '@/utils/eventbus'

import AddOrUpdateConferenceRoom from './components/AddOrUpdateConferenceRoom.vue'
import ConferenceRoomItem from './components/ConferenceRoomItem.vue'
import ConferenceRoomItemList from './components/ConferenceRoomItemList.vue'
import InitiateConference from './components/InitiateConference.vue'
import SearchRoomBar from './components/SearchRoomBar.vue'

const userStore = useUserStore()
const MSStore = useMeetingSystemStore()
const userId = computed(() => userStore.userInfo!.userId)

/**
 * 会议室列表
 */
const roomList = ref<MeetingRoomItemTransform[]>([])
const getRoomList = async () => {
  const { status, info } = await listPageApi({
    current: 1,
    size: 100,
  })
  if (status) {
    roomList.value = info.records.map((item) => ({
      ...item,
      startTime: '',
      endTime: '',
      responsibleUserIds: JSON.parse(item.responsibleUserIds || '[]'),
      applyUserIds: JSON.parse(item.applyUserIds || '[]'),
      applyCopyUserIds: JSON.parse(item.applyCopyUserIds || '[]'),
      meetingRoomDeviceIds: JSON.parse(item.meetingRoomDeviceIds || '[]'),
      serviceStaffUserIds: JSON.parse(item.serviceStaffUserIds || '[]'),
    }))
  }
}
getRoomList()

/**
 * 会议室是否被锁定
 */
const hasLockBtnAuth = computed(() => {
  return Boolean(
    userId.value &&
      roomList.value.some((e) => {
        return e.applyUserIds.includes(userId.value)
      })
  )
})

/**
 * 是否所有会议都是被锁定状态
 */
const isAllLock = computed(() => {
  return roomList.value.every((e) => {
    if (e.applyUserIds.includes(userId.value)) {
      return e.lockSign
    }
    return true
  })
})

// 获取所有被锁定或未锁定的会议室
const lockRoomListStr = computed(() => {
  const list = roomList.value.filter((e) => {
    return (
      e.needApply &&
      e.lockSign === isAllLock.value &&
      e.applyUserIds.includes(userId.value)
    )
  })
  if (list.length === 0) {
    return ''
  }
  return list.reduce((acc, cur, index) => {
    return acc + `[${cur.name}]${index === list.length - 1 ? ' ' : '、'}`
  }, '')
})

/**
 * 搜索条件
 */
const searchForm = ref<{
  name: string
  meetingRoomDeviceIds: string[]
}>({
  name: '',
  meetingRoomDeviceIds: [],
})

const computedRoomList = computed(() => {
  return roomList.value.filter((item) => {
    const isNameMatch = searchForm.value.name
      ? item.name.includes(searchForm.value.name)
      : true
    const isDeviceMatch =
      searchForm.value.meetingRoomDeviceIds.length === 0 ||
      searchForm.value.meetingRoomDeviceIds.every((id) =>
        item.meetingRoomDeviceIds.includes(id)
      )
    return isNameMatch && isDeviceMatch
  })
})
// 添加一个ref来保存定时器ID
const timer = shallowRef<number | null>(null)
onMounted(() => {
  eventbus.$on('updateRoomList', () => {
    getRoomList()
  })

  // 设置定时刷新，每10分钟刷新一次
  timer.value = setInterval(
    () => {
      getRoomList()
    },
    10 * 60 * 1000
  )
})
onBeforeUnmount(() => {
  eventbus.$off('updateRoomList')
  // 组件销毁时清除定时器
  if (timer.value) {
    clearInterval(timer.value)
    timer.value = null
  }
})

/**
 * 会议设备配置列表
 */
const meetingDeviceConfigList = ref<MeetingDeviceConfig[]>([])
const getMeetingDeviceConfig = async () => {
  const { status, info } = await listMeetingDeviceConfigApi()
  if (status) {
    meetingDeviceConfigList.value = info
  }
}
getMeetingDeviceConfig()

/**
 * 所有用户映射
 */
const userMaps = shallowRef<Record<string, string>>({})

/**
 * 所有用户级联列表
 */
const userSelectList = shallowRef<selectUserListRES>([])

/**
 * 获取所有用户级联列表
 */
const getAllUserMap = async () => {
  const { status, info } = await getUserSelectList()
  console.log(info, 'info')

  if (status) {
    userSelectList.value = info
    MSStore.setUserSelect(info)
    const maps: Record<string, string> = {}
    recursiveTree(info, (option) => {
      if (option.value) {
        maps[option.value] = option.label
      }
    })
    userMaps.value = maps
    console.log(userMaps.value, 'userMaps.value')
  }
}
getAllUserMap()
</script>

<style lang="scss" scoped>
.room-management-search-table {
  border: 1px solid var(--border-dark);
  border-top: 0;
}
</style>
