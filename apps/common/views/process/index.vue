<template>
  <div class="process-container">
    <!-- 首页 -->
    <template v-if="isFlowHome">
      <FlowHome />
    </template>

    <template v-else>
      <!-- 流程图页：分支结构 -->
      <div class="process-chart">
        <FlowDrawer />
        <flowChart />
      </div>
      <!-- 流程图页：功能按钮和辅助信息 -->
      <FlowTools v-if="!isFlowHome" @go-flow-home="goFlowHome" />
    </template>

    <!-- 创建流程对话框 -->
    <CreateFlowDialog />
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

import { useProcessStore, useUserStore } from '../../store'
import eventbus from '../../utils/eventbus'
import FlowDrawer from './drawer/index.vue'
import FlowTools from './flowChart/FlowTools.vue'
import flowChart from './flowChart/index.vue'
import CreateFlowDialog from './flowHome/CreateFlowDialog.vue'
import FlowHome from './flowHome/index.vue'

const processStore = useProcessStore()
const userStore = useUserStore()
const isFlowHome = ref<boolean>(true)

const goFlowHome = () => {
  isFlowHome.value = true
}

/**
 * 获取可选列表
 */
onMounted(async () => {
  userStore.getUserListAndMap()

  eventbus.$on('goProcessDesign', (processInfo: any) => {
    isFlowHome.value = false
    processStore.setProcessInfo(processInfo)
  })
})

onBeforeUnmount(() => {
  eventbus.$off('goProcessDesign')
  processStore.$reset()
})
</script>
<style lang="scss" scoped>
.process-container {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  .process-chart {
    position: relative;
    width: 100%;
    height: 100%;
    overflow: auto;
  }
}
</style>
