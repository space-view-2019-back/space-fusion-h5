<template>
  <Dialog
    v-model:visible="visible"
    width="80vw"
    :close-on-click-modal="false"
    title="选择会议室"
    style="margin-top: 10vh !important"
    @close="close"
  >
    <SearchRoomBar
      :meetingDeviceConfigList="meetingDeviceConfigList"
      v-model:searchForm="searchForm"
      hiddenAddBtn
    />
    <div class="room-list">
      <ConferenceRoomItem
        v-for="item in computedRoomList"
        :key="item.id"
        :roomDetails="item"
        :userMaps="userMaps"
        :userSelectList="userSelectList"
        :meetingDeviceConfigList="meetingDeviceConfigList"
        isReselect
      />
    </div>
  </Dialog>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, PropType, ref } from 'vue'

import { Dialog } from '@monorepo/ui'

import { MeetingDeviceConfig } from '@/api/oa-official-manage/meetingCommom'
import { MeetingRoomItemTransform } from '@/api/oa-official-manage/types/meetingRoomType'
import { selectUserListRES } from '@/api/sat-basic/types/UserModelTypes'
import eventbus from '@/utils/eventbus'

import ConferenceRoomItem from './ConferenceRoomItem.vue'
import SearchRoomBar from './SearchRoomBar.vue'

const props = defineProps({
  meetingDeviceConfigList: {
    type: Array as PropType<MeetingDeviceConfig[]>,
    default: () => [],
  },
  roomList: {
    type: Array as PropType<MeetingRoomItemTransform[]>,
    default: () => [],
  },
  userMaps: {
    type: Object as PropType<Record<string, string>>,
    default: () => {},
  },
  userSelectList: {
    type: Array as PropType<selectUserListRES>,
    default: () => [],
  },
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
  return props.roomList.filter((item) => {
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
})
onBeforeUnmount(() => {
  eventbus.$off('openConferenceRoomItemList')
})
</script>

<style lang="scss" scoped>
.room-list {
  max-height: calc(80vh - 120px);
  overflow-y: auto;
}
</style>
