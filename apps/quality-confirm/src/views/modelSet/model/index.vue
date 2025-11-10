<template>
  <div class="model-management">
    <SearchBar />
    <ModelTable />
    <ModelDialog />
  </div>
</template>

<script setup lang="ts">
import ModelDialog from './components/ModelDialog.vue'
import ModelTable from './components/ModelTable.vue'
import SearchBar from './components/SearchBar.vue'
</script>

<style lang="scss" scoped>
.model-management {
  display: flex;
  flex-direction: column;
  height: 100%;
}
</style>
