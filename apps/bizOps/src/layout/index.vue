<template>
  <div class="layout-container" :class="[theme.theme]">
    <Sidebar />

    <el-config-provider :locale="zhCn" :size="size">
      <AppMain />
    </el-config-provider>

    <!-- WebSocket 消息推送 -->
    <WebSocket
      page-name="[全局消息]"
      url="socket/global"
      hideUUID
      @on-w-s-message="onWSMessage"
    />
  </div>
</template>

<script setup lang="ts">
import AppMain from '@common/layout/components/AppMain/index.vue'
import { useGlobalSocket } from '@common/layout/hooks/useGlobalSocket'
import 'dayjs/locale/zh-cn'
import zhCn from 'element-plus/es/locale/lang/zh-cn'

import { computed, onBeforeMount } from 'vue'

import { ElConfigProvider } from 'element-plus'

import { WebSocket } from '@monorepo/ui'

import { useAppStore, useThemeStore } from '@/store'

import Sidebar from './components/sidebar/index.vue'

const { onWSMessage } = useGlobalSocket()

const appStore = useAppStore()
const theme = useThemeStore()

const size = computed(() => (theme.fontSize === '12px' ? 'default' : 'large'))

onBeforeMount(() => {
  appStore.sideBarVisible = appStore.isMobile ? false : true
})
</script>

<style lang="scss" scoped>
.layout-container {
  display: flex;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
  /* 为侧边栏离场绝对定位提供参照，避免离场瞬间露出底色 */
  position: relative;
}
</style>
