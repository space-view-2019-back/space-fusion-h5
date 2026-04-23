<template>
  <div class="contract-list">
    <SearchBar @search="handleSearch" />
    <ContractTable />
    <CreateContractDialog />
    <ContractDraftDialog />
    <DingProcessDialog />
  </div>
</template>

<script setup lang="ts">
import { useUserStore } from '@common/store'

import { onMounted } from 'vue'

import eventbus from '@/utils/eventbus'

import ContractTable from './ContractTable.vue'
import ContractDraftDialog from './ContractDraftDialog.vue'
import CreateContractDialog from './CreateContractDialog.vue'
import DingProcessDialog from './DingProcessDialog.vue'
import SearchBar from './SearchBar.vue'

const handleSearch = (searchParams: Record<string, any>) => {
  eventbus.$emit('searchContract', searchParams)
}

const userStore = useUserStore()

onMounted(() => {
  userStore.getUserListAndMap()
})
</script>

<style lang="scss" scoped>
.contract-list {
  display: flex;
  flex-direction: column;
  height: 100%;
}
</style>
