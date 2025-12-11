<template>
  <div class="flex h-full flex-col gap-[8px]">
    <SearchBar />

    <Table />
  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'

import { onBeforeUnmount, onMounted } from 'vue'

import SearchBar from './components/SearchBar.vue'
import Table from './components/Table.vue'

const appStore = useAppStore()

onMounted(async () => {
  appStore.getSatelliteGroup()
  appStore.setConstellationPageHeaderVisible(true)
})

onBeforeUnmount(() => {
  appStore.setConstellationPageHeaderVisible(false)
})
</script>

<style scoped lang="scss"></style>
