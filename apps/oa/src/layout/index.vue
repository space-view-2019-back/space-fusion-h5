<template>
  <div class="flex h-screen w-screen overflow-hidden" :class="[theme.theme]">
    <Sidebar v-show="sideBarVisible" />

    <el-config-provider :locale="zhCn" :size="size">
      <AppMain />
    </el-config-provider>
    <!-- WebSocket 消息推送 -->
    <!-- <MessagePusher /> -->
  </div>
</template>

<script setup lang="ts">
import 'dayjs/locale/zh-cn'
import zhCn from 'element-plus/es/locale/lang/zh-cn'

import { computed, onBeforeMount } from 'vue'

import { ElConfigProvider } from 'element-plus'

import { useAppStore, useThemeStore } from '@/store'

import AppMain from './components/AppMain/index.vue'
import Sidebar from './components/sidebar/index.vue'

const appStore = useAppStore()
// import MessagePusher from './components/MessagePusher.vue'

const theme = useThemeStore()
const sideBarVisible = computed(() => appStore.sideBarVisible)
onBeforeMount(() => {
  appStore.sideBarVisible = appStore.isMobile ? false : true
})

const size = computed(() => (theme.fontSize === '12px' ? 'default' : 'large'))
</script>
<style lang="scss" scoped>
.dark {
  background-color: var(--fill-dark);
}
</style>
