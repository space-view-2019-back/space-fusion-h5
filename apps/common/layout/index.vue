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
import 'dayjs/locale/zh-cn'
import zhCn from 'element-plus/es/locale/lang/zh-cn'

import { computed, onBeforeMount } from 'vue'

import { ElConfigProvider, ElMessage, ElNotification } from 'element-plus'

import { WebSocket } from '@monorepo/ui'
import { sleep } from '@monorepo/utils'

import { useAppStore, useThemeStore } from '../store'
import AppMain from './components/AppMain/index.vue'
import Sidebar from './components/sidebar/index.vue'
import { useGlobalSocket } from './hooks/useGlobalSocket'

const { globalSocket, onWSMessage } = useGlobalSocket()

const appStore = useAppStore()

const theme = useThemeStore()
const sideBarVisible = computed(() => appStore.sideBarVisible)
onBeforeMount(() => {
  appStore.sideBarVisible = appStore.isMobile ? false : true
})

const size = computed(() => (theme.fontSize === '12px' ? 'default' : 'large'))

// const onWSMessage = async (msg: { content: string; type: number }) => {
//   if (msg?.type === 1) {
//     await sleep(1000)
//     ElMessage.success('权限发生变更，即将开始刷新页面')
//     await sleep(1000)
//     window.location.reload()
//   }

//   onGlobalWSMessage(msg)
// }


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
