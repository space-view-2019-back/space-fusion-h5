<template>
  <div
    id="big-screen"
    v-loading="loading"
    element-loading-spinner="el-icon-loading"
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
import { computed, nextTick, onMounted, ref } from 'vue'

import { useMonitorCenterStore } from '@/store/modules/monitorCenter'

import EarthView from './components/EarthView.vue'
import Left from './components/Left.vue'
import Nav from './components/Nav.vue'
import Right from './components/Right.vue'
import TransitInformation from './components/transitInformation/index.vue'

// TODO: 需要实现 getUserSubscribeList 方法
// import SubscribeModel from '@/api/sat-basic/SubscribeModel'

const monitorCenterStore = useMonitorCenterStore()
const showTransitInformation = computed(
  () => monitorCenterStore.showTransitInformation
)

const loading = ref(true)
const subscribeSatelliteIds = ref<string[]>([])

// TODO: 需要实现获取用户订阅列表的方法
// const getUserSubscribeList = async () => {
//   try {
//     const res = await SubscribeModel.getUserSubscribeList()
//     if (res.status) {
//       subscribeSatelliteIds.value = res.info || []
//     }
//   } catch (error) {
//     console.error(error)
//   }
// }

onMounted(async () => {
  // await getUserSubscribeList()
  setTimeout(() => {
    nextTick(() => {
      loading.value = false
    })
  }, 2000)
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
