<template>
  <div class="project-list">
    <SearchBar />
    <ProjectTable />
    <CreateProjectDialog />
  </div>
</template>

<script setup lang="ts">
import { PROJECT_DICT_LABELS } from '@bizOps/constants/projectEnums'
import { useUserStore } from '@common/store'

import { onMounted } from 'vue'

import { useCustomDictStore } from '@/store'

import CreateProjectDialog from './CreateProjectDialog.vue'
import ProjectTable from './ProjectTable.vue'
import SearchBar from './SearchBar.vue'

const userStore = useUserStore()
const customDictStore = useCustomDictStore()

onMounted(() => {
  userStore.getUserListAndMap()
  customDictStore.loadCustomDictList(PROJECT_DICT_LABELS)
})
</script>

<style lang="scss" scoped>
.project-list {
  display: flex;
  flex-direction: column;
  height: 100%;
}
</style>
