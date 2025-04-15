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

<style lang="scss">
@import url('https://cdn.jsdmirror.com/npm/misans-webfont/misans-style.css');

/* 全局应用字体 */
#app {
  font-display: swap;
  font-family: 'MiSans', sans-serif;
}
</style>
