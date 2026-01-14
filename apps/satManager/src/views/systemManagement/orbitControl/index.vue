<template>
  <div class="h-full">
    <div ref="searchRef">
      <Search @search="onSearch" />
    </div>

    <div class="mt-[10px] h-[calc(100%-20px)]">
      <Table ref="tableRef" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

import Search from './components/Search.vue'
import Table from './components/Table.vue'

const tableRef = ref()

const onSearch = (params: any) => {
  tableRef.value?.handleSearch(params)
}
</script>

<style scoped></style>
