<template>
  <div class="meeting-detail-container">
    <!-- 使用 Tabs 和 TabPane 组件替代自定义标签页 -->
    <Tabs v-model="activeTab" class="h-full">
      <TabPane label="会议室管理" name="conferenceRoom" class="h-full">
        <ConferenceRoomManagement v-if="activeTab === 'conferenceRoom'" />
      </TabPane>
      <TabPane label="会议管理" name="conference" class="h-full">
        <ConferenceManagement v-if="activeTab === 'conference'" />
      </TabPane>
    </Tabs>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, onUnmounted, ref } from 'vue'

import { TabPane, Tabs } from '@monorepo/ui'

import { getSystemTimeApi } from '@/api/oa-official-manage/managementMeetings'
import { useMeetingSystemStore } from '@/store/modules/meetingSystem'
import eventbus from '@/utils/eventbus'

import ConferenceManagement from './conferenceManagement/index.vue'
import ConferenceRoomManagement from './conferenceRoomManagement/index.vue'

const MSStore = useMeetingSystemStore()

let systemTimeInterval: number | null = null
const getSystemTime = async () => {
  systemTimeInterval && clearInterval(systemTimeInterval)
  systemTimeInterval = setInterval(() => {
    getSystemTimeApi().then((res) => {
      if (res.status) {
        MSStore.setSystemTime(res.info)
      }
    })
  }, 5000)
}
onMounted(() => {
  getSystemTime()
})

onUnmounted(() => {
  systemTimeInterval && clearInterval(systemTimeInterval)
})

onBeforeUnmount(() => {
  eventbus.$off('updateRoomList')
  eventbus.$off('setTimeRange')
  eventbus.$off('resetBlockPicker')
  eventbus.$off('openConferenceRoomItemList')
  eventbus.$off('closeConferenceRoomItemList')
})

// 标签页激活状态
const activeTab = ref('conferenceRoom')
</script>

<style lang="scss" scoped>
.meeting-detail-container {
  display: flex;
  flex-direction: column;
  width: 100%;
  border-radius: 4px;
  background-color: var(--fill-dark);
  border-radius: var(--tab-radius);
}

:deep(.el-tabs__nav-scroll) {
  border-top-left-radius: var(--tab-radius);
  border-top-right-radius: var(--tab-radius);
  border: 1px solid var(--border-dark);
  border-bottom: 0;
}

:deep(.el-tabs__header) {
  margin-bottom: 0;
}

:deep(.el-tabs__content) {
  position: static !important;
}
</style>
