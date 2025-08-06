<template>
  <div class="flex h-full flex-col">
    <!-- 搜索框 -->
    <SearchBar />
    <!-- 已配置流程 -->
    <FlowTable />
  </div>
</template>

<script setup lang="ts">
import FlowTable from './FlowTable.vue'
import SearchBar from './SearchBar.vue'
</script>
