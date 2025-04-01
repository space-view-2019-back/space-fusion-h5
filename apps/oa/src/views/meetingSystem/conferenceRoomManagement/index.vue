<template>
  <!-- PC端版本 -->
  <template v-if="!isMobile">
    <SearchRoomBar :meetingDeviceConfigList="meetingDeviceConfigList" />
    <div class="h-[calc(100%-88px)] overflow-y-auto">
      <ConferenceRoomItem
        v-for="item in roomList"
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
  </template>

  <!-- 移动端版本 -->
  <template v-else>
    <SearchRoomBarMobile />
    <div class="mobile-room-list">
      <ConferenceRoomItemMobile
        v-for="item in roomList"
        :key="item.id"
        :roomDetails="item"
      />
    </div>

    <AddOrUpdateConferenceRoomMobile />
  </template>
</template>

<script setup lang="ts">
import { ref, shallowRef } from 'vue'

import { isMobileDevice, recursiveTree } from '@monorepo/utils'

import {
  listMeetingDeviceConfigApi,
  MeetingDeviceConfig,
} from '@/api/oa-official-manage/meetingCommom'
import { listPageApi } from '@/api/oa-official-manage/meetingRoom'
import { MeetingRoomItemTransform } from '@/api/oa-official-manage/types/meetingRoomType'
import { selectUserListRES } from '@/api/sat-basic/types/UserModelTypes'
import {
  getAllUserMapApi,
  getUserList,
  getUserSelectList,
} from '@/api/sat-basic/UserModel'
import { useUserStore } from '@/store'

import AddOrUpdateConferenceRoom from './components/AddOrUpdateConferenceRoom.vue'
import AddOrUpdateConferenceRoomMobile from './components/AddOrUpdateConferenceRoomMobile.vue'
import ConferenceRoomItem from './components/ConferenceRoomItem.vue'
import ConferenceRoomItemMobile from './components/ConferenceRoomItemMobile.vue'
import SearchRoomBar from './components/SearchRoomBar.vue'
import SearchRoomBarMobile from './components/SearchRoomBarMobile.vue'

const isMobile = isMobileDevice()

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
  if (status) {
    userSelectList.value = info
    const maps: Record<string, string> = {}
    recursiveTree(info, (option) => {
      if (option.key) {
        maps[option.value] = option.label
      }
    })
    userMaps.value = maps
  }
}
getAllUserMap()
</script>

<style lang="scss" scoped>
.mobile-room-list {
  height: calc(100% - 120px);
  overflow-y: auto;
  padding: 12px;
}
</style>
