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
      <TabPane label="AI记录" name="aiRecord" class="h-full">
        <AIRecording v-if="activeTab === 'aiRecord'" />
      </TabPane>
      <TabPane label="群组管理" name="myGroup" class="h-full">
        <MyGroup v-if="activeTab === 'myGroup'" />
      </TabPane>
    </Tabs>
  </div>
</template>

<script setup lang="ts">
import { getSystemTimeApi } from '@oa/api/space-cloud-office-platform/managementMeetings'
import { useMeetingSystemStore } from '@oa/store/modules/meetingSystem'

import { onMounted, onUnmounted, ref, watch } from 'vue'

import { useRoute, useRouter } from 'vue-router'

import { TabPane, Tabs } from '@monorepo/ui'

import AIRecording from './AIRecording/index.vue'
import ConferenceManagement from './conferenceManagement/index.vue'
import ConferenceRoomManagement from './conferenceRoomManagement/index.vue'
import MyGroup from './myGroup/index.vue'

const MSStore = useMeetingSystemStore()
const route = useRoute()
const router = useRouter()

let systemTimeInterval: number | null = null
const getSystemTime = async () => {
  systemTimeInterval && clearInterval(systemTimeInterval)
  systemTimeInterval = setInterval(() => {
    if (activeTab.value === 'aiRecord') return
    getSystemTimeApi().then((res) => {
      if (res.status) {
        MSStore.setSystemTime(res.info)
      }
    })
  }, 5000)
}

// 从URL query参数获取初始标签页状态，如果没有则默认为'conferenceRoom'
const getInitialTab = () => {
  const tabFromQuery = route.query.tab as string
  const validTabs = ['conferenceRoom', 'conference', 'aiRecord', 'myGroup']
  return validTabs.includes(tabFromQuery) ? tabFromQuery : 'conferenceRoom'
}

// 标签页激活状态
const activeTab = ref(getInitialTab())

// 监听标签页变化，更新URL query参数
watch(activeTab, (newTab) => {
  // 更新URL，但不触发页面跳转
  router.replace({
    query: {
      ...route.query,
      tab: newTab,
    },
  })
})

onMounted(() => {
  getSystemTime()
})

onUnmounted(() => {
  systemTimeInterval && clearInterval(systemTimeInterval)
})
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
