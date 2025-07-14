<template>
  <div class="mt-[8px] table h-full w-full overflow-hidden px-[12px]">
    <div class="header flex items-center">
      <div class="title flex-1 truncate text-[16px] select-none">数据列表</div>
      <div class="search">
        <div class="flex items-center rounded-lg">
          <!-- 搜索框部分 -->
          <div
            class="relative flex w-[160px] items-center rounded-[12px] bg-[#2e3033] px-[8px] py-[5px]"
            @click="searchFocus"
          >
            <span class="mr-[8px] text-gray-400">
              <i
                class="pi pi-search text-[#8e8e8e]"
                style="font-size: 12px"
              ></i>
            </span>
            <input
              v-model="text"
              type="text"
              placeholder="搜索"
              class="w-full cursor-default bg-transparent text-[12px] text-[#8e8e8e] placeholder-gray-400 outline-none"
            />

            <!-- 快捷键部分 -->
            <div
              class="flex h-[21px] w-[40px] items-center rounded-r-full bg-[#1c1e23] px-[4px] text-[10px] leading-[10px] text-[#8E8E8E] select-none"
            >
              Ctrl
              <span class="ml-[2px] text-[10px]">K</span>
            </div>
          </div>

          <!-- <div
            class="base-border ml-[12px] flex h-[32px] w-[32px] cursor-pointer items-center justify-center rounded-full"
          >
            <svg-icon
              class="top-1 scale-[1.3]"
              icon-class="down"
              size="8px"
              color="#fff"
            />
          </div>
          <div
            class="base-border ml-[12px] flex h-[32px] w-[32px] cursor-pointer items-center justify-center rounded-full"
          >
            <svg-icon
              class="top-1 scale-[1.3]"
              icon-class="放大"
              size="11px"
              color="#fff"
            />
          </div> -->
        </div>
      </div>
    </div>

    <div
      ref="tableContainerRef"
      class="mt-[12px]"
      :style="{ width: props.tableWidth + 'px' }"
    >
      <vxe-table
        ref="Table"
        :height="tableHeight - 115"
        border="none"
        align="center"
        :data="tableData"
        :auto-resize="false"
        show-overflow
        :scroll-y="{ enabled: true, gt: 0 }"
        :loading="tableLoading"
        :row-config="{
          height: 48,
          isHover: true,
          keyField: '_id',
        }"
        :row-class-name="scrollClass"
      >
        <vxe-column type="seq" width="70" min-width="50" />
        <vxe-column field="paraCode" title="参数代号" min-width="70">
          <!-- <template #default="{ row }">
            <div v-if="row.l" class="flex w-full items-center justify-center">
              <div
                class="icon h-[21px]"
                @click="requireConfirmation($event, row)"
                label="Save"
                v-if="RTTStore.ruleParams[row.v]"
              >
                <svg-icon icon-class="monitor-3" size="20px" color="#a9dfd8" />
              </div>
              {{ row.paraCode || row.l.split('_')[0] }}
            </div>
          </template> -->
        </vxe-column>

        <vxe-column field="paraName" title="参数名" min-width="100">
          <!-- <template #default="{ row }">
            <div class="flex w-full items-center justify-center">
              <div class="paraName" v-if="row.l">
                {{ row.paraName || row.l.split('_')[1] }}
              </div>
            </div>
          </template> -->
        </vxe-column>
        <vxe-column field="rawValue" title="源码值" min-width="70" />
        <vxe-column field="paramValue" title="工程值" min-width="70" />
        <vxe-column
          v-if="RTTStore.packType != 'system'"
          field="satelliteTime"
          title="星上时间"
          min-width="70"
        />
        <vxe-column
          v-if="RTTStore.packType != 'system'"
          field="insertTime"
          title="更新时间"
          min-width="70"
        />
        <vxe-column field="address" title="操作" min-width="100" fixed="right">
          <!-- <template #default="{ row }">
            <div
              class="operate flex items-center justify-center"
              v-if="app.satellite"
            >
              <span
                class="icon ml-[12px]"
                v-if="RTTStore.packType != 'system'"
                @click="locateParam(row)"
              >
                <svg-icon icon-class="locate" size="14px" color="#8e8e8e" />
              </span>
              <span
                class="icon ml-[12px]"
                :class="{ active: row.id == '1788051403579875332' }"
                @click="addCollect(row)"
                v-auth="['收藏参数', useRoute(), app.satellite.id]"
                v-if="RTTStore.packType != 'user'"
              >
                <svg-icon icon-class="collect" size="12px" color="#8e8e8e" />
              </span>

              <span
                v-else
                class="icon ml-[12px]"
                :class="{ active: row.id == '1788051403579875332' }"
                @click="removeCollectConfirmation($event, row)"
                v-auth="['收藏参数', useRoute(), app.satellite.id]"
              >
                <svg-icon icon-class="collect" size="12px" color="#fff" />
              </span>

              <span class="icon ml-[12px]" @click="addViews(row)">
                <svg-icon icon-class="view" size="14px" color="#8e8e8e" />
              </span>
            </div>
          </template> -->
        </vxe-column>
      </vxe-table>
    </div>

    <WebSocket
      ref="webSocket"
      :pageName="'[实时遥测参数]'"
      @reconnect="reconnectSocket"
      @on-w-s-message="onWSMessage"
    />

    <SearchDialog v-model="showParamModel" @select="selectParam" />

    <ConfirmPopup group="headless" class="monitor-info">
      <template #container>
        <div class="rounded p-4">
          <div class="header">判读公式</div>
          <div class="monitor-rule">
            <div v-for="item in confirmContent" :key="item" class="text-[10px]">
              {{ item }}
            </div>
          </div>
        </div>
      </template>
    </ConfirmPopup>

    <ConfirmPopup group="removeCollectCon" class="monitor-info">
      <template #container="{ acceptCallback, rejectCallback }">
        <div class="w-[150px] p-[10px]">
          <div class="">取消收藏？</div>

          <div class="mt-4 flex items-center justify-end">
            <CustomButton
              label="取消"
              :text="true"
              class="mr-[10px]"
              severity="info"
              @click="rejectCallback"
            />
            <CustomButton
              label="确定"
              severity="danger"
              size="small"
              @click="acceptCallback"
            />
          </div>
        </div>
      </template>
    </ConfirmPopup>
  </div>
