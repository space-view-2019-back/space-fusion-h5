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
const cacheTheme = localStorage.getItem('theme')

onBeforeMount(() => {
  themeStore.changeTheme(ThemeEnum.DARK)
})

onBeforeUnmount(() => {
  themeStore.changeTheme(cacheTheme as ThemeEnum)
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
      color: #6dffe9;
    }
    .el-loading-text {
      color: #6dffe9;
    }
  }
}
</style>
