<template>
  <div class="h-full w-full !overflow-y-auto">
    <h1 class="my-8 text-center text-4xl text-(--text-primary)">
      卫星运管系统首页
    </h1>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'

import { useAppStore } from '@/store'

const appStore = useAppStore()
appStore.getSatelliteGroup()

appStore.setConstellationPageHeaderVisible(false)
</script>
