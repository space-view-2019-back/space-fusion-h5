<template>
  <div class="flex h-full w-full gap-[8px]">
    <PackageList @change="handlePackageListChange" />
    <DragSplit :selectedParams="selectedParams" />
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { useAppStore } from '@/store'
import { multipleRealTimeTelemetryStore } from '@/store/modules/multipleRealTimeTelemetry'

import DragSplit from './components/DragSplit.vue'
import PackageList from './components/PackageList.vue'

const app = useAppStore()
const AITStore = multipleRealTimeTelemetryStore()
// 存储选中的参数列表
const selectedParams = ref<string[]>([])

// 处理 PackageList 选中变化
const handlePackageListChange = (params: string[]) => {
  console.log('父组件接收到选中的参数:', params)
  selectedParams.value = params
}

onMounted(() => {
  // 获取卫星组
  app.getSatelliteGroup()
  // 设置导航栏可见
  app.setConstellationPageHeaderVisible(false)

  // 设置卫星多选
  app.setSatelliteMultiSelect(false)
})

onBeforeUnmount(() => {
  // 设置导航栏可见
  app.setConstellationPageHeaderVisible(false)
  // 设置卫星多选
  app.setSatelliteMultiSelect(false)
  // 清空已选的包参数
  AITStore.setSelectedPackages([])
})
</script>

<style scoped lang="scss"></style>
