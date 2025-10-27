<template>
  <div class="project-list">
    <SearchBar />
    <ProjectTable />
    <CreateProjectDialog />
  </div>
</template>

<script setup lang="ts">
import { useUserStore } from '@common/store'

import { onMounted } from 'vue'

import CreateProjectDialog from './CreateProjectDialog.vue'
import ProjectTable from './ProjectTable.vue'
import SearchBar from './SearchBar.vue'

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
