<template>
  <SearchRoomBar />
  <div class="h-[calc(100%-88px)] overflow-y-auto">
    <ConferenceRoomItem
      v-for="item in roomList"
      :key="item.id"
      :roomDetails="item"
    />
  </div>

  <AddOrUpdateConferenceRoom />
</template>

<script setup lang="ts">
import { ref } from 'vue'

import { listPageApi } from '@/api/oa-official-manage/meetingRoom'
import { MeetingRoomItem } from '@/api/oa-official-manage/types/meetingRoomType'
import { useUserStore } from '@/store'

import AddOrUpdateConferenceRoom from './components/AddOrUpdateConferenceRoom.vue'
import ConferenceRoomItem from './components/ConferenceRoomItem.vue'
import SearchRoomBar from './components/SearchRoomBar.vue'

const roomList = ref<MeetingRoomItem[]>([])

const getRoomList = async () => {
  const { status, info } = await listPageApi({
    current: 1,
    size: 100,
  })
  if (status) {
    roomList.value = info.records
  }
}

getRoomList()
useUserStore().getDeptList()
</script>
