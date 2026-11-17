<template>
  <div class="page">
    <SearchBar @search="handleSearch" />

    <div class="table-area">
      <ContractTable />
    </div>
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
.page {
  display: flex;
  flex-direction: column;
  gap: 10px;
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
