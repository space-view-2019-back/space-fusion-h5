<template>
  <div class="flex h-full flex-col overflow-hidden">
    <SearchConferenceBar />
    <ConferenceTable class="h-full overflow-hidden" />

    <InitiateConference />
    <ConferenceRoomItemList />
  </div>
</template>

<script setup lang="ts">
import { onBeforeMount, ref } from 'vue'

import { listMeetingDeviceConfigApi } from '@/api/oa-official-manage/meetingCommom'
import { getUserSelectList } from '@/api/sat-basic/UserModel'
import { useMeetingSystemStore } from '@/store/modules/meetingSystem'
// import ConferenceRoomItemList from '@/views/meetingSystem/conferenceRoomManagement/components/ConferenceRoomItemList.vue'
import ConferenceRoomItemList from '@/views/meetingSystem/conferenceManagement/components/ConferenceRoomItemList.vue'

import ConferenceTable from './components/ConferenceTable.vue'
import InitiateConference from './components/InitiateConference.vue'
import SearchConferenceBar from './components/SearchConferenceBar.vue'

const MSStore = useMeetingSystemStore()
/**
 * 获取用户下拉列表
 */
const userSelectList = async () => {
  const res = await getUserSelectList()
  if (res.status) {
    MSStore.setUserSelect(res.info)
  }
}

/**
 * 会议设备配置列表
 */
const getMeetingDeviceConfig = async () => {
  const { status, info } = await listMeetingDeviceConfigApi()
  if (status) {
    MSStore.setMeetingDeviceConfigList(info)
  }
}

onBeforeMount(() => {
  userSelectList()
  getMeetingDeviceConfig()
})
</script>
