<template>
  <div class="device-management">
    <SearchBar />
    <DeviceTable />
    <DeviceDialog />
  </div>
</template>

<script setup lang="ts">
import DeviceDialog from './components/DeviceDialog.vue'
import DeviceTable from './components/DeviceTable.vue'
import SearchBar from './components/SearchBar.vue'
</script>

<style lang="scss" scoped>
.device-management {
  display: flex;
  flex-direction: column;
  height: 100%;
}
</style>

