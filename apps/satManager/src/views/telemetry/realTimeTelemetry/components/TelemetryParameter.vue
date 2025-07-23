<template>
  <div class="telemetry-parameter relative">
    <div class="w-[calc(100%-28px)]">
      <Tabs
        v-model="RTTStore.currentTab"
        @tab-change="updateValue"
        @tab-remove="removeParamFun"
      >
        <!-- 已选遥测包 -->
        <!-- :closable="-->

        <TabPane
          v-for="item in paramGroup"
          :key="item.v"
          :label="item.l"
          :name="item.v"
          :customClose="item.l != '本圈报警'"
          @remove="removeParamFun"
        ></TabPane>

        <!-- 全部遥测包 -->
        <div class="mt-[12px] px-[12px]">
          <ConstellationParam
            :checkboxList="satelliteParamList"
            :setCheckAll="setCheckAll"
          />
        </div>
      </Tabs>

      <div
        class="show-pack-list-icon absolute top-0 right-0 z-[999] flex h-[40px] w-[28px] cursor-pointer items-center justify-center border-b border-(--border-dark) transition-all"
        @click="expandPackList"
      >
        <span
          class="transition-all"
          :class="{
            'rotate-180': RTTStore.expandPackList,
          }"
        >
          <svg-icon
            icon-class="向下1"
            size="14px"
            color="var(--icon-regular)"
          />
        </span>
      </div>
    </div>
    <Table :tableHeight="tableHeight" :tableWidth="tableWidth" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

import {
  Button,
  Cascader,
  Checkbox,
  Dialog,
  Input,
  TabPane,
  Tabs,
} from '@monorepo/ui'

import { useRealTimeTelemetryStore } from '@/store/modules/realTimeTelemetry'
import { SatelliteParam } from '@/views/telemetry/realTimeTelemetry/hooks/index'

import { useSatelliteParam } from '../hooks/index'
import ConstellationParam from './ConstellationParam.vue'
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
const { satelliteParam, satelliteParamList, removeParam, setCheckAll } =
  useSatelliteParam()

let timer: any = 0
const updateValue = (tab: any) => {
  clearTimeout(timer)
  timer = setTimeout(() => {
    RTTStore.setCurrentTab(tab)
    const currentItem = paramGroup.value.find((i) => i.value == tab)
    if (currentItem) {
      RTTStore.setPackType(currentItem.type)
    }
  }, 1000)
}

// 已选参数
const paramGroup = computed(() => {
  return RTTStore.packNodeItems
})

// 删除参数
const removeParamFun = (key: any) => {
  const item = RTTStore.packNodeItems.find((i) => i.v == key)
  if (!item) {
    return
  }

  RTTStore.removeSelectParam(item.v)
  if (item.label.indexOf(RTTStore.paramTitle) > -1) {
    RTTStore.setSpanParamsName('')
    RTTStore.setSpanParams([])
    return
  }

  // 移除后，选中第一个
  if (item.v == RTTStore.currentTab) {
    RTTStore.currentTab = RTTStore.packNodeItems[0].v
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
