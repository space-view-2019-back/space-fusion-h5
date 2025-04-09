<template>
  <router-view />
</template>

<script setup lang="ts">
import { onMounted } from 'vue'

import { isMobileDevice } from '@monorepo/utils'

import { useThemeStore } from '@/store/modules/theme'

import { useAppStore } from './store'

const appStore = useAppStore()

window.addEventListener('resize', () => {
  appStore.setIsMobile(isMobileDevice())
})

onMounted(() => {
  useThemeStore()
  appStore.setIsMobile(isMobileDevice())
})
</script>