</template>

<script lang="ts" setup>
import { useElementSize } from '@vueuse/core'
import { debounce } from 'lodash-es'
import { useConfirm } from 'primevue/useconfirm'
import { VXETable } from 'vxe-table'

import {
  computed,
  nextTick,
  onBeforeMount,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'

import { SvgIcon } from '@monorepo/svgIcon'

import WebSocket from '@/components/WebSocket.vue'

import {
  ErrorParamA,
  queryAuthedParamInfo,
  watchRuleSatelliteParamApi,
} from '@/api/sat-telemetry/TelemetryFrameModel'
import { useAppStore } from '@/store/modules/app'
import { useRealTimeTelemetryStore } from '@/store/modules/realTimeTelemetry'
import { SatelliteParam } from '@/views/telemetry/realTimeTelemetry/hooks/index'

// 新增收藏
import { useCollect } from '../hooks/collect'
import { useSearchInput } from '../hooks/search'
// 表格hooks
import { useTableHeight, useTableSocket } from '../hooks/table'
import SearchDialog from './SearchDialog.vue'

type PropsType = {
  tableHeight: number
  tableWidth: number
}
const props = withDefaults(defineProps<PropsType>(), {
  tableHeight: 0,
  tableWidth: 0,
})

const Table = ref()
watch(
  [() => props.tableWidth],
  debounce(() => {
    Table.value?.recalculate(true)
  }, 100)
)
const height = computed(() => {
  return props.tableHeight - 115
})

onBeforeMount(() => {
  VXETable.setTheme('dark')
})

const {
  text,
  showParamModel,
  searchFocus,
  searchBlur,
  isModelMousemove,
  modelMousemove,
  modelMouseleave,
  search,
  searchTable,
} = useSearchInput()

const { addCollect, removeCollect, addViews } = useCollect()

const { reconnectSocket, onWSMessage, webSocket } = useTableSocket()

const tableContainerWidth = ref(1500)
const tableContainerRef = ref()

let propsWidthTimer: any = null

const RTTStore = useRealTimeTelemetryStore()
const app = useAppStore()

const tableLoading = ref(true)

/**
 *   滚动定位参数
 */
watch(
  [() => RTTStore.scrollParam],
  () => {
    if (Table.value && RTTStore.scrollParam && RTTStore.packType == 'system') {
      nextTick(() => {
        if (tableData.value.length) {
          const scrollIndex = tableData.value.findIndex(
            (i) =>
              i.v ==
              (RTTStore.scrollParam.v ||
                RTTStore.scrollParam.paramId ||
                RTTStore.scrollParam.k)
          )
          if (scrollIndex) {
            // @ts-ignore
            if (!scrollIndex) {
              return
            }
            nextTick(() => {
              let maxLimit = 10
              const deepScroll = () => {
                maxLimit -= 1
                if (maxLimit < 0) {
                  return
                }
                let target = Number(scrollIndex - 1) * 48
                Table.value.scrollTo(0, target).then(() => {
                  const _scroll = Table.value.getScroll()
                  if (_scroll.scrollTop != target) {
                    return setTimeout(() => {
                      deepScroll()
                    }, 10)
                  }
                })
              }
              deepScroll()
            })
          }
        }
      })
    }
  },
  {
    deep: true,
  }
)

/**
 * 表格数据
 */
const tableData = computed(() => {
  const data = RTTStore.packNodes[RTTStore.currentTab]?.c || []
  RTTStore.setPackType(
    RTTStore.packNodes[RTTStore.currentTab]?.type || 'system'
  )
  const dataMap: Record<string, any> = {}
  // 构建索引映射
  data.forEach((item) => {
    dataMap[item.v] = item
  })

  RTTStore.webSocketData?.paramDataList?.forEach((i) => {
    const item = dataMap[i.paramId]
    /**
     * 工程值 paramValue
     * 源码值 rawValue
     */
    if (item) {
      item.rawValue = i.rawValue
      item.paramValue = i.paramValue
      item.insertTime = i.insertTime
      item.satelliteTime = i.satelliteTime
      item.paraCode = item.l?.split('_')[0]
      item.paraName = item.l?.split('_')[1]
    }
  })

  return data
})

/**
 * 跨包查询
 */
watch([() => RTTStore.spanParamsName], () => {
  getSpanParams()
})
const getSpanParams = async () => {
  if (!app.satellite?.id) {
    return
  }
  tableLoading.value = true
  const res = await queryAuthedParamInfo({
    paramInfo: RTTStore.spanParamsName.replace(RTTStore.paramTitle, ''),
    satelliteId: app.satellite.id,
  })

  RTTStore.setSpanParams(res.info)
  tableLoading.value = false
}

const selectParam = (row: SatelliteParam) => {
  if (row.c) {
    if (RTTStore.packNodeItems.find((i) => i.l == row.l)) {
      RTTStore.setCurrentTab(row.v)
    } else {
      RTTStore.setCurrentTab(row.v)
      RTTStore.setPackNodes(row.v, row)
      // 本地缓存参数
      RTTStore.setUserSelectParam(row.v)
    }
  } else {
    // @ts-ignore
    RTTStore.setScrollParam('')
    clearTimeout(locateParamTimer)
    const pack = app.satelliteParamList.find((i) => i.v == row.k)
    if (pack) {
      pack.label = pack.l
      // @ts-ignore
      pack.value = pack.v

      // @ts-ignore
      RTTStore.setPackNodes(pack.v, pack)
      RTTStore.setCurrentTab(pack.v)
      RTTStore.setScrollParam(row)
      // 本地缓存参数
      RTTStore.setUserSelectParam(pack.v)

      locateParamTimer = setTimeout(() => {
        RTTStore.setScrollParam('')
      }, 5000)
    }
  }
}

/**
 * 定位参数
 */
let locateParamTimer: any = null
const locateParam = (row: ErrorParamA) => {
  RTTStore.setScrollParam('')
  clearTimeout(locateParamTimer)
  if (RTTStore.packType != 'system') {
    const pack = app.satelliteParamList.find(
      (i) => i.v == (row.packageId || row.k)
    )
    if (pack) {
      pack.label = pack.l
      // @ts-ignore
      pack.value = pack.v

      // @ts-ignore
      RTTStore.setPackNodes(pack.v, pack)
      RTTStore.setCurrentTab(pack.v)
      RTTStore.setScrollParam(row)

      locateParamTimer = setTimeout(() => {
        RTTStore.setScrollParam('')
      }, 6000)
    }
  }
}
const scrollClass = ({ row }: { row: ErrorParamA }) => {
  if (!RTTStore.scrollParam || RTTStore.packType != 'system') {
    return ''
  }
  if (row.v == (RTTStore.scrollParam.v || RTTStore.scrollParam.paramId)) {
    return 'flash-param-animate'
  }
}

/**
 * 判断规则提示
 */
const confirm = useConfirm()
const confirmContent = ref<string[]>([])
const requireConfirmation = (event: any, row: any) => {
  confirmContent.value = RTTStore.ruleParams[row.v]
  confirm.require({
    target: event.currentTarget,
    group: 'headless',
    accept: () => {},
    reject: () => {},
  })
}

/**
 * 删除收藏
 */
const removeCollectConfirmation = (event: any, row: any) => {
  confirm.require({
    target: event.currentTarget,
    group: 'removeCollectCon',
    accept: () => {
      removeCollect(row)
    },
    reject: () => {},
  })
}

/**
 * 获取参数配置
 */
const getParamConfig = async () => {
  if (!app.satellite?.id) {
    return
  }
  const res = await watchRuleSatelliteParamApi(app.satellite.id)
  RTTStore.setRuleParams(res.info)
}

watch([() => app.satellite?.id], () => {
  getParamConfig()
})
onMounted(() => {
  getParamConfig()
})
</script>

<style lang="scss" scoped>
.table {
  --vxe-ui-table-row-hover-background-color: #3d3c4054;
  border-color: var(--border-dark);
  border-radius: 12px;

  :deep(.operate) {
    .icon {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 30px;
      height: 18px;
      cursor: pointer;
      background-color: #3d3c40;
      border-radius: 12px;

      &:hover {
        use {
          fill: #fff !important;
        }
      }
    }

    .active {
      use {
        fill: #fff !important;
      }
    }
  }

  :deep(.vxe-body--row) {
    .vxe-body--column:first-child {
      border-top-left-radius: 4px;
      border-bottom-left-radius: 4px;
    }

    .vxe-body--column:last-child {
      border-top-right-radius: 4px;
      border-bottom-right-radius: 4px;
    }
  }
}

.vxe-table--main-wrapper {
  transition: all 0.3s !important;
}

/* 应用闪烁动画 */
:deep(.flash-param-animate) {
  animation: flashAnimation 2s infinite alternate; /* 1秒一次，来回切换 */
}

/* 定义闪烁动画 */
@keyframes flashAnimation {
  0% {
    background-color: #a9dfd817; /* 初始颜色 */
  }

  50% {
    background-color: #a9dfd893; /* 中间颜色，透明度为100% */
  }

  100% {
    background-color: #a9dfd817; /* 结束颜色，透明度恢复到初始 */
  }
}

.param-model {
  height: 0 !important;
  padding: 0;
  overflow: hidden;
  background-color: rgba(#1b1b1bb2, 0.7); /* 半透明背景 */
  backdrop-filter: blur(4px);
  border: 0 !important;
  opacity: 0;
  transition: opacity 0.3s;

  &.show {
    height: 270px !important;
    padding: 12px 0;
    opacity: 1;
  }

  .p-listbox {
    background-color: transparent !important;
    border: 0 !important;

    ul {
      padding: 0 !important;
    }

    .p-listbox-option {
      padding: 0 !important;
      margin-bottom: 4px;
      cursor: auto;
      background-color: transparent !important;
      border-radius: 0 !important;

      &:hover {
        background-color: rgba(#8c8c8d33, 0.2) !important; /* 半透明背景 */
      }
    }
  }

  .search-item {
    padding: 2px 12px;

    .name {
      font-size: 12px;
      color: #e7eff9;
    }

    .info {
      font-size: 10px;
      color: #727272;
    }

    &:hover {
      background-color: rgba(#8c8c8d33, 0.2); /* 半透明背景 */
    }

    .local {
      width: 18px;
      height: 18px;
      line-height: 18px;
      text-align: center;
      cursor: pointer;
      background-color: #464647;
      border-radius: 50%;
    }
  }
}
</style>

<style lang="scss">
.monitor-info {
  background: #1b1b1bb2;
  backdrop-filter: blur(3px);

  .rounded {
    padding: 6px 8px;
  }

  .header {
    margin-bottom: 4px;
    font-size: var(--text-10);
    color: #8e8e8e;
  }

  .monitor-rule {
    width: 153px;
    padding: 2px 8px;
    font-size: var(--text-10);
    background: rgb(140 140 141 / 20%);
    border: 1px solid #a9dfd8;
    border-radius: 8px;
  }
}
</style>
