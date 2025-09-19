<template>
  <div class="flow-home">
    <SearchBar />
    <FlowTable />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

import FlowTable from './FlowTable.vue'
import SearchBar from './SearchBar.vue'
</script>

<style lang="scss" scoped>
.flow-home {
  display: flex;
  flex-direction: column;
  height: 100%;
  gap: 8px;
}
</style>
