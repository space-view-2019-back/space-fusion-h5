<template>
  <div class="mt-[8px] table h-full overflow-hidden px-[12px]">
    <div class="header flex items-center">
      <div class="title flex flex-1 items-center text-[16px] select-none">
        <div
          class="text-[12px]"
          v-if="isShowFrequencyChannel && currentSatelliteId"
        >
          <FormLabel label="频段选择">
            <Select
              v-model="frequencyChannel"
              size="small"
              style="width: 150px"
              append-to="body"
              @change="handleFrequencyChannelChange"
            >
              <SelectOption
                v-auth="['虚拟信道切换', route, currentSatelliteId]"
                v-for="item in frequencyChannelOptions"
                :key="item.value"
                :value="item.value"
                :label="item.label"
              />
            </Select>
          </FormLabel>
        </div>

        <div
          class="ml-[12px] flex items-center text-sm"
          v-if="RTTStore.packType == 'system'"
        >
          <Checkbox v-model="showSatelliteTime">
            <span class="mr-1 text-(--text-placeholder)">星上时间：</span>
            <span>
              {{ RTTStore.webSocketData?.satelliteTime || '-- : -- : --' }}
            </span>
          </Checkbox>

          <Checkbox v-model="showInsertTime" class="mx-2 ml-3">
            <span class="mx-1 text-(--text-placeholder)">更新时间：</span>
            <span>
              {{ RTTStore.webSocketData?.insertTime || '-- : -- : --' }}
            </span>
          </Checkbox>
        </div>
      </div>
      <div class="search">
        <div class="flex items-center rounded-lg">
          <!-- 批量取消订阅按钮（自定义包） -->
          <Button
            v-if="selectedRowIds.length > 0 && RTTStore.packType == 'user'"
            size="small"
            class="mr-2"
            severity="danger"
            @click="handleBatchRemoveCollect"
          >
            批量取消订阅 ({{ selectedRowIds.length }})
          </Button>
          <!-- 批量收藏按钮（系统包） -->
          <Button
            v-if="selectedRowIds.length > 0 && RTTStore.packType == 'system'"
            size="small"
            class="mr-2"
            @click="handleBatchCollect"
            v-auth="['添加收藏', route, app.satellite?.id]"
          >
            批量收藏 ({{ selectedRowIds.length }})
          </Button>
          <!-- 搜索框部分 -->
          <div
            class="relative flex w-[160px] items-center rounded-[12px] bg-(--fill-darker) px-[8px] py-[5px]"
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
              class="flex h-[21px] w-[40px] items-center rounded-r-full bg-(--disabled-color) px-[4px] text-[10px] leading-[10px] text-[#8E8E8E] select-none"
              style="font-size: 10px"
            >
              Ctrl
              <span class="ml-[2px]" style="font-size: 10px">K</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div
      class="mt-[12px] flex h-[calc(100%-100px)] overflow-hidden"
      :style="{ width: props.tableWidth + 'px' }"
    >
      <PackageList
        style="width: 280px"
        class="mr-[8px]"
        :tableHeight="tableHeight"
      />

      <div class="flex-1" :style="{ width: props.tableWidth - 288 + 'px' }">
        <vxe-table
          ref="Table"
          border="none"
          align="center"
          :height="tableHeight - 105"
          :data="tableData"
          show-overflow
          :scroll-y="{ enabled: true, gt: 0 }"
          :loading="tableLoading"
          :row-config="{
            height: 48,
            isHover: true,
            useKey: true,
            keyField: 'v',
            drag: true,
          }"
          :row-class-name="scrollClass"
          @row-dragend="rowDragendEvent"
          @checkbox-change="handleCheckboxChange"
          @checkbox-all="handleCheckboxAll"
        >
          <vxe-column
            type="checkbox"
            width="50"
            v-if="RTTStore.packType == 'system' || RTTStore.packType == 'user'"
          />
          <vxe-column
            type="seq"
            width="70"
            min-width="80"
            :drag-sort="RTTStore.packType == 'user'"
          />
          <vxe-column field="paraCode" title="参数代号" min-width="70">
            <template #default="{ row }">
              <div
                v-if="row.l || row.paraCode"
                class="flex w-full items-center justify-center"
              >
                <div v-if="RTTStore.ruleParams && RTTStore.ruleParams[row.v]">
                  <el-tooltip
                    placement="top"
                    popper-class="telemetry-paraCode-tag-tooltip"
                  >
                    <template #content>
                      <span>{{ RTTStore.ruleParams[row.v] }}</span>
                    </template>
                    <div class="param-tag param-tag--has-rule">
                      <span class="flex items-center">
                        <svg-icon
                          icon-class="monitor-3"
                          size="20px"
                          color="var(--primary-color)"
                        />
                        <span>{{ row.paraCode || row.l.split('_')[0] }}</span>
                      </span>
                    </div>
                  </el-tooltip>
                </div>

                <div
                  class="param-tag param-tag--has-rule"
                  v-else
                  @click="requireConfirmation($event, row)"
                >
                  <div class="flex h-[20px] items-center justify-center">
                    {{ row.paraCode || row.l.split('_')[0] }}
                  </div>
                </div>
              </div>
            </template>
          </vxe-column>

          <vxe-column field="paraName" title="参数名" min-width="100">
            <template #default="{ row }">
              <div class="flex w-full items-center justify-center">
                <div class="paraName text-xs" v-if="row.l || row.paraName">
                  {{ row.paraName || row.l.split('_')[1] }}
                </div>
              </div>
            </template>
          </vxe-column>
          <vxe-column field="rawValue" title="源码值" min-width="70">
            <template #default="{ row }">
              <span
                class="cursor-pointer rounded px-1 transition-colors hover:bg-(--fill-darker)"
                @click="copyToClipboard(row.rawValue)"
                :title="row.rawValue"
              >
                <FlashText :value="row.rawValue" />
              </span>
            </template>
          </vxe-column>
          <vxe-column field="paramValue" title="工程值" min-width="70">
            <template #default="{ row }">
              <FlashText :value="row.paramValue" />
            </template>
          </vxe-column>
          <vxe-column
            v-if="
              (RTTStore.packType != 'system' || showSatelliteTime) &&
              RTTStore.packType != 'computed'
            "
            field="satelliteTime"
            title="星上时间"
            min-width="140"
          >
            <template #default="{ row }">
              {{
                RTTStore.packType === 'system'
                  ? RTTStore.webSocketData?.satelliteTime || '-- : -- : --'
                  : row.satelliteTime || '-- : -- : --'
              }}
            </template>
          </vxe-column>
          <vxe-column
            v-if="RTTStore.packType != 'system' || showInsertTime"
            field="insertTime"
            title="更新时间"
            min-width="140"
          >
            <template #default="{ row }">
              {{
                RTTStore.packType === 'system'
                  ? RTTStore.webSocketData?.insertTime || '-- : -- : --'
                  : row.insertTime || '-- : -- : --'
              }}
            </template>
          </vxe-column>
          <vxe-column
            field="address"
            title="操作"
            min-width="120"
            fixed="right"
          >
            <template #default="{ row }">
              <div
                class="operate flex items-center justify-center"
                v-if="app.satellite"
              >
                <span
                  class="icon ml-[12px]"
                  v-if="
                    RTTStore.packType != 'system' &&
                    RTTStore.packType != 'computed'
                  "
                  @click="locateParam(row)"
                >
                  <svg-icon
                    icon-class="locate"
                    size="14px"
                    color="var(--text-primary)"
                  />
                </span>
                <span
                  class="icon ml-[12px]"
                  @click="addCollect(row)"
                  v-auth="['添加收藏', route, app.satellite?.id]"
                  v-if="
                    RTTStore.packType != 'user' &&
                    RTTStore.packType != 'computed'
                  "
                >
                  <svg-icon
                    :class="{ active: RTTStore.authParamMap[row.v] }"
                    icon-class="collect"
                    size="12px"
                    color="var(--text-primary)"
                  />
                </span>

                <span
                  v-else-if="RTTStore.packType != 'computed'"
                  class="icon ml-[12px]"
                  :class="{ active: RTTStore.authParamMap[row.v] }"
                  @click="removeCollectConfirmation($event, row)"
                  v-auth="['添加收藏', route, app.satellite?.id]"
                >
                  <svg-icon icon-class="collect" size="12px" color="#fff" />
                </span>

                <span class="icon ml-[12px]" @click="addViews(row)">
                  <svg-icon
                    icon-class="view"
                    size="14px"
                    color="var(--text-primary)"
                  />
                </span>
              </div>
            </template>
          </vxe-column>
        </vxe-table>
      </div>
    </div>

    <WebSocket
      ref="webSocket"
      :pageName="'[实时遥测参数]'"
      url="socket/sat-info"
      @reconnect="reconnectSocket"
      @on-w-s-message="onWSMessage"
      @on-ws-open="reconnectSocket"
    />

    <SearchDialog v-model="showParamModel" @select="selectParam" />

    <ConfirmDialog
      v-model:visible="confirmDialogVisible"
      :confirm-text="`确定`"
      :title="getDeleteDialogTitle()"
      :confirm-type="`danger`"
      @confirm="deleteTestPaper"
      :loading="deleteLoading"
      append-to-body
    />
  </div>
