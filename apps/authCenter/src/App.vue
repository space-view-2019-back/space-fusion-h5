<template>
  <router-view />
</template>

<script setup lang="ts">
import { onMounted } from 'vue'

import { useThemeStore } from '@/store/modules/theme'

onMounted(() => {
  useThemeStore()
})
</script>
