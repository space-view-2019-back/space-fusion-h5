<template>
  <div class="role-definition">
    <SearchBar />
    <RoleTable />
    <RoleDialog />
  </div>
</template>

<script setup lang="ts">
import RoleDialog from './components/RoleDialog.vue'
import RoleTable from './components/RoleTable.vue'
import SearchBar from './components/SearchBar.vue'
</script>

<style lang="scss" scoped>
.role-definition {
  display: flex;
  flex-direction: column;
  height: 100%;
}
</style>
