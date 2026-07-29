<template>
  <div
    id="big-screen"
    v-loading="loading"
    element-loading-background="rgba(0, 0, 0, 0.5)"
  >
    <Nav />
    <Left />
    <Right />
    <EarthView id="earth-view" />
    <!-- 运控中心 -->
    <TransitInformation v-if="showTransitInformation" />
  </div>
</template>

<script setup lang="ts">
import { ThemeEnum } from '@common/enums/ThemeEnum'
import { useAppStore, useThemeStore } from '@common/store'

import {
  computed,
  nextTick,
  onBeforeMount,
  onBeforeUnmount,
  onMounted,
  ref,
} from 'vue'

import { useMonitorCenterStore } from '@/store/modules/monitorCenter'

import EarthView from './components/EarthView.vue'
import Left from './components/Left.vue'
import Nav from './components/Nav.vue'
import Right from './components/Right.vue'
import TransitInformation from './components/transitInformation/index.vue'
import { useSystemTime } from './hooks/useSystemTime'

const appStore = useAppStore()
const themeStore = useThemeStore()
// 保存当前主题，用于退出时恢复
const cacheTheme = themeStore.theme as ThemeEnum

onBeforeMount(() => {
  // 强制使用深色主题（watch 内部会自动触发 transitionTheme 动画）
  themeStore.changeTheme(ThemeEnum.DARK)
  themeStore.applyTheme(themeStore.theme === ThemeEnum.DARK)
})

onBeforeUnmount(() => {
  // 恢复原主题（watch 内部会自动触发 transitionTheme 动画）
  themeStore.changeTheme(cacheTheme || ThemeEnum.LIGHT)
  themeStore.applyTheme(themeStore.theme === ThemeEnum.DARK)
})

useSystemTime()
const monitorCenterStore = useMonitorCenterStore()
const showTransitInformation = computed(
  () => monitorCenterStore.showTransitInformation
)

const loading = ref(true)

onMounted(async () => {
  appStore.getSatelliteGroup()
  setTimeout(() => {
    nextTick(() => {
      loading.value = false
    })
  }, 1000)
})
</script>

<style lang="scss" scoped>
#big-screen,
#earth-view {
  height: 100vh;
  width: 100%;
  position: fixed;
  z-index: 2;
  top: 0;
  left: 0;
  overflow: hidden;
  :deep(.el-loading-spinner) {
    .el-icon-loading {
      font-size: 48px;
      color: var(--hud-cyan);
    }
    .el-loading-text {
      color: var(--hud-cyan);
    }
  }
}
</style>

<style lang="scss">
/* NEBULA HUD 设计系统：token / 关键帧 / reduced-motion 守护 */
@use './styles/hud-tokens.scss';
</style>
