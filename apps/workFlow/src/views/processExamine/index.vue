<template>
  <div class="flex h-full flex-col">
    <Search />
    <div class="flex-1">
      <NodeTable />
    </div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

import { useUserStore } from '@/store'
import eventbus from '@/utils/eventbus'

import NodeTable from './components/NodeTable.vue'
import Search from './components/Search.vue'

const userStore = useUserStore()
userStore.getUserListAndMap()

onBeforeUnmount(() => {
  eventbus.$off('changeParams')
})
</script>
<style lang="scss" scoped></style>
