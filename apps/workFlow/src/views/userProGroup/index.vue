<template>
  <div class="flex h-full flex-col">
    <SearchBar />
    <div class="flex-1 overflow-hidden">
      <UserTable />
    </div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount } from 'vue'

import { useUserStore } from '@/store'
import eventbus from '@/utils/eventbus'

import SearchBar from './components/SearchBar.vue'
import UserTable from './components/UserTable.vue'

const userStore = useUserStore()
userStore.getUserListAndMap()

onBeforeUnmount(() => {
  eventbus.$off('queryUserTechGroup')
  eventbus.$off('openSaveDialog')
  eventbus.$off('openBatchUpdateDialog')
  eventbus.$off('triggerBatchDelete')
})
</script>

<style lang="scss" scoped></style>
