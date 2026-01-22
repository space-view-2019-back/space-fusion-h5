<template>
  <div class="telemetry-parameter relative">
    <div class="h-[40px] w-full">
      <Tabs
        v-model="RTTStore.currentTab"
        :value="RTTStore.currentTab"
        @tab-change="updateValue"
        @tab-remove="removeParamFun"
      >
        <TabPane
          v-for="item in paramGroup"
          :key="item.v"
          :label="item.l"
          :name="item.v"
          :customClose="item.l != '本圈报警'"
          @remove="removeParamFun"
        />
      </Tabs>
    </div>
    <Table :tableHeight="tableHeight" :tableWidth="tableWidth" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

import { TabPane, Tabs } from '@monorepo/ui'

import { useRealTimeTelemetryStore } from '@/store'
import Emits from '@/utils/eventbus'

import { useSatelliteParam } from '../hooks/index'
import Table from './Table.vue'

const props = defineProps({
  tableHeight: {
    type: Number,
    default: 0,
  },
  tableWidth: {
    type: Number,
    default: 0,
  },
})

const RTTStore = useRealTimeTelemetryStore()

// 遥测包-参数
const { satelliteParamList, removeParam, setCheckAll } = useSatelliteParam()

const updateValue = (tab: any) => {
  const currentItem = paramGroup.value.find((i) => i.v == tab)
  if (currentItem) {
    // 只需要设置 currentTab，packType 会通过 Table.vue 中的 watch 自动同步
    RTTStore.setPackType(currentItem.type)
    RTTStore.setCurrentTab(tab)
  }
}

// 已选参数
const paramGroup = computed(() => {
  return RTTStore.packNodeItems
})

Emits.$on('removePackNodeItem', (tab: string) => {
  const item = RTTStore.packNodeItems.find((i) => i.v == tab)
  if (!item) {
    return
  }
  RTTStore.packNodeItems.splice(
    RTTStore.packNodeItems.findIndex((i) => i.v == tab),
    1
  )

  if (tab == RTTStore.currentTab) {
    RTTStore.setPackType(RTTStore.packNodeItems[0].type)
    RTTStore.setCurrentTab(RTTStore.packNodeItems[0].v)
  }
})

// 删除参数
const removeParamFun = (key: any) => {
  const item = RTTStore.packNodeItems.find((i) => i.l == key)
  if (!item) {
    return
  }

  item.check = false
  RTTStore.removeSelectParam(item.v)
  if (item.l.indexOf(RTTStore.paramTitle) > -1) {
    RTTStore.setSpanParamsName('')
    RTTStore.setSpanParams([])
    return
  }

  // 移除后，选中第一个
  if (item.v == RTTStore.currentTab) {
    RTTStore.setPackType(RTTStore.packNodeItems[0].type)
    RTTStore.setCurrentTab(RTTStore.packNodeItems[0].v)
  }

  RTTStore.delPackNodes(item.v)
  removeParam(item)
}

// 展开已选参数
const expandPackList = () => {
  RTTStore.setExpandPackList(!RTTStore.expandPackList)
}
</script>

<style scoped lang="scss">
:deep(.el-tabs__header) {
  margin-bottom: 0;
}
.telemetry-parameter {
  background: var(--fill-base) !important;

  :deep(.show-pack-list-icon) {
    &:hover {
      use {
        fill: var(--text-placeholder) !important;
      }
    }
  }

  .pack-container {
    background: var(--bg-page) !important;
    border-bottom: 1px solid var(--border-dark);
  }
}
</style>
