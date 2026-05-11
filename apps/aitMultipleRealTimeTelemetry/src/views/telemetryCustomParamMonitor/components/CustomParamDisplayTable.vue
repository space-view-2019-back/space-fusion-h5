<template>
  <div class="panel table-panel">
    <div
      id="telemetry_custom_split_window"
      class="panel-body table-body custom-param-table-shell"
    >
      <VueDragSplit
        class="custom-param-drag-split"
        :key="splitPaneKey"
        :generateWindowConfig="generateWindowConfig"
        v-model:windowListSync="windowList"
        v-model:activeTabKeySync="activeTabKey"
        style="flex: 1; min-height: 0"
      >
        <!-- 标签文案与 DragSplit 中 VueDragSplit #Tab 一致：text-regular + text-12px，并单行省略 -->
        <template #Tab="win">
          <div
            class="text-regular text-12px custom-param-tab-strip"
            :title="tabStripTitle(win)"
          >
            <span class="custom-param-tab-strip__text">
              <template v-if="groupDisplayName">
                <span class="custom-param-tab-strip__group">
                  {{ groupDisplayName }}
                </span>
              </template>
            </span>
          </div>
        </template>

        <template #TabView="win">
          <CustomParamWindowContent :window-key="win.key" />
        </template>

        <template #placeHolder>
          <div class="placeholder-cus">
            <div>暂无订阅包数据</div>
          </div>
        </template>
      </VueDragSplit>
    </div>
  </div>
</template>

<script setup lang="ts">
import Bus from '@satManager/utils/eventbus'
import { VueDragSplit } from 'vue-drag-split'
import 'vue-drag-split/dist/style.css'

import {
  computed,
  h,
  onBeforeUnmount,
  ref,
  shallowRef,
  triggerRef,
  watch,
} from 'vue'

import { storeToRefs } from 'pinia'

import FlashText from '@/components/FlashText.vue'

import { aitMultipleRealTimeTelemetryStore } from '@/store/modules/aitMultipleRealTimeTelemetry'
import { telemetryCustomParamMonitorStore } from '@/store/modules/telemetryCustomParamMonitor'

import {
  CUSTOM_PARAM_REQUEST_TAB,
  CUSTOM_PARAM_UPDATE_SATELLITES,
  getCustomParamTabChannel,
} from '../constants/customParamDisplayBus'
import type { DisplayRow } from '../hooks/types'
import CustomParamWindowContent from './CustomParamWindowContent.vue'

type CustomParamMsg = {
  satelliteTime?: string
  paramId?: string
  rawValue?: string
  paramValue?: string
}

interface DisplayTableRow {
  _uniqueKey: string
  paramName: string
  paramId: string
  /** 卫星Id -> 参数Id（用于卫星动态列取数） */
  paramIdMap: Record<string, string>
}

interface PackageWindow {
  key: string
  label: string
  value: string
  rows: DisplayTableRow[]
}

defineOptions({
  name: 'CustomParamDisplayTable',
})

const props = defineProps<{
  rows: DisplayRow[]
}>()

/** 数据从空到有或内容变化时强制重建分栏，避免 vue-drag-split 仅同步 windowList 时内部不重绘 */
const splitPaneKey = computed(() => {
  const r = props.rows
  if (!r.length) return 'split-empty'
  const sig =
    `${r.length}:` + r.map((x) => `${x.paramId}\0${x.paramName}`).join('|')
  return sig.length > 480 ? `split-${sig.slice(0, 480)}…` : `split-${sig}`
})

const monitorStore = telemetryCustomParamMonitorStore()
const { savedGroup, checkedSatelliteIds } = storeToRefs(monitorStore)
const AITStore = aitMultipleRealTimeTelemetryStore()
const groupDisplayName = computed(() => savedGroup.value?.name?.trim() || '')

/**
 * 后端实时数据缓存：
 * dataMap[paramId] = { satelliteTime, paramId, rawValue, paramValue }
 */
const dataMap = shallowRef<Record<string, CustomParamMsg>>({})

function onCustomParamMessage(payload: unknown) {
  // 后端保证为对象：{ satelliteTime, paramId, rawValue, paramValue }
  if (!payload || typeof payload !== 'object') return
  const msg = payload as CustomParamMsg
  const pid = msg?.paramId
  if (!pid) return
  dataMap.value[String(pid)] = msg

  // shallowRef 深层赋值不会触发更新，需要手动触发
  triggerRef(dataMap)
}

