<template>
  <div class="flex h-full w-full gap-[8px]">
    <PackageList @change="handlePackageListChange" />
    <DragSplit :selectedParams="selectedParams" />
    <!-- 卫星多选弹窗 -->
    <SatelliteMultiSelectDialog v-model="satelliteDialogVisible" />
  </div>
</template>

<script setup lang="ts">
import eventbus from '@common/utils/eventbus'

import { onBeforeUnmount, onMounted, ref } from 'vue'

import { useAppStore } from '@/store'
import { multipleRealTimeTelemetryStore } from '@/store/modules/multipleRealTimeTelemetry'

import DragSplit from './components/DragSplit.vue'
import PackageList from './components/PackageList.vue'
import SatelliteMultiSelectDialog from './components/SatelliteMultiSelectDialog.vue'

const app = useAppStore()
const AITStore = multipleRealTimeTelemetryStore()
// 存储选中的参数列表
const selectedParams = ref<string[]>([])

// 卫星多选弹窗可见性
const satelliteDialogVisible = ref(false)

// 处理 PackageList 选中变化
const handlePackageListChange = (params: string[]) => {
  console.log('父组件接收到选中的参数:', params)
  selectedParams.value = params
}

// 打开卫星多选弹窗
const openSatelliteDialog = () => {
  satelliteDialogVisible.value = true
}

onMounted(() => {
  // 获取卫星组
  app.getSatelliteGroup()
  // 设置导航栏可见
  app.setConstellationPageHeaderVisible(true)

  // 设置卫星多选
  app.setSatelliteMultiSelect(true)
  app.setSatelliteMultiSelectModal(true)

  // 监听打开卫星多选弹窗事件
  eventbus.$on('showSatelliteMultiSelectModal', openSatelliteDialog)
})

onBeforeUnmount(() => {
  // 设置导航栏可见
  app.setConstellationPageHeaderVisible(false)
  // 设置卫星多选
  app.setSatelliteMultiSelect(false)
  app.setSatelliteMultiSelectModal(false)
  // 清空已选的包参数
  AITStore.setSelectedPackages([])
  // 取消监听事件
  eventbus.$off('showSatelliteMultiSelectModal')
})
</script>

<style scoped lang="scss"></style>
