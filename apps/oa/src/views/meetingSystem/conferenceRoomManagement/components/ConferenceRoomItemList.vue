<template>
  <Dialog
    v-model:visible="visible"
    fullscreen
    :close-on-click-modal="false"
    title="选择会议室"
    @close="close"
  >
    <SearchRoomBar
      v-model:searchForm="searchForm"
      hiddenAddBtn
      showType="dialog"
    />
    <div
      class="room-list"
      :class="{
        'mobile-room-list': appStore.isMobile,
      }"
    >
      <ConferenceRoomItem
        v-for="item in computedRoomList"
        :key="item.id"
        :roomDetails="item"
        isReselect
      />
    </div>
  </Dialog>
</template>

<script setup lang="ts">
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
} from 'vue'

import { Dialog } from '@monorepo/ui'

import { listAppointDateMeetingApi } from '@oa/api/space-cloud-office-platform/managementMeetings'
import { listPageApi } from '@oa/api/space-cloud-office-platform/meetingRoom'
import { useAppStore, useMeetingSystemStore } from '@oa/store'
import eventbus from '@oa/utils/eventbus'

import ConferenceRoomItem from './ConferenceRoomItem.vue'
import SearchRoomBar from './SearchRoomBar.vue'

const appStore = useAppStore()

const MSStore = useMeetingSystemStore()

const roomList = computed(() => {
  return MSStore.meetingRoomList
})

const getRoomList = async () => {
  const { status, info } = await listPageApi({
    current: 1,
    size: 100,
  })
  if (status) {
    const list = info.records.map((item) => ({
      ...item,
      startTime: '',
      endTime: '',
      responsibleUserIds: JSON.parse(item.responsibleUserIds || '[]'),
      applyUserIds: JSON.parse(item.applyUserIds || '[]'),
      applyCopyUserIds: JSON.parse(item.applyCopyUserIds || '[]'),
      meetingRoomDeviceIds: JSON.parse(item.meetingRoomDeviceIds || '[]'),
      serviceStaffUserIds: JSON.parse(item.serviceStaffUserIds || '[]'),
    }))
    MSStore.setMeetingRoomList(list)
  }
}
getRoomList()

onMounted(() => {
  eventbus.$on(
    'updateRoomList',
    async (data?: { appointDate: string; meetingRoomId: string }) => {
      await getRoomList()
      if (data) {
        listAppointDateMeeting(data.appointDate, data.meetingRoomId)
      }
    }
  )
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
  eventbus.$off('openConferenceRoomItemList')
  eventbus.$off('closeConferenceRoomItemList')
})

onBeforeUnmount(() => {
  // 组件销毁时清除定时器
  if (timer.value) {
    clearInterval(timer.value)
    timer.value = null
  }
})

const listAppointDateMeeting = async (
  appointDate: string,
  meetingRoomId: string
) => {
  const { status, info } = await listAppointDateMeetingApi(
    appointDate,
    meetingRoomId
  )
  if (status) {
    MSStore.updateMeetingVoList(info)
  }
}

// 添加一个ref来保存定时器ID
const timer = shallowRef<number | null>(null)

const visible = ref(false)

const openConferenceRoomItemList = (value?: boolean) => {
  visible.value = value ?? true
}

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

const close = () => {
  searchForm.value = {
    name: '',
    meetingRoomDeviceIds: [],
  }
}

onMounted(() => {
  eventbus.$on('openConferenceRoomItemList', openConferenceRoomItemList)
  eventbus.$on('closeConferenceRoomItemList', () => {
    nextTick(() => {
      visible.value = false
    })
  })
})
</script>

<style lang="scss" scoped>
.room-list {
  max-height: calc(100vh - 150px);
  overflow-y: auto;
}

.mobile-room-list {
  max-height: calc(100vh - 180px);
}
</style>
