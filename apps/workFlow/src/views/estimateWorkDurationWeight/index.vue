<template>
  <div class="flex h-full flex-col">
    <SearchBar />
    <div class="flex-1 overflow-hidden">
      <WeightTable />
    </div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount } from 'vue'

import { useUserStore } from '@/store'
import eventbus from '@/utils/eventbus'

import SearchBar from './components/SearchBar.vue'
import WeightTable from './components/WeightTable.vue'

const userStore = useUserStore()
userStore.getUserListAndMap()

onBeforeUnmount(() => {
  eventbus.$off('queryWeight')
  eventbus.$off('refreshWeightTable')
  eventbus.$off('openSaveDialog')
  eventbus.$off('triggerBatchDelete')
})
</script>

<style lang="scss" scoped></style>