</template>

<script lang="ts" setup>
import { authRangeApi } from '@satManager/utils/generatedRequest'
import { cloneDeep, debounce } from 'lodash-es'
import { useConfirm } from 'primevue/useconfirm'

import {
  computed,
  nextTick,
  onBeforeMount,
  onBeforeUnmount,
  onMounted,
  ref,
  toRaw,
  watch,
} from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import { Button, ConfirmDialog, Tag } from '@monorepo/ui'
import {
  Checkbox,
  FormLabel,
  Select,
  SelectOption,
  WebSocket,
} from '@monorepo/ui'

import {
  ErrorParamA,
  queryAuthedParamInfo,
  watchRuleSatelliteParamApi,
} from '@/api/sat-telemetry/TelemetryFrameModel'
import {
  getCurrentPushChannel,
  updateAlnesPushChannel,
} from '@/api/sat-telemetry/TelemetryFrameModel'
import { useAppStore, useRealTimeTelemetryStore } from '@/store'
import Emits from '@/utils/eventbus'
import { SatelliteParam } from '@/views/telemetry/realTimeTelemetry/hooks/index'

// 新增收藏
import { useCollect } from '../hooks/collect'
import { useSearchInput } from '../hooks/search'
// 表格hooks
import { useTableSocket } from '../hooks/table'
import FlashText from './FlashText.vue'
import PackageList from './PackageList.vue'
import SearchDialog from './SearchDialog.vue'

