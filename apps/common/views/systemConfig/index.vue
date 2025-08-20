<template>
  <div class="index-container">
    <SearchBar />
    <ConfigTable />
  </div>
</template>

<script setup lang="ts">
import ConfigTable from './components/ConfigTable.vue'
import SearchBar from './components/SearchBar.vue'
</script>

<style scoped lang="scss">
.index-container {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  height: 100%;
  gap: 8px;
}
</style>
