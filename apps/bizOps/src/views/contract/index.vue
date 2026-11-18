<template>
  <div class="page">
    <SearchBar @search="handleSearch" />
    <div class="table-area">
      <ContractTable />
    </div>

    <div class="dialog-host">
      <CreateContractDialog />
      <ContractDraftDialog />
      <ImportContractDialog />
      <DingProcessDialog />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useUserStore } from '@common/store'

import { onMounted } from 'vue'

import eventbus from '@/utils/eventbus'

import ContractDraftDialog from './ContractDraftDialog.vue'
import ContractTable from './ContractTable.vue'
import CreateContractDialog from './CreateContractDialog.vue'
import DingProcessDialog from './DingProcessDialog.vue'
import ImportContractDialog from './ImportContractDialog.vue'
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
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.dialog-host {
  position: fixed;
  width: 0;
  height: 0;
  overflow: visible;
  z-index: 2000;
}
</style>