type PropsType = {
  tableHeight: number
  tableWidth: number
}
const props = withDefaults(defineProps<PropsType>(), {
  tableHeight: 0,
  tableWidth: 0,
})

const route = useRoute()

const RTTStore = useRealTimeTelemetryStore()
const app = useAppStore()

// 复制到剪贴板（兼容性处理）
const copyToClipboard = async (text: string | number) => {
  const str = String(text)
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(str)
    } else {
      // 降级方案：execCommand
      const textarea = document.createElement('textarea')
      textarea.value = str
      textarea.style.cssText = 'position:fixed;left:-9999px;top:-9999px'
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
    }
    ElMessage.success('已复制')
  } catch {
    ElMessage.error('复制失败')
  }
}

const handleFrequencyChannelChange = async (value: any) => {
  if (!app.satellite?.id) {
    return
  }
  const res = await updateAlnesPushChannel({
    satelliteIds: [app.satellite?.id as string],
    pushChannel: value,
  })

  if (res.status) {
    ElMessage.success('更新成功')
  }
}

// 是否展示频段选择
const isShowFrequencyChannel = computed(() => {
  // 微厘的卫星展示
  if (
    // 包含一个都为true
    app.satellite?.cnName?.includes('微厘')
  ) {
    return true
  }
})

const getCurrentPushChannelData = async () => {
  if (!app.satellite?.id || !isShowFrequencyChannel.value) {
    return
  }
  const res = await getCurrentPushChannel({
    satelliteIds: [app.satellite?.id as string],
  })
  if (res.status) {
    frequencyChannel.value = res.info.pushChannel
  }
}

watch([() => app.satellite?.id, () => isShowFrequencyChannel.value], () => {
  getCurrentPushChannelData()
})

onMounted(() => {
  getCurrentPushChannelData()
})

