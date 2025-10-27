<template>
  <div class="planning-tracking-list">
    <SearchBar @search="handleSearch" />
    <PlanningTrackingTable />
    <CreatePlanningTrackingDialog />
  </div>
</template>

<script setup lang="ts">
import { useUserStore } from '@common/store'

import { onMounted } from 'vue'

import eventbus from '@/utils/eventbus'

import CreatePlanningTrackingDialog from './CreatePlanningTrackingDialog.vue'
import PlanningTrackingTable from './PlanningTrackingTable.vue'
import SearchBar from './SearchBar.vue'

const handleSearch = (searchParams: Record<string, any>) => {
  eventbus.$emit('searchPlanningTracking', searchParams)
}

const userStore = useUserStore()

onMounted(() => {
  userStore.getUserListAndMap()
})
</script>

<style lang="scss" scoped>
.planning-tracking-list {
  display: flex;
  flex-direction: column;
  height: 100%;
}
</style>
