<template>
  <Dialog
    v-model:visible="visible"
    :close-on-click-modal="false"
    title="选择会议室"
    fullscreen
    destroy-on-close
  >
    <SearchRoomBar
      :meetingDeviceConfigList="meetingDeviceConfigList"
      v-model:searchForm="searchForm"
      :showType="`dialog`"
      hiddenAddBtn
    />
    <div class="room-list">
      <ConferenceRoomItem
        v-for="item in computedRoomList"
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
import { selectUserListRES } from '@common/api/sat-basic/types/UserModelTypes'

import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
} from 'vue'

import { Dialog } from '@monorepo/ui'

import {
  listMeetingDeviceConfigApi,
  MeetingDeviceConfig,
} from '@oa/api/space-cloud-office-platform/meetingCommom'
import { listPageApi } from '@oa/api/space-cloud-office-platform/meetingRoom'
import { MeetingRoomItemTransform } from '@oa/api/space-cloud-office-platform/types/meetingRoomType'
import { useMeetingSystemStore } from '@oa/store/modules/meetingSystem'
import eventbus from '@oa/utils/eventbus'
import ConferenceRoomItem from '@oa/views/meetingSystem/conferenceRoomManagement/components/ConferenceRoomItem.vue'
import SearchRoomBar from '@oa/views/meetingSystem/conferenceRoomManagement/components/SearchRoomBar.vue'

const visible = ref(false)
const MSStore = useMeetingSystemStore()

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
    MSStore.setMeetingRoomList(roomList.value)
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
  if (MSStore.meetingDeviceConfigList.length) {
    meetingDeviceConfigList.value = MSStore.meetingDeviceConfigList
    return
  }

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
  max-height: calc(100vh - 190px);
  overflow-y: auto;
}
</style>
