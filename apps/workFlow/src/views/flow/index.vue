<template>
  <div class="relative h-full w-full overflow-hidden" v-loading="pageLoading">
    <!-- 首页 -->
    <template v-if="isFlowHome">
      <FlowHome />
    </template>

    <template v-else>
      <!-- 流程图页：分支结构 -->
      <div class="flow-main">
        <FlowDrawer />
        <ScalableFlowchart />
      </div>
      <!-- 流程图页：功能按钮和辅助信息 -->
      <FlowTools @go-flow-home="goFlowHome" />
      <!-- 关联流程的流程列表对话框 -->
      <JoinFlowNodeDialog />
    </template>

    <!-- 创建流程对话框 -->
    <CreateFlowDialog />
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, onUnmounted, ref } from 'vue'

import { getUnWageListApi } from '@/api/basic'
import { SaveOrUpdateResult } from '@/api/process/types'
import { modeListApi } from '@/api/work'
import { useUserStore, useWorkFlowStore } from '@/store'
import eventbus from '@/utils/eventbus'
import FlowDrawer from '@/views/flow/drawer/index.vue'

import JoinFlowNodeDialog from './drawer/JoinFlowNodeDialog.vue'
import CreateFlowDialog from './flowHome/CreateFlowDialog.vue'
import FlowHome from './flowHome/index.vue'
import FlowTools from './flowMain/FlowTools.vue'
import ScalableFlowchart from './flowMain/index.vue'
import { useOptions } from './hooks/useOptionsList'

const workFlowStore = useWorkFlowStore()
const userStore = useUserStore()
const isFlowHome = ref<boolean>(true)

const goFlowHome = () => {
  isFlowHome.value = true
}

/**
 * 获取所有节日
 */
const getUnWageList = async () => {
  const params = {
    startDate: '2023-01-01',
    endDate: '2050-01-01',
  }
  const { status, info } = await getUnWageListApi(params)
  if (status) {
    workFlowStore.setUnWageList(info)
  }
}

/**
 * 获取型号级联
 */
async function getModelCascader() {
  const { status, info } = await modeListApi()
  if (status) {
    workFlowStore.setStyleList(info)
  }
}

/**
 * 获取可选列表
 */
const { getOptions } = useOptions()
const pageLoading = ref(false)
onMounted(async () => {
  workFlowStore.setStatusInfo('流程总览')

  eventbus.$on('goWorkFlow', (config: SaveOrUpdateResult) => {
    isFlowHome.value = false
    workFlowStore.setDefaultConfig(config)
    // initScroll()
  })
  pageLoading.value = true
  userStore.getUserListAndMap()
  // 获取法定节假日映射
  await getUnWageList()
  // 专业组列表 控制组、轨道组...
  await getOptions('USER_GROUP_LIST')
  // 获取型号列表
  await getModelCascader()
  // 节点延迟列表
  await getOptions('NODE_DELAY_LIST')
  // 获取系统列表
  await getOptions('SYSTEM_LIST')
  pageLoading.value = false
})

onBeforeUnmount(() => {
  eventbus.$off('goWorkFlow')
  // workFlowStore.$reset()
  workFlowStore.setStatusInfo('')
})
</script>
<style lang="scss" scoped>
.flow-main {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: auto;
}
</style>
