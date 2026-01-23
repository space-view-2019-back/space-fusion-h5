<template>
  <router-view />
  <ExceedTooltip />
</template>

<script setup lang="ts">
import { ThemeEnum } from '@common/enums/ThemeEnum'

import { onMounted, onUnmounted } from 'vue'

import { isMobileDevice } from '@monorepo/utils'

import { useAppStore, useThemeStore } from '@/store'

import ExceedTooltip from './components/ExceedTooltip.vue'

const appStore = useAppStore()

appStore.setShowApplyCount(false)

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

onUnmounted(() => {
  appStore.setShowApplyCount(true)
})
</script>

<style lang="scss"></style>
