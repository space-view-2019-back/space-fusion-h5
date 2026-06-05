<template>
  <div class="flex h-full flex-col overflow-hidden">
    <SearchRoomBar
      v-model:searchForm="searchForm"
      :hasLockBtnAuth="hasLockBtnAuth"
      :isAllLock="isAllLock"
      :isAllPeriodLock="isAllPeriodLock"
      :lockRoomListStr="lockRoomListStr"
    />
    <VirtualConferenceRoomList :roomList="computedRoomList" />
  </div>

  <AddOrUpdateConferenceRoom />
  <InitiateConference />
  <ConferenceRoomItemList />
  <ConferenceDetails fromMeetingRoom />
</template>

<script setup lang="ts">
import { getUserSelectList } from '@common/api/sat-basic/UserModel'
import { listMeetingDeviceConfigApi } from '@oa/api/space-cloud-office-platform/meetingCommom'
import { listPageApi } from '@oa/api/space-cloud-office-platform/meetingRoom'
import { useMeetingSystemStore, useUserStore } from '@oa/store'
import eventbus from '@oa/utils/eventbus'
import ConferenceDetails from '@oa/views/meetingSystem/conferenceManagement/components/ConferenceDetails.vue'
import InitiateConference from '@oa/views/meetingSystem/conferenceManagement/components/InitiateConference.vue'

import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

import AddOrUpdateConferenceRoom from './components/AddOrUpdateConferenceRoom.vue'
import ConferenceRoomItemList from './components/ConferenceRoomItemList.vue'
import SearchRoomBar from './components/SearchRoomBar.vue'
import VirtualConferenceRoomList from './components/VirtualConferenceRoomList.vue'
import { useLockPeriodsSync } from './hooks/lockPeriod'

useLockPeriodsSync()

const userStore = useUserStore()
const MSStore = useMeetingSystemStore()
const userId = computed(() => userStore.userInfo!.userId)

const fetchMeetingRoomList = async () => {
  const { status, info } = await listPageApi({
    current: 1,
    size: 100,
  })
  if (status) {
    MSStore.setMeetingRoomList(
      info.records.map((item) => ({
        ...item,
        startTime: '',
        endTime: '',
        responsibleUserIds: JSON.parse(item.responsibleUserIds || '[]'),
        applyUserIds: JSON.parse(item.applyUserIds || '[]'),
        applyCopyUserIds: JSON.parse(item.applyCopyUserIds || '[]'),
        meetingRoomDeviceIds: JSON.parse(item.meetingRoomDeviceIds || '[]'),
        serviceStaffUserIds: JSON.parse(item.serviceStaffUserIds || '[]'),
      }))
    )
  }
}

const onUpdateRoomList = () => fetchMeetingRoomList()

onMounted(() => {
  fetchMeetingRoomList()
  eventbus.$on('updateRoomList', onUpdateRoomList)
})

onBeforeUnmount(() => {
  eventbus.$off('updateRoomList')
})

/**
 * 会议室列表
 */
const roomList = computed(() => {
  return MSStore.meetingRoomList
})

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

/**
 * 是否所有审批会议室都存在区间锁定
 */
const isAllPeriodLock = computed(() => {
  return roomList.value.every((e) => {
    if (e.applyUserIds.includes(userId.value)) {
      return e.periodLockSign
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

/**
 * 会议设备配置列表
 */
const getMeetingDeviceConfig = async () => {
  const { status, info } = await listMeetingDeviceConfigApi()
  if (status) {
    MSStore.setMeetingDeviceConfigList(info)
  }
}
getMeetingDeviceConfig()

/**
 * 获取所有用户
 */
const getAllUserMap = async () => {
  const { status, info } = await getUserSelectList()
  if (status) {
    MSStore.setUserSelect(info)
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
