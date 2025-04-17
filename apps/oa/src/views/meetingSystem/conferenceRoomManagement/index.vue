<template>
  <div class="flex h-full flex-col overflow-hidden">
    <SearchRoomBar
      v-model:searchForm="searchForm"
      :hasLockBtnAuth="hasLockBtnAuth"
      :isAllLock="isAllLock"
      :lockRoomListStr="lockRoomListStr"
    />
    <div class="flex-1 overflow-hidden" :class="{ 'mb-4': appStore.isMobile }">
      <RecycleScroller
        class="scroller"
        :items="computedRoomList"
        :item-size="roomItemHeight"
        :buffer="200"
        key-field="id"
      >
        <template #default="{ item }">
          <ConferenceRoomItem :roomDetails="item" />
        </template>
      </RecycleScroller>
    </div>
  </div>

  <AddOrUpdateConferenceRoom />
  <InitiateConference />
  <ConferenceRoomItemList />
  <ConferenceDetails fromMeetingRoom />
</template>

<script setup lang="ts">
import { RecycleScroller } from 'vue3-virtual-scroller'
import 'vue3-virtual-scroller/dist/vue3-virtual-scroller.css'

import { computed, ref } from 'vue'

import { listMeetingDeviceConfigApi } from '@/api/oa-official-manage/meetingCommom'
import { getUserSelectList } from '@/api/sat-basic/UserModel'
import {
  useAppStore,
  useMeetingSystemStore,
  useThemeStore,
  useUserStore,
} from '@/store'
import ConferenceDetails from '@/views/meetingSystem/conferenceManagement/components/ConferenceDetails.vue'
import InitiateConference from '@/views/meetingSystem/conferenceManagement/components/InitiateConference.vue'

import AddOrUpdateConferenceRoom from './components/AddOrUpdateConferenceRoom.vue'
import ConferenceRoomItem from './components/ConferenceRoomItem.vue'
import ConferenceRoomItemList from './components/ConferenceRoomItemList.vue'
import SearchRoomBar from './components/SearchRoomBar.vue'

const userStore = useUserStore()
const themeStore = useThemeStore()
const MSStore = useMeetingSystemStore()
const userId = computed(() => userStore.userInfo!.userId)
const appStore = useAppStore()

// 会议室条目高度，根据实际情况调整
const roomItemHeight = computed(() => {
  if (themeStore.fontSize === '12px') {
    return appStore.isMobile ? 534 : 268
  } else {
    return appStore.isMobile ? 562 : 268
  }
})

/**
 * 会议室列表
 */
const roomList = computed(() => {
  return MSStore.meetingList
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

.scroller {
  height: 100%;
  width: 100%;
}
</style>
