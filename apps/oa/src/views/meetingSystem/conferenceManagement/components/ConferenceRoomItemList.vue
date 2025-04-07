<template>
  <Dialog
    v-model:visible="visible"
    :close-on-click-modal="false"
    title="选择会议室"
    fullscreen
  >
    <SearchRoomBar />
    <div class="room-list">
      <ConferenceRoomItem
        v-for="item in roomList"
        :key="item.id"
        :roomDetails="item"
        :userMaps="MSStore.userNicknameMap"
        :userSelectList="userSelectList"
        :meetingDeviceConfigList="meetingDeviceConfigList"
        :isReselect="true"
      />
    </div>
  </Dialog>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'

import { Dialog } from '@monorepo/ui'

import {
  listMeetingDeviceConfigApi,
  MeetingDeviceConfig,
} from '@/api/oa-official-manage/meetingCommom'
import { listPageApi } from '@/api/oa-official-manage/meetingRoom'
import { MeetingRoomItemTransform } from '@/api/oa-official-manage/types/meetingRoomType'
import { selectUserListRES } from '@/api/sat-basic/types/UserModelTypes'
import { useMeetingSystemStore } from '@/store/modules/meetingSystem'
import eventbus from '@/utils/eventbus'
import ConferenceRoomItem from '@/views/meetingSystem/conferenceRoomManagement/components/ConferenceRoomItem.vue'

import SearchRoomBar from './SearchRoomBar.vue'

const visible = ref(false)
const MSStore = useMeetingSystemStore()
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
    MSStore.setMeetingList(roomList.value)
  }
}

/**
 * 所有用户级联列表
 */
const userSelectList = shallowRef<selectUserListRES>([])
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

const openConferenceRoomItemList = () => {
  getRoomList()
  visible.value = true
}

eventbus.$on('closeConferenceRoomItemList', () => {
  nextTick(() => {
    visible.value = false
  })
})

onMounted(() => {
  eventbus.$on('openConferenceRoomItemList', openConferenceRoomItemList)
})
onBeforeUnmount(() => {
  eventbus.$off('openConferenceRoomItemList')
  eventbus.$off('closeConferenceRoomItemList')
})
</script>

<style lang="scss" scoped>
// :deep(.el-dialog) {
//   margin-top: 10vh;
// }
.room-list {
  max-height: calc(100vh - 140px);
  overflow-y: auto;
}
</style>
