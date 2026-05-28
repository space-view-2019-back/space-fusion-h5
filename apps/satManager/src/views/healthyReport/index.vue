<template>
  <div class="healthy-report-page h-full w-full bg-(--bg-page)">
    <ReportPlanSearch @search="handleSearch" />
    <ReportPlanTable :search-params="searchParams" />
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, reactive } from 'vue'

import { useAppStore } from '@/store'

import ReportPlanSearch from './components/ReportPlanSearch.vue'
import ReportPlanTable from './components/ReportPlanTable.vue'
import type { ReportPlanSearchParams } from './types'

const app = useAppStore()

const searchParams = reactive<ReportPlanSearchParams>({
  reportName: undefined,
  satelliteId: [],
  creator: undefined,
  params: [],
  statPeriod: undefined,
  usageRange: undefined,
  startTime: undefined,
  endTime: undefined,
})

const handleSearch = (params: ReportPlanSearchParams) => {
  Object.assign(searchParams, params)
}

onMounted(() => {
  app.getSatelliteGroup()
  app.setConstellationPageHeaderVisible(false)
})

onBeforeUnmount(() => {
  app.setConstellationPageHeaderVisible(false)
})
</script>

<style scoped lang="scss">
.healthy-report-page {
  display: flex;
  flex-direction: column;
}
</style>
