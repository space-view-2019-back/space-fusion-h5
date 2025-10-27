<template>
  <router-view />
</template>

<script setup lang="ts">
import { useDocumentVisibility } from '@vueuse/core'

import { onMounted, watch } from 'vue'

import { isMobileDevice } from '@monorepo/utils'

import { useThemeStore } from '@/store/modules/theme'

import { ThemeEnum } from './enums/ThemeEnum'

// 页面可见性状态
const visibility = useDocumentVisibility()

// 监听页面可见性变化
watch(visibility, (currentVisibility) => {
  if (currentVisibility === 'visible') {
    handleVisibilityChange()
  }
})

/**
 * 处理页面可见性变化
 * @description 当页面变为可见时，检查URL参数，只有在有重定向参数时才执行重定向逻辑
 */
const handleVisibilityChange = async () => {
  const urlParams = new URLSearchParams(window.location.search)
  const redirectUrl = urlParams.get('redirect')
  const isLogout = urlParams.get('isLogout')
  const systemId = urlParams.get('systemId') || ''

  // 只有在有重定向参数且不是登出状态时才执行重定向逻辑
  if (!redirectUrl || !systemId || isLogout) {
    return
  }

  // 动态导入处理函数，避免循环依赖
  const { handleRedirect, handleUserRouting } = await import('@/utils/routing')
  const { getToken } = await import('@monorepo/auth')

  if (getToken()) {
    handleRedirect(redirectUrl, systemId)
  } else {
    await handleUserRouting()
  }
}

onMounted(() => {
  const themeStore = useThemeStore()

  if (isMobileDevice()) {
    themeStore.theme = ThemeEnum.LIGHT
  }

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

// 禁止双指缩放
const preventZoom = (e: TouchEvent) => {
  if (e.touches.length > 1) {
    e.preventDefault()
  }
}
</script>
<style lang="scss"></style>
