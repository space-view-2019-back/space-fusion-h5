<template>
  <div class="imaging-task-container">
    <EarthView />
    <TargetSelectAnalysis />
  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'

import { onBeforeUnmount, onMounted } from 'vue'

import EarthView from './components/EarthView.vue'
import TargetSelectAnalysis from './components/TargetSelectAnalysis.vue'

const appStore = useAppStore()

onMounted(async () => {
  appStore.getSatelliteGroup()
  appStore.setConstellationPageHeaderVisible(true)
})

onBeforeUnmount(() => {
  appStore.setConstellationPageHeaderVisible(false)
})
</script>

<style lang="scss" scoped>
@import 'vue-cesium/dist/index.css';

.imaging-task-container {
  position: relative;
  width: 100%;
  height: 100% !important;
}
</style>
