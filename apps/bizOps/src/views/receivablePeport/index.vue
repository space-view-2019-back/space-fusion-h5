<template>
  <div class="receivable-scheme-list">
    <SearchBar @search="handleSearch" />
    <ReceivableSchemeTable />
  </div>
</template>

<script setup lang="ts">
import { useUserStore } from '@common/store'

import { onMounted } from 'vue'

import eventbus from '@/utils/eventbus'

import ReceivableSchemeTable from './ReceivableSchemeTable.vue'
import SearchBar from './SearchBar.vue'

const handleSearch = (searchParams: Record<string, any>) => {
  eventbus.$emit('searchReceivableReportScheme', searchParams)
}

const userStore = useUserStore()

onMounted(() => {
  userStore.getUserListAndMap()
})
</script>

<style lang="scss" scoped>
.receivable-scheme-list {
  display: flex;
  flex-direction: column;
  height: 100%;
}
</style>
