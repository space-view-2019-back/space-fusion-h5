<template>
  <router-view />
</template>

<script setup lang="ts">
import { onMounted } from 'vue'

import { isMobileDevice } from '@monorepo/utils'

import { useThemeStore } from '@/store/modules/theme'

import { ThemeEnum } from './enums/ThemeEnum'
import { useAppStore } from './store'

const appStore = useAppStore()

window.addEventListener('resize', () => {
  appStore.setIsMobile(isMobileDevice())
})

// 禁止双指缩放
const preventZoom = (e: TouchEvent) => {
  if (e.touches.length > 1) {
    e.preventDefault()
  }
}

onMounted(() => {
  const themeStore = useThemeStore()
  if (isMobileDevice()) {
    themeStore.theme = ThemeEnum.LIGHT
  }
  appStore.setIsMobile(isMobileDevice())

  // 阻止双击放大
  document.addEventListener(
    'touchstart',
    (e: TouchEvent) => {
      if (e.touches.length > 1) {
        e.preventDefault()
      }
    },
    { passive: false }
  )

  // 阻止双指缩放
  document.addEventListener('touchmove', preventZoom, { passive: false })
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
