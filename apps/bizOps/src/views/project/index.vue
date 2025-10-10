<template>
  <div class="project-list">
    <SearchBar @search="handleSearch" />
    <ProjectTable />
    <CreateProjectDialog />
  </div>
</template>

<script setup lang="ts">
import { useUserStore } from '@common/store'

import { onMounted } from 'vue'

import eventbus from '@/utils/eventbus'

import CreateProjectDialog from './CreateProjectDialog.vue'
import ProjectTable from './ProjectTable.vue'
import SearchBar from './SearchBar.vue'

const handleSearch = (searchParams: Record<string, any>) => {
  eventbus.$emit('searchProject', searchParams)
}

const userStore = useUserStore()

onMounted(() => {
  userStore.getUserListAndMap()
})
</script>

<style lang="scss" scoped>
.project-list {
  display: flex;
  flex-direction: column;
  height: 100%;
}
</style>
