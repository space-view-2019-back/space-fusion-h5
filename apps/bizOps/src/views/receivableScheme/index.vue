<template>
  <div class="receivable-scheme-list">
    <SearchBar @search="handleSearch" />
    <ReceivableSchemeTable />
    <CreateReceivableSchemeDialog />
  </div>
</template>

<script setup lang="ts">
import { useUserStore } from '@common/store'

import { onMounted } from 'vue'

import eventbus from '@/utils/eventbus'

import CreateReceivableSchemeDialog from './CreateReceivableSchemeDialog.vue'
import ReceivableSchemeTable from './ReceivableSchemeTable.vue'
import SearchBar from './SearchBar.vue'

const handleSearch = (searchParams: Record<string, any>) => {
  eventbus.$emit('searchReceivableScheme', searchParams)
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
