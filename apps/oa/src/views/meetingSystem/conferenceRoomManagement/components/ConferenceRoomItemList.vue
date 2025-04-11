<template>
  <Dialog
    v-model:visible="visible"
    fullscreen
    :close-on-click-modal="false"
    title="选择会议室"
    style="margin-top: 10vh !important"
    @close="close"
  >
    <SearchRoomBar v-model:searchForm="searchForm" hiddenAddBtn />
    <div class="room-list">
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

import { listAppointDateMeetingApi } from '@/api/oa-official-manage/managementMeetings'
import { listPageApi } from '@/api/oa-official-manage/meetingRoom'
import { useMeetingSystemStore } from '@/store'
import eventbus from '@/utils/eventbus'

import ConferenceRoomItem from './ConferenceRoomItem.vue'
import SearchRoomBar from './SearchRoomBar.vue'

const MSStore = useMeetingSystemStore()

const roomList = computed(() => {
  return MSStore.meetingList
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
    MSStore.setMeetingList(list)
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

onBeforeUnmount(() => {
  eventbus.$off('updateRoomList')
  // 组件销毁时清除定时器
  if (timer.value) {
    clearInterval(timer.value)
    timer.value = null
  }
})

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
onBeforeUnmount(() => {
  eventbus.$off('openConferenceRoomItemList')
  eventbus.$off('closeConferenceRoomItemList')
})
</script>

<style lang="scss" scoped>
.room-list {
  max-height: calc(100vh - 140px);
  overflow-y: auto;
}
</style>
