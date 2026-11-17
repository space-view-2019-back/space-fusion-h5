<template>
  <div class="dictionary-config">
    <SearchBar />
    <div class="dictionary-config__body">
      <DictionaryTable />
    </div>
    <CreateDictDialog />
  </div>
</template>

<script setup lang="ts">
import CreateDictDialog from './CreateDictDialog.vue'
import DictionaryTable from './DictionaryTable.vue'
import SearchBar from './SearchBar.vue'
</script>

<style lang="scss" scoped>
.dictionary-config {
  display: flex;
  flex-direction: column;
  height: 100%;
  gap: 12px;
  overflow: hidden;
}

.dictionary-config__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
  padding: 12px 16px 8px;
  border-radius: 8px;
  background: var(--fill-base, #fff);
}
</style>
