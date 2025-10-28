<template>
    <div class="h-full">
      <div ref="searchRef">
        <Search />
      </div>
      <div :style="{ height: `calc(100% - ${height}px)` }">
        <Table />
      </div>
    </div>
  </template>
  
  <script setup lang="ts">
  import { useElementSize } from '@vueuse/core'
  
  import { onMounted, ref } from 'vue'
  
  import Search from './components/Search.vue'
  import Table from './components/Table.vue'
  
  const searchRef = ref<HTMLElement>()
  // 监听Search高度
  const { height } = useElementSize(searchRef)
  </script>
  
  <style scoped lang="scss"></style>
  