function tabStripTitle(win: PackageWindow) {
  const pkg = win.label?.trim() || ''
  if (!groupDisplayName.value) return pkg
  return pkg ? `${groupDisplayName.value} · ${pkg}` : groupDisplayName.value
}

const activeTabKey = ref('')
const windowList = ref<PackageWindow[]>([])
const satelliteSelectionInitialized = ref(false)

function getSatelliteLabelById(satelliteId: string): string {
  const direct = (AITStore.satelliteIdMap as any)[satelliteId]
  if (direct?.label) return String(direct.label)
  const node = Object.values(AITStore.satelliteIdMap || {}).find(
    (item: any) => String(item?.value) === String(satelliteId)
  ) as any
  return String(node?.label || satelliteId)
}

function formatValue(data: CustomParamMsg | undefined) {
  if (!data) return '-'
  const pv = data.paramValue ?? '-'
  const rv = data.rawValue ?? '-'
  if (pv === '-' && rv === '-') return '-'
  return `${pv} (${rv})`
}

/** 无订阅数据时不展示卫星条，避免 Pinia 里仍存 satelliteIds 时与「暂无订阅包数据」占位不一致 */
const selectedSatelliteList = computed(() => {
  if (!props.rows.length) return []
  return (savedGroup.value?.satelliteIds || []).map((satelliteId) => {
    const satId = String(satelliteId)
    return {
      value: satId,
      label: getSatelliteLabelById(satId),
    }
  })
})

const satelliteColumns = computed(() => {
  // 订阅 dataMap，WS 更新后列与单元格会随之重算
  void dataMap.value

  return checkedSatelliteIds.value.map((satelliteId) => {
    const satId = String(satelliteId)
    return {
      key: `sat_${satId}`,
      dataKey: `sat_${satId}`,
      title: getSatelliteLabelById(satId),
      width: 180,
      cellRenderer: ({ rowData }: { rowData: DisplayTableRow }) => {
        const key = rowData.paramIdMap?.[satId]
        const customData = (key && dataMap.value[String(key)]) || undefined
        const value = formatValue(customData)
        const time = customData?.satelliteTime || '-'

        const valueNode =
          value === '-'
            ? h('div', { title: value, class: 'satellite-value' }, value)
            : h('div', { class: 'satellite-value' }, [
                h(FlashText, {
                  value,
                  title: value,
                }),
              ])

        const timeNode = h('div', { class: 'satellite-time' }, time)

        return h('div', { class: 'satellite-header-wrapper' }, [
          valueNode,
          timeNode,
        ])
      },
    }
  })
})

const tableColumns = computed(() => [
  {
    key: 'paramName',
    dataKey: 'paramName',
    title: '参数名称',
    width: 220,
  },
  ...satelliteColumns.value,
])

function buildPackageRows(
  rows: DisplayRow[],
  packageKey: string
): DisplayTableRow[] {
  const satIds = savedGroup.value?.satelliteIds || []
  const satIdToLabel = new Map<string, string>()
  satIds.forEach((id) =>
    satIdToLabel.set(String(id), getSatelliteLabelById(String(id)))
  )
  const labelToSatId = new Map<string, string>()
  satIdToLabel.forEach((label, id) => labelToSatId.set(label, id))

  const rowMap = new Map<string, DisplayTableRow>()
  rows.forEach((item) => {
    // 行数据按「参数名称」去重（同一参数在不同卫星下 paramId 可能不同）
    const rowKey = String(item.paramName || '')
    if (!rowKey) return
    if (!rowMap.has(rowKey)) {
      const base: DisplayTableRow = {
        _uniqueKey: `${packageKey}-${item.paramName}`,
        paramName: item.paramName,
        // 展示列保留一个代表性 id（首次遇到的），卫星列实际取各自 paramIdMap
        paramId: item.paramId,
        paramIdMap: {},
      }
      rowMap.set(rowKey, base)
    }
    const current = rowMap.get(rowKey)!
    const satId =
      labelToSatId.get(item.satelliteName) ||
      (satIdToLabel.has(String(item.satelliteName))
        ? String(item.satelliteName)
        : '')
    if (satId) {
      current.paramIdMap[satId] = item.paramId
    }
  })
  const rowsOut = Array.from(rowMap.values())
  satIds.forEach((id) => {
    const sid = String(id)
    const dk = `sat_${sid}`
    rowsOut.forEach((row) => {
      ;(row as unknown as Record<string, unknown>)[dk] =
        row.paramIdMap[sid] ?? ''
    })
  })
  return rowsOut
}

