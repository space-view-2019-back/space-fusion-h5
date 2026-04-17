<template>
  <div class="table-container">
    <el-tabs v-model="activeTab" class="track-plan-tabs">
      <el-tab-pane label="卫星参数" name="satelliteParams">
        <SatelliteParamsTab />
      </el-tab-pane>

      <el-tab-pane label="星部署轨控规划" name="orbitControl">
        <OrbitControlTab />
      </el-tab-pane>

      <el-tab-pane label="历史规划记录" name="historyPlan">
        <HistoryPlanTab />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'

import HistoryPlanTab from './tabs/HistoryPlanTab.vue'
import OrbitControlTab from './tabs/OrbitControlTab.vue'
import SatelliteParamsTab from './tabs/SatelliteParamsTab.vue'

const activeTab = ref('satelliteParams')
</script>

<style lang="scss" scoped>
.table-container {
  flex: 1;
  overflow: hidden;
  border-radius: 8px;
  background-color: var(--fill-dark);
  padding: 0 16px;

  .track-plan-tabs {
    height: 100%;
    display: flex;
    flex-direction: column;

    :deep(.el-tabs__header) {
      margin-bottom: 0;
      padding-top: 8px;
    }

    :deep(.el-tabs__content) {
      flex: 1;
      overflow: hidden;
      padding: 0;
    }

    :deep(.el-tab-pane) {
      height: 100%;
    }
  }
}
</style>
