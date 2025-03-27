<template>
  <div class="meeting-detail-container">
    <!-- 使用 Tabs 和 TabPane 组件替代自定义标签页 -->
    <Tabs v-model="activeTab" class="h-full">
      <TabPane label="会议室管理" name="reserved" class="h-full">
        <ConferenceRoomManagement />
      </TabPane>
      <TabPane label="预定" name="inProgress" class="h-full">
        <div class="flex items-center justify-center">
          <!-- <div class="h-4 w-12 bg-red-700"></div>
          <div class="relative left-[-10px] h-4 w-4 bg-white"></div> -->
        </div>
      </TabPane>
      <TabPane label="审核" name="completed" class="h-full">
        <BlockPicker />
      </TabPane>
      <TabPane label="设置" name="upcoming" class="h-full" />
      <TabPane label="统计" name="statistics" class="h-full" />
    </Tabs>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

import { BaseDialog, TabPane, Tabs } from '@monorepo/ui'

import BlockPicker from './components/BlockPicker.vue'
// import Home from './components/Home.vue'
import ConferenceRoomManagement from './components/conferenceRoomManagement/index.vue'

// 标签页激活状态
const activeTab = ref('reserved')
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
