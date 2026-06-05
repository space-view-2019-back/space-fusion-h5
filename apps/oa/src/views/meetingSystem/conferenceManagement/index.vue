<template>
  <div class="flex h-full flex-col overflow-hidden">
    <SearchConferenceBar />
    <ConferenceTable class="h-full overflow-hidden" />

    <InitiateConference />
    <ConferenceRoomItemList />
  </div>
</template>

<script setup lang="ts">
import { getUserSelectList } from '@common/api/sat-basic/UserModel'
import { listMeetingDeviceConfigApi } from '@oa/api/space-cloud-office-platform/meetingCommom'
import { listPageApi } from '@oa/api/space-cloud-office-platform/meetingRoom'
import { useMeetingSystemStore } from '@oa/store/modules/meetingSystem'
// import ConferenceRoomItemList from '@oa/views/meetingSystem/conferenceRoomManagement/components/ConferenceRoomItemList.vue'
import ConferenceRoomItemList from '@oa/views/meetingSystem/conferenceManagement/components/ConferenceRoomItemList.vue'

import { onBeforeMount } from 'vue'

import ConferenceTable from './components/ConferenceTable.vue'
import InitiateConference from './components/InitiateConference.vue'
import SearchConferenceBar from './components/SearchConferenceBar.vue'
import { useLockPeriodsSync } from '@oa/views/meetingSystem/conferenceRoomManagement/hooks/lockPeriod'

useLockPeriodsSync()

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

const getMeetingRoomList = async () => {
  const { status, info } = await listPageApi({
    current: 1,
    size: 500,
  })

  if (status) {
    MSStore.setMeetingRoomListOptions(
      info.records.map((item) => ({
        label: item.name,
        value: item.id,
      }))
    )
  }
}

onBeforeMount(() => {
  userSelectList()
  getMeetingDeviceConfig()
  getMeetingRoomList()
})
</script>
