<template>
  <div class="page">
    <SearchBar />

    <div class="table-area">
      <ProjectTable />
    </div>
    <CreateProjectDialog />
    <ImportProjectDialog />
  </div>
</template>

<script setup lang="ts">
import { useUserStore } from '@common/store'

import { onMounted } from 'vue'

import CreateProjectDialog from './CreateProjectDialog.vue'
import ImportProjectDialog from './ImportProjectDialog.vue'
import ProjectTable from './ProjectTable.vue'
import SearchBar from './SearchBar.vue'

const userStore = useUserStore()

onMounted(() => {
  userStore.getUserListAndMap()
  userStore.getDeptList()
})
</script>

<style lang="scss" scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  color: var(--text-primary);
  font-family: 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.table-area {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
</style>
