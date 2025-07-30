<template>
  <div class="h-full w-full overflow-hidden" v-loading="pageLoading">
    <!-- 首页 -->
    <FlowHome v-if="isFlowHome" />

    <!-- 流程图页：分支结构 -->
    <div class="flow-main" v-if="!isFlowHome">
      <FlowDrawer />
      <ScalableFlowchart />
    </div>

    <!-- 流程图页：功能按钮和辅助信息 -->
    <FlowTools v-if="!isFlowHome" @go-flow-home="goFlowHome" />
    <!-- 创建流程对话框 -->
    <CreateFlowDialog />
    <!-- 关联流程的流程列表对话框 -->
    <JoinFlowNodeDialog />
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
  const { success, info } = await getUnWageListApi(params)
  if (success) {
    workFlowStore.setUnWageList(info)
  }
}

/**
 * 获取型号级联
 */
async function getModelCascader() {
  const { success, info } = await modeListApi()
  if (success) {
    workFlowStore.setStyleList(info)
  }
}

/**
 * 获取可选列表
 */
const { getOptions, getAllUser } = useOptions()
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
  await getUnWageList()
  await getOptions('USER_GROUP_LIST')
  await getModelCascader()
  await getOptions('ROLE_LIST')
  await getOptions('NODE_DELAY_LIST')
  await getOptions('SYSTEM_LIST')
  await getAllUser()
  pageLoading.value = false
})

onBeforeUnmount(() => {
  eventbus.$off('goWorkFlow')
  workFlowStore.$reset()
  workFlowStore.setStatusInfo('')
})
</script>