const groupedPackageWindows = computed<PackageWindow[]>(() => {
  const map = new Map<string, DisplayRow[]>()
  props.rows.forEach((row) => {
    const key = row.sourceLabel?.trim() || '未命名包'
    const bucket = map.get(key) || []
    bucket.push(row)
    map.set(key, bucket)
  })

  return Array.from(map.entries()).map(([key, rows]) => ({
    key,
    label: key,
    value: key,
    rows: buildPackageRows(rows, key),
  }))
})

watch(
  groupedPackageWindows,
  (windows) => {
    windowList.value = windows
    const hasCurrent = windows.some((item) => item.key === activeTabKey.value)
    activeTabKey.value = hasCurrent ? activeTabKey.value : windows[0]?.key || ''
  },
  { immediate: true, deep: true }
)

/** 所有分屏窗口都被关闭时，主动清空分组与卫星勾选，避免顶部卫星条残留 */
watch(
  windowList,
  (list, prev) => {
    if (prev.length > 0 && list.length === 0) {
      monitorStore.clearSavedGroup()
    }
  },
  { deep: true }
)

watch(
  selectedSatelliteList,
  (list) => {
    if (!list.length) {
      satelliteSelectionInitialized.value = false
      monitorStore.setCheckedSatelliteIds([])
      return
    }
    const valid = new Set(list.map((item) => item.value))
    if (!satelliteSelectionInitialized.value) {
      monitorStore.setCheckedSatelliteIds(list.map((item) => item.value))
      satelliteSelectionInitialized.value = true
      return
    }
    monitorStore.setCheckedSatelliteIds(
      checkedSatelliteIds.value.filter((id) => valid.has(id))
    )
  },
  { immediate: true }
)

const generateWindowConfig = (): PackageWindow => ({
  key: `pkg-${Date.now()}`,
  label: '新包',
  value: '',
  rows: [],
})

function emitTabDataForWindow(win: PackageWindow) {
  Bus.$emit(getCustomParamTabChannel(win.key), {
    selectedSatelliteOptions: selectedSatelliteList.value,
    checkedSatelliteIds: checkedSatelliteIds.value,
    columns: tableColumns.value,
    rows: win.rows,
  })
}

function broadcastTabTableData() {
  windowList.value.forEach((win) => emitTabDataForWindow(win))
}

watch(
  [windowList, tableColumns, selectedSatelliteList, checkedSatelliteIds],
  broadcastTabTableData,
  {
    deep: true,
    flush: 'post',
    immediate: true,
  }
)

function onRequestTabData(windowKey: string) {
  const win = windowList.value.find((w) => w.key === windowKey)
  if (win) emitTabDataForWindow(win)
}

function onUpdateSatellites(payload: unknown) {
  if (!Array.isArray(payload)) return
  const valid = new Set(selectedSatelliteList.value.map((item) => item.value))
  const nextIds = payload.map((id) => String(id)).filter((id) => valid.has(id))
  monitorStore.setCheckedSatelliteIds(Array.from(new Set(nextIds)))
}

// 监听在 setup 阶段即注册，避免子组件 mounted 早于父组件 mounted 时丢失 request-tab 事件
Bus.$on?.('onCustomParamMonitorWSMessage', onCustomParamMessage)
Bus.$on?.(CUSTOM_PARAM_REQUEST_TAB, onRequestTabData)
Bus.$on?.(CUSTOM_PARAM_UPDATE_SATELLITES, onUpdateSatellites)

onBeforeUnmount(() => {
  Bus.$off?.('onCustomParamMonitorWSMessage')
  Bus.$off?.(CUSTOM_PARAM_REQUEST_TAB)
  Bus.$off?.(CUSTOM_PARAM_UPDATE_SATELLITES)
})
</script>

<style scoped lang="scss">
.panel {
  border: 1px solid var(--border-dark);
  border-radius: 8px;
  background: var(--fill-dark);
}

.panel-title {
  padding: 10px 12px 0;
  color: var(--text-primary);
  font-size: var(--text-14);
  font-weight: 600;
}

.panel-body {
  padding: 10px 12px 12px;
}

.table-panel {
  flex: 1;
  height: 100%;
  min-height: 0;
  width: 100%;
  display: flex;
  flex-direction: column;
}

.table-body {
  flex: 1;
  min-height: 0;
  overflow: hidden;
  padding: 0;
}

.custom-param-table-shell {
  display: flex;
  flex-direction: column;
}

