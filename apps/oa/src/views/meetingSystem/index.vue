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
import { onBeforeMount, ref } from 'vue'

import { BaseDialog, TabPane, Tabs } from '@monorepo/ui'

import { getUserSelectList } from '@/api/sat-basic/UserModel'
import { useMeetingSystemStoreHook } from '@/store/modules/meetingSystem'

import BlockPicker from './components/BlockPicker.vue'
import ConferenceManagement from './conferenceManagement/index.vue'
// import Home from './components/Home.vue'
import ConferenceRoomManagement from './conferenceRoomManagement/index.vue'

const MSStore = useMeetingSystemStoreHook()
// 标签页激活状态
const activeTab = ref('conferenceRoom')

/**
 * 获取用户下拉列表
 */
const userSelectList = async () => {
  const res = await getUserSelectList()
  if (res.status) {
    MSStore.setUserSelect(res.info)
  }
}

onBeforeMount(() => {
  userSelectList()
})
</script>

<style lang="scss" scoped>
.meeting-detail-container {
  display: flex;
  flex-direction: column;
  width: 100%;
  border: 1px solid var(--border-dark);
  border-radius: 4px;
  background-color: var(--fill-dark);
}

:deep(.el-tabs__header) {
  margin-bottom: 0;
}

:deep(.el-tabs__content) {
  position: static !important;
}
</style>
