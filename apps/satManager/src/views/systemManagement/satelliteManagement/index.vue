<template>
  <div class="satellite-management-page">
    <SearchBar :satellite-cascader="authedSatelliteCascader" />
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
  <SatelliteConfigurationListDialog
    :satellite-cascader="authedSatelliteCascader"
  />

  <!-- 平根轨道列表对话框 -->
  <ReferenceOrbitListDialog :satellite-cascader="authedSatelliteCascader" />

  <!-- 星间相对关系图对话框 -->
  <InterSatelliteRelationshipGraphDialog
    :satellite-cascader="authedSatelliteCascader"
  />

  <!-- 编辑卫星对话框 -->
  <EditSatelliteDialog />
</template>

<script setup lang="ts">
import { queryAuthedSatelliteGroup } from '@common/api/sat-basic/UserModel'
import { useUserStore } from '@common/store'

import { onMounted, ref } from 'vue'

import { useRoute } from 'vue-router'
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
const route = useRoute()
const authedSatelliteCascader = ref<any[]>([])

const loadAuthedSatelliteCascader = async () => {
  try {
    const menuId = route.meta.id as string
    const res = await queryAuthedSatelliteGroup(menuId, undefined, true)
    if (res?.info) {
      const data = res.info
      authedSatelliteCascader.value = Object.keys(data).map((i) => ({
        label: i,
        key: i,
        value: data[i][0]?.constellationId || i,
        cIds: data[i].map((j) => j.id),
        children: data[i].map((j) => ({
          label: j.cnName,
          key: `${j.cnName}@${j.id}`,
          value: j.id,
          id: j.id,
        })),
      }))
      return
    }
  } catch (error) {
    // Ignore and fallback to app store data
  }

  authedSatelliteCascader.value = app.satelliteGroupCascader
}

onMounted(() => {
  app.getSatelliteGroup()
  user.getUserListAndMap()
  loadAuthedSatelliteCascader()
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