.custom-param-drag-split {
  flex: 1;
  min-height: 0;
}

/* 与 DragSplit.vue 中 VueDragSplit 占位一致的布局与字号 */
.placeholder-cus {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  width: 100%;

  div {
    font-size: 12px;
    color: var(--text-regular);
  }
}

#telemetry_custom_split_window {
  background: none !important;
  #split_window {
    border-radius: 8px !important;
    background: var(--bg-page) !important;
  }
}

:deep(.el-table) {
  background: var(--tb-bg-page);
}

:deep(.el-table-v2__table),
:deep(.el-table-v2__header-cell) {
  background: var(--tb-bg-page) !important;
}

:deep(.el-table-v2__row) {
  border-bottom: 1px solid var(--border-dark);
}

.satellite-header-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  line-height: 1.1;
}

:deep(.satellite-value) {
  font-size: 12px;
  color: var(--text-primary);
}

:deep(.satellite-time) {
  font-size: 12px;
  color: var(--text-placeholder);
}

/* 以下与 DragSplit.vue 中 :deep(.split_container) 块对齐（标签栏 / 内容区 / 滚动条） */
:deep(.split_container) {
  .split_view_label_box {
    max-width: 100%;
    overflow-x: auto !important;
    overflow-y: hidden !important;
    scrollbar-width: thin !important;
    align-items: center;
    scrollbar-color: var(--fill-darker) var(--fill-light);

    &::-webkit-scrollbar {
      width: 8px !important;
      height: 8px !important;
    }

    &::-webkit-scrollbar-track {
      background: var(--fill-light) !important;
      border-radius: 4px;
    }

    &::-webkit-scrollbar-thumb {
      background: linear-gradient(
        135deg,
        var(--fill-darker) 0%,
        var(--border-dark) 100%
      ) !important;
      border-radius: 4px;
      transition: background 0.3s ease;

      &:hover {
        background: linear-gradient(
          135deg,
          var(--text-regular) 0%,
          var(--fill-darker) 100%
        ) !important;
      }
    }

    .header_item {
      min-width: 160px !important;
    }
  }

  .Resizer.horizontal {
    border: 1px solid transparent !important;
    background: transparent !important;
  }

  .Resizer.vertical {
    background: transparent !important;
    border: 1px solid transparent !important;
  }

  .horizontal,
  .vertical {
    .split_content_wrapper {
      background: none !important;
    }

    .split_view_content_wrapper {
      border-bottom-left-radius: 8px !important;
      border-bottom-right-radius: 8px !important;

      .split_view_content {
        background: var(--fill-dark) !important;
        border-bottom-left-radius: 8px !important;
        border-bottom-right-radius: 8px !important;

        & > div {
          gap: 0 !important;
        }
      }
    }

    .split_view_label_wrapper {
      padding: 4px 8px 0;
      height: 48px !important;
      border-top-left-radius: 8px !important;
      border-top-right-radius: 8px !important;
      border-bottom: 1px solid var(--border-dark);
      background: var(--fill-dark) !important;

      .header_item {
        display: flex;
        justify-content: space-between;
        height: 28px !important;
        border-radius: 4px !important;
        margin-right: 8px;
        background: none !important;
        border: 1px solid var(--border-dark);
        max-width: none !important;

        .text-regular {
          font-size: var(--text-12);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        &.label_active {
          color: var(--text-white) !important;
          background: var(--primary-color) !important;

          .close_inner {
            color: var(--text-white) !important;

            &:hover {
              color: var(--primary-color) !important;
            }
          }
        }
      }

      .add_btn_wrapper {
        display: none !important;
      }

      .split_view_label_action_wrapper {
        display: none !important;
      }
    }
  }
}

.custom-param-tab-strip {
  min-width: 0;
  max-width: 100%;
  line-height: 1.4;
  color: var(--text-regular, var(--text-primary));
}

.custom-param-tab-strip__text {
  display: block;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.custom-param-tab-strip__group {
  color: var(--text-secondary);
  font-weight: 500;
}

.custom-param-tab-strip__sep {
  color: var(--text-placeholder);
  font-weight: 400;
}

.custom-param-tab-strip__pkg {
  font-weight: 400;
}

/* Tab 选中态下分组前缀与包名仍可辨：避免与纯白字完全糊成一片 */
:deep(.header_item.label_active) .custom-param-tab-strip__group,
:deep(.header_item.label_active) .custom-param-tab-strip__sep {
  color: rgba(255, 255, 255, 0.88);
}
</style>
