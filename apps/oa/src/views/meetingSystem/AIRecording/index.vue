<template>
  <div class="flex h-full flex-col overflow-hidden">
    <SearchRecordBar v-model:searchForm="searchForm" />
    <RecordList :search-form="searchForm" />
    <RecordDialog />
    <!-- <RecordingDialog /> -->
    <RecordingDialog2 />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

import RecordDialog from './components/RecordDialog.vue'
import RecordingDialog2 from './components/RecordingDialog2.vue'
// import RecordingDialog from './components/RecordingDialog.vue'
import RecordList from './components/RecordList.vue'
import SearchRecordBar from './components/SearchRecordBar.vue'

/**
 * 搜索条件
 */
const searchForm = ref<{
  name: string
  date: string[]
}>({
  name: '',
  date: [],
})
</script>

<style lang="scss" scoped>
.room-management-search-table {
  border: 1px solid var(--border-dark);
  border-top: 0;
}

.scroller {
  height: 100%;
  width: 100%;
}
</style>