const Table = ref()
watch(
  [() => props.tableWidth],
  debounce(() => {
    Table.value?.recalculate(true)
  }, 100)
)

const { text, showParamModel, searchFocus } = useSearchInput()

const {
  addCollect,
  batchAddCollect,
  removeCollect,
  batchRemoveCollect,
  addViews,
} = useCollect()

// 表格多选状态
const selectedRowIds = ref<string[]>([])

// 表格勾选变化
const handleCheckboxChange = ({ checked, row }: any) => {
  if (checked) {
    if (!selectedRowIds.value.includes(row.v)) {
      selectedRowIds.value.push(row.v)
    }
  } else {
    selectedRowIds.value = selectedRowIds.value.filter((id) => id !== row.v)
  }
}

// 表格全选/取消全选
const handleCheckboxAll = ({ checked }: any) => {
  if (checked) {
    selectedRowIds.value = tableData.value.map((row: any) => row.v)
  } else {
    selectedRowIds.value = []
  }
}

// 批量收藏（系统包）
const handleBatchCollect = () => {
  if (selectedRowIds.value.length === 0) {
    ElMessage.warning('请选择要收藏的参数')
    return
  }
  batchAddCollect(selectedRowIds.value)
}

// 批量取消订阅（自定义包）
const handleBatchRemoveCollect = () => {
  if (selectedRowIds.value.length === 0) {
    ElMessage.warning('请选择要取消订阅的参数')
    return
  }
  confirmDialogVisible.value = true
  deleteData.value = { isBatch: true, count: selectedRowIds.value.length }
}

// 监听 tab 切换清空选中
watch(
  () => RTTStore.currentTab,
  () => {
    clearSelectedRows()
  }
)

// 清空勾选状态
const clearSelectedRows = () => {
  selectedRowIds.value = []
  if (Table.value) {
    Table.value.clearCheckboxRow()
  }
}

// 监听收藏成功事件
Emits.$on('collectSuccess', () => {
  clearSelectedRows()
})

const { reconnectSocket, onWSMessage, webSocket } = useTableSocket()

const tableLoading = ref(false)

const showSatelliteTime = ref(false)
const showInsertTime = ref(false)

const frequencyChannel = ref('')

