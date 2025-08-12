<template>
  <div class="flex h-screen w-screen overflow-hidden" :class="[theme.theme]">
    <Sidebar v-show="sideBarVisible" />

    <el-config-provider :locale="zhCn" :size="size">
      <AppMain />
    </el-config-provider>
    <!-- WebSocket 消息推送 -->
    <!-- <WebSocket
      page-name="[全局消息]"
      url="socket/global"
      hideUUID
      @on-w-s-message="onWSMessage"
    /> -->

    <!-- 全局的文本溢出提示 -->
    <ExceedTooltip />
  </div>
</template>

<script setup lang="ts">
import zhCn from 'element-plus/es/locale/lang/zh-cn'

import { computed, onBeforeMount } from 'vue'

import { ElConfigProvider, ElMessage } from 'element-plus'

// import { WebSocket } from '@monorepo/ui'

import ExceedTooltip from '@/components/ExceedTooltip.vue'

import { useAppStore, useThemeStore } from '@/store'

import AppMain from './components/AppMain/index.vue'
import Sidebar from './components/sidebar/index.vue'

const appStore = useAppStore()

const theme = useThemeStore()
const sideBarVisible = computed(() => appStore.sideBarVisible)
onBeforeMount(() => {
  appStore.sideBarVisible = appStore.isMobile ? false : true
})

const size = computed(() => (theme.fontSize === '12px' ? 'default' : 'large'))

const onWSMessage = (msg: { content: string; type: number }) => {
  if (msg.type === 1) {
    ElMessage.success('权限发生变更，开始刷新页面')
    setTimeout(() => {
      window.location.reload()
    }, 1000)
  }
}
</script>
<style lang="scss" scoped>
.dark {
  background-color: var(--fill-dark);
}
</style>
