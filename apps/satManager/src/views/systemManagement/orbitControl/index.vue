<template>
  <div class="h-full">
    <div ref="searchRef">
      <Search @search="onSearch" />
    </div>

    <div class="h-[calc(100%-20px)] mt-[10px]">
      <Table ref="tableRef" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useElementSize } from '@vueuse/core'

import { onMounted, ref } from 'vue'

import Search from './components/Search.vue'
import Table from './components/Table.vue'

const searchRef = ref<HTMLElement>()
const tableRef = ref()

// 监听Search高度，用于动态计算Table高度
const { height } = useElementSize(searchRef)

const onSearch = (params: any) => {
  tableRef.value?.handleSearch(params)
}

onMounted(() => {
  // Search component will trigger initial search via its auto-refresh/mounted logic if configured,
  // or we can trigger it here manually if needed.
  // Based on Search.vue logic, it has a timer that calls onSearch, which emits 'search'.
})
</script>

<style scoped></style>
