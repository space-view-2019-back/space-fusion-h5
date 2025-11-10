<template>
  <div class="subsystem-management">
    <SearchBar />
    <SubsystemTable />
    <SubsystemDialog />
  </div>
</template>

<script setup lang="ts">
import SearchBar from './components/SearchBar.vue'
import SubsystemDialog from './components/SubsystemDialog.vue'
import SubsystemTable from './components/SubsystemTable.vue'
</script>

<style lang="scss" scoped>
.subsystem-management {
  display: flex;
  flex-direction: column;
  height: 100%;
}
</style>
