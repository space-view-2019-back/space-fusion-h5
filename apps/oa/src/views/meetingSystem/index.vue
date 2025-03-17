<template>
  <div class="meeting-detail-container">
    <!-- 使用 Tabs 和 TabPane 组件替代自定义标签页 -->
    <Tabs v-model="activeTab" class="h-full">
      <TabPane label="会议" name="reserved" class="h-full">
        <Home />
      </TabPane>
      <TabPane label="预定" name="inProgress" class="h-full" />
      <TabPane label="审核" name="completed" class="h-full" />
      <TabPane label="设置" name="upcoming" class="h-full" />
      <TabPane label="统计" name="statistics" class="h-full" />
    </Tabs>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

import { TabPane, Tabs } from '@monorepo/ui'

import Home from './components/Home.vue'

// 标签页激活状态
const activeTab = ref('reserved')
</script>

<style lang="scss" scoped>
.meeting-detail-container {
  display: flex;
  flex-direction: column;
  width: 100%;
}

:deep(.el-tabs__header) {
  margin-bottom: 0;
}

:deep(.el-tabs__content) {
  position: static !important;
}
</style>
