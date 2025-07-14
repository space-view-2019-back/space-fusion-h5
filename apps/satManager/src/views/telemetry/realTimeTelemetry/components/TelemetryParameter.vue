<template>
  <div class="telemetry-parameter">
    <Tabs scrollable :value="RTTStore.currentTab" @update:value="updateValue">
      <!-- 已选遥测包 -->
      <div class="pack-container flex items-center overflow-hidden">
        <TabList>
          <!-- <Tab :value="item.value" v-for="item in paramGroup" :key="item.value">
            <span
              class="icon absolute top-0 left-[-10px] flex h-full items-end"
              :class="{ 'active-icon': RTTStore.currentTab == item.value }"
            >
              <svg-icon icon-class="三角" size="10px" color="transparent" />
            </span>
            <div
              class="pack-item pt-[4px]"
              :class="{ 'active-pack': RTTStore.currentTab == item.value }"
            >
              <div class="pack-concent rounded-t-[8px] px-[10px]">
                <span>
                  {{ item.label }}
                </span>
                <span
                  class="clear ml-[8px] cursor-pointer text-white"
                  v-if="RTTStore.currentTab == item.value"
                  @click="removeParamFun(item)"
                >
                  ×
                </span>
              </div>
              <div class="active-line"></div>
            </div>
            <span
              class="icon absolute top-0 right-[-10px] flex h-full scale-x-[-1] items-end"
              :class="{ 'active-icon': RTTStore.currentTab == item.value }"
            >
              <svg-icon icon-class="三角" size="10px" color="transparent" />
            </span>
          </Tab>
          <div class="ml-[100px] text-transparent select-none">1</div> -->
        </TabList>
        <div
          class="show-pack-list-icon relative flex h-full w-[28px] cursor-pointer items-center justify-center"
        >
          <span
            class="absolute z-[999999] transition-all"
            @click="expandPackList"
            :class="{
              'rotate-180': RTTStore.expandPackList,
            }"
          >
            <svg-icon icon-class="向下1" size="14px" color="#8e8e8e" />
          </span>
        </div>
      </div>

      <!-- 全部遥测包 -->
      <div class="mt-[12px] px-[12px]">
        <ConstellationParam
          :checkboxList="satelliteParamList"
          :setCheckAll="setCheckAll"
        />
      </div>

      <!-- 数据列表 -->
    </Tabs>
    <Table :tableHeight="tableHeight" :tableWidth="tableWidth" />
  </div>
</template>

<script setup lang="ts">
import { Tab, TabList, Tabs } from 'primevue'

import { computed } from 'vue'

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

const updateValue = (tab: any) => {
  RTTStore.setCurrentTab(tab)
}

// 已选参数
const paramGroup = computed(() => {
  return RTTStore.packNodeItems
})

// 删除参数
const removeParamFun = (item: SatelliteParam) => {
  RTTStore.removeSelectParam(item.v)
  if (item.label.indexOf(RTTStore.paramTitle) > -1) {
    RTTStore.setSpanParamsName('')
    RTTStore.setSpanParams([])
    return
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
.telemetry-parameter {
  background: var(--bg-page) !important;

  :deep(.show-pack-list-icon) {
    &:hover {
      use {
        fill: #fff !important;
      }
    }
  }

  .pack-container {
    background: var(--bg-page) !important;
    border-bottom: 1px solid var(--border-dark);
  }
}

:deep(.p-tabs) {
  overflow: hidden;
  background-color: var(--bg-page) !important;
  border-top-left-radius: 12px !important;
  border-top-right-radius: 12px !important;

  .p-tablist {
    width: calc(100% - 30px);
    min-height: 34px !important;
    background-color: var(--bg-page) !important;

    .p-tablist-content {
      background-color: var(--bg-page) !important;
    }

    .p-tablist-nav-button {
      overflow: hidden;
      background-color: var(--bg-page) !important;
    }

    .p-tablist-prev-button {
      border-right: 1px solid var(--border-dark);
    }

    .p-tablist-next-button {
      border-right: 1px solid var(--border-dark);
      border-left: 1px solid var(--border-dark);
    }
  }

  .p-tablist-tab-list {
    align-items: center;
    height: 36px;
    padding-left: 10px;
    background: transparent !important;
    border: 0 !important;

    .p-tab {
      position: relative;
      display: flex;
      align-items: center;
      height: 36px;
      padding: 0;
      margin: 0 2px;
      font-weight: normal;
      color: var(--text-secondary) !important;
      cursor: pointer;
      border-bottom: 0 !important;
      border-top-left-radius: 12px;
      border-top-right-radius: 12px;

      .clear {
        &:hover {
          color: #ffff !important;
        }
      }
    }

    // 系统默认样式
    .p-tab-active {
      color: var(--text-primary) !important;
      background: transparent !important;
    }

    .active-icon {
      use {
        fill: #2e3033 !important;
        transition: all 0.5s;
      }
    }

    // 自定义样式
    .active-pack {
      .pack-concent {
        background-color: #2e3033 !important;
        border-bottom-right-radius: 0 !important;
        border-bottom-left-radius: 0 !important;
      }

      .active-line {
        background-color: #2e3033 !important;
        transition: all 0.5s;
      }
    }

    .pack-concent {
      line-height: 28px;

      &:hover {
        background-color: #2e3033 !important;
        border-bottom-right-radius: 8px;
        border-bottom-left-radius: 8px;
      }
    }

    .active-line {
      width: 100%;
      height: 4px;
    }
  }
}
</style>