const frequencyChannelOptions = [
  { label: '全部', value: '' },
  { label: 'S频道', value: '01' },
  { label: 'X频道', value: '06' },
]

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
          if (!scrollIndex) {
            return
          }

          if (scrollIndex) {
            setTimeout(() => {
              let maxLimit = 10
              const deepScroll = () => {
                maxLimit -= 1
                if (maxLimit < 0) {
                  return
                }
                let target = Number(scrollIndex - 1) * 48
                Table.value.scrollTo(0, target).then(() => {
                  const _scroll = Table.value?.getScroll()
                  if (_scroll.scrollTop != target) {
                    return setTimeout(() => {
                      deepScroll()
                    }, 10)
                  }
                })
              }
              deepScroll()
            }, 100)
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
 * 监听 currentTab 变化，同步更新 packType
 * 从 computed 中移除副作用操作，避免循环响应式更新
 */
// watch(
//   () => RTTStore.currentTab,
//   () => {
//     const currentPackType =
//       RTTStore.packNodes[RTTStore.currentTab]?.type || 'system'
//     // 只有在类型真正变化时才更 新，避免不必要的响应式触发
//     if (RTTStore.packType !== currentPackType) {
//       RTTStore.setPackType(currentPackType)
//     }
//   },
//   { immediate: true }
// )

/**
 * 表格数据 - 使用 ref 保持引用稳定，只修改内部属性
 */
const tableData = ref<any[]>([])

// 构建索引映射，用于快速查找
let dataIndexMap = new Map<string, number>()

// 监听 Tab 切换，重新加载数据
const loadTableData = () => {
  if (!RTTStore.packNodes[RTTStore.currentTab]?.c) {
    tableData.value = []
    dataIndexMap.clear()
    return
  }

  // 使用 toRaw 去除响应式，创建新的普通对象数组
  const rawData = toRaw(RTTStore.packNodes[RTTStore.currentTab]?.c)
  tableData.value = rawData.map((item: any) => ({ ...item }))

  // 重建索引映射
  dataIndexMap.clear()
  tableData.value.forEach((item, index) => {
    dataIndexMap.set(item.v, index)
  })
}

Emits.$on('loadTableData', () => {
  loadTableData()
})

onBeforeUnmount(() => {
  Emits.$off('loadTableData')
  Emits.$off('updateTableData')
  Emits.$off('collectSuccess')
})

watch(
  () => RTTStore.packNodes[RTTStore.currentTab]?.c,
  () => {
    loadTableData()
  },
  { immediate: true }
)

// 监听 WebSocket 数据，直接修改已有对象的属性（不改变数组引用）
const updateTableData = () => {
  const paramDataList = RTTStore.webSocketData?.paramDataList
  if (!paramDataList?.length || !tableData.value.length) {
    return
  }

  // 遍历 WebSocket 数据，更新对应的表格项
  paramDataList.forEach((wsItem: any) => {
    const index = dataIndexMap.get(wsItem.paramId)
    if (index !== undefined) {
      const dataItem = tableData.value[index]
      dataItem.rawValue = wsItem.rawValue
      dataItem.paramValue = wsItem.paramValue
      dataItem.k = wsItem.packageId
      dataItem.paraCode = wsItem.l?.split('_')[0]
      dataItem.paraName = wsItem.l?.split('_')[1]
      dataItem.insertTime = wsItem.insertTime
      dataItem.satelliteTime = wsItem.satelliteTime
    }
  })
}

Emits.$on('updateTableData', () => {
  updateTableData()
  tableData.value = cloneDeep(tableData.value)
})

watch(
  () => RTTStore.webSocketData?.paramDataList,
  () => {
    updateTableData()
  }
)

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
  if (row.c && !row.p) {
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
const confirmDialogVisible = ref(false)
const deleteData = ref()
const removeCollectConfirmation = (event: any, row: any) => {
  confirmDialogVisible.value = true
  deleteData.value = row
}

const deleteLoading = ref(false)
const deleteProgress = ref(0)

// 获取删除确认对话框标题
const getDeleteDialogTitle = () => {
  if (deleteData.value?.isBatch) {
    if (deleteLoading.value) {
      return `正在取消订阅... (${deleteProgress.value}/${deleteData.value?.count})`
    }
    return `确定取消订阅选中的 ${deleteData.value?.count} 个参数吗？`
  }
  return `确定取消收藏【${deleteData.value?.l}】吗？`
}

const deleteTestPaper = async () => {
  deleteLoading.value = true
  deleteProgress.value = 0
  if (deleteData.value?.isBatch) {
    await batchRemoveCollect(selectedRowIds.value, (current) => {
      deleteProgress.value = current
    })
    clearSelectedRows()
  } else {
    removeCollect(deleteData.value)
  }
  deleteLoading.value = false
  confirmDialogVisible.value = false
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

const rowDragendEvent = () => {
  nextTick(() => {
    // 使用 getData() 获取完整数据，避免虚拟滚动时只获取可见区域数据
    const fullData = Table.value?.getData()
    if (fullData?.length) {
      authRangeApi.authRangeControllerSortChange({
        satelliteId: app.satellite?.id || '',
        id: RTTStore.currentTab,
        refIds: fullData.map((item: any) => item.v),
      })
    }
  })
}

const currentSatelliteId = computed(() => {
  return app?.satellite?.id
})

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
      background-color: var(--fill-darker);
      border-radius: 12px;
    }

    .active {
      use {
        fill: var(--warning-color) !important;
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

    &.row--hover {
      background-color: var(--primary-color-9) !important;
      .vxe-body--column {
        background: none !important;
      }
    }
  }

  // 模拟 Tag 样式，避免使用 el-tag 带来的闪缩
  :deep(.param-tag) {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 2px 8px;
    font-size: 12px;
    line-height: 1;
    border-radius: 4px;
    border: 1px solid var(--border-dark);
    background-color: var(--primary-color-8);
    color: var(--el-color-primary);
    white-space: nowrap;
  }

  :deep(.param-tag--has-rule) {
    border-color: var(--primary-color-8);
    color: var(--primary-color);
    background-color: var(--primary-color-9);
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

.telemetry-paraCode-tag-tooltip {
  max-width: 40% !important;
}
</style>
