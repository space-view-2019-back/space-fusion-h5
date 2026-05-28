<template>
  <div class="satellite-management-page">
    <SearchBar />
    <TableList />
  </div>

  <!-- TLE详情对话框 -->
  <TleDetailsDialog />

  <!-- 地影报告对话框 -->
  <EclipseReportDialog />

  <!-- 平根轨道图表对话框 -->
  <MeanOrbitChart />

  <!-- 轨道根数图对话框 -->
  <IntervalChartDialog />

  <!-- 卫星构型配置列表对话框 -->
  <SatelliteConfigurationListDialog />

  <!-- 平根轨道列表对话框 -->
  <ReferenceOrbitListDialog />

  <!-- 星间相对关系图对话框 -->
  <InterSatelliteRelationshipGraphDialog />

  <!-- 编辑卫星对话框 -->
  <EditSatelliteDialog />
</template>

<script setup lang="ts">
import { useUserStore } from '@common/store'

import { onMounted } from 'vue'

import { useAppStore } from '@/store'

import EclipseReportDialog from './components/EclipseReportDialog.vue'
import EditSatelliteDialog from './components/EditSatelliteDialog.vue'
import InterSatelliteRelationshipGraphDialog from './components/InterSatelliteRelationshipGraphDialog.vue'
import IntervalChartDialog from './components/IntervalChartDialog.vue'
import MeanOrbitChart from './components/MeanOrbitChart.vue'
import ReferenceOrbitListDialog from './components/ReferenceOrbitListDialog.vue'
import SatelliteConfigurationListDialog from './components/SatelliteConfigurationListDialog.vue'
import SearchBar from './components/SearchBar.vue'
import TableList from './components/TableList.vue'
import TleDetailsDialog from './components/TleDetailsDialog.vue'

const app = useAppStore()
const user = useUserStore()

onMounted(() => {
  app.getSatelliteGroup()
  user.getUserListAndMap()
})
</script>

<style lang="scss" scoped>
.satellite-management-page {
  display: flex;
  flex-direction: column;
  height: 100%;
  gap: 8px;
}
</style>
