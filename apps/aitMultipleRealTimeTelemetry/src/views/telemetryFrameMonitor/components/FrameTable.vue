<template>
  <div
    :class="['frame-table-container', rootClass]"
    :id="uniqueId"
    ref="tableContainerRef"
  >
    <template v-if="satelliteOptions.length">
      <div class="table-header">
        <div class="gather-time-box">
          <span class="gather-time-label">采集时间</span>
          <span class="gather-time-value">{{ gatherTimeText || '--' }}</span>
        </div>
        <div class="satellite-tags">
          <button
            v-for="option in satelliteOptions"
            :key="option.value"
            type="button"
            class="satellite-tag"
            :class="{ active: selectedSatelliteKey === option.value }"
            @click="handleSatelliteChange(option.value)"
          >
            {{ option.label }}
          </button>
        </div>
      </div>
      <div class="frame-table-wrap" :key="selectedSatelliteKey">
        <el-auto-resizer>
          <template #default="{ width, height }">
            <el-table-v2
              :columns="tableColumns"
              :data="nestedTableData"
              :cell-props="cellProps"
              :width="width"
              :height="height"
              :row-height="32"
              :header-height="40"
              fixed
              :row-class="getRowClass"
              class="frame-single-v2"
            />
          </template>
        </el-auto-resizer>
      </div>
      <div
        v-if="clickPopup.visible"
        class="cell-index-popup"
        :style="{ left: `${clickPopup.x}px`, top: `${clickPopup.y}px` }"
      >
        {{ clickPopup.text }}
      </div>
    </template>
    <div v-else class="placeholder_cus">
      <div>请先在上方选择卫星</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import Bus from '@satManager/utils/eventbus'
import { useResizeObserver } from '@vueuse/core'
import { debounce } from 'lodash-es'

import {
  computed,
  h,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  watch,
} from 'vue'

import type { Column } from 'element-plus'

import { aitMultipleRealTimeTelemetryStore } from '@/store/modules/aitMultipleRealTimeTelemetry'

import { FrameMonitorMessage, splitFrameRowsByLength } from '../hooks/table'
import { useHoverHighlight } from '../hooks/useHoverHighlight'
import { useFrameTable } from '../hooks/useTable'

defineOptions({
  name: 'FrameTable',
})

// 单表数据：切换卫星时会清空并切换到新卫星数据
const nestedTableData = shallowRef<unknown[]>([])

const AITStore = aitMultipleRealTimeTelemetryStore()
// 与后续真实数据衔接前的占位列：由“遥测帧长度”决定动态列数量
const staticPlaceholderColumns = computed(() => {
  const length = Math.max(1, Number(AITStore.telemetryFrameLength || 3))
  return Array.from({ length }, (_, index) => ({
    field: `W${index}`,
    title: `W${index}`,
    width: Math.max(60, String(index).length * 20 + 20),
  }))
})

const { tableContainerRef } = useFrameTable()
const tableHeight = ref(320)

const satelliteOptions = computed(() =>
  (AITStore.selectedSatelliteList || [])
    .map((satellite: any) => {
      const value = String(satellite?.value || satellite?.id || '')
      const label =
        satellite?.label || satellite?.name || satellite?.cnName || value
      return { value, label }
    })
    .filter((item) => item.value)
)
const selectedSatelliteKey = ref('')
const frameRowLength = computed(() =>
  Math.max(1, Number(AITStore.telemetryFrameLength || 3))
)
const gatherTimeText = ref('')
const clickPopup = ref({
  visible: false,
  x: 0,
  y: 0,
  text: '',
})
let popupTimer: ReturnType<typeof setTimeout> | null = null
const seqColumnWidth = 60
const { rootClass, uniqueId, cellProps } = useHoverHighlight()

const getRowClass = ({ rowIndex }: { rowIndex: number }) =>
  rowIndex % 2 === 1 ? 'frame-row-striped' : ''

const handleSatelliteChange = (key: string) => {
  if (selectedSatelliteKey.value === key) return
  selectedSatelliteKey.value = key
  AITStore.setCurrentWindow(key)
  // 单选切换卫星时不保留旧数据
  nestedTableData.value = []
  gatherTimeText.value = ''
}

const updateTableHeight = () => {
  if (!tableContainerRef.value) return
  const containerHeight = tableContainerRef.value.clientHeight
  const headerHeight = satelliteOptions.value.length ? 40 : 0
  tableHeight.value = Math.max(220, containerHeight - headerHeight)
}

const debouncedResize = debounce(() => {
  updateTableHeight()
}, 300)

useResizeObserver(tableContainerRef, debouncedResize)

watch(
  () => satelliteOptions.value,
  (options) => {
    if (!options.length) {
      selectedSatelliteKey.value = ''
      nestedTableData.value = []
      gatherTimeText.value = ''
      updateTableHeight()
      return
    }

    const exists = options.some(
      (item) => item.value === selectedSatelliteKey.value
    )
    if (!exists) {
      selectedSatelliteKey.value = options[0]!.value
      AITStore.setCurrentWindow(options[0]!.value)
      nestedTableData.value = []
      gatherTimeText.value = ''
    }
    updateTableHeight()
  },
  { immediate: true, deep: true }
)

watch(
  () => selectedSatelliteKey.value,
  () => {
    nestedTableData.value = []
    gatherTimeText.value = ''
    Bus.$emit('clearFrameMonitorChart')
    updateTableHeight()
  },
  { immediate: false }
)

const parseFrameMessage = (payload: unknown): FrameMonitorMessage | null => {
  if (!payload) return null

  let parsed: any = payload
  if (typeof parsed === 'string') {
    try {
      parsed = JSON.parse(parsed)
    } catch {
      return null
    }
  }

  if (parsed?.tmFrameData) {
    return parsed
  }

  if (parsed?.data?.tmFrameData) {
    return parsed.data
  }

  return null
}

const getFrameDataIndex = (rowIndex: number, field: string) => {
  const colIndex = Number.parseInt(field.replace('W', ''), 10)
  if (!Number.isFinite(colIndex) || colIndex < 0) return ''
  // 采用 1 基下标：例如帧长 30 时，第二行第二列为 32
  return rowIndex * frameRowLength.value + colIndex + 1
}

const handleCellClick = (
  rowIndex: number,
  field: string,
  event: MouseEvent | undefined
) => {
  if (!field || !/^W\d+$/.test(field)) return
  const colIndex = Number.parseInt(field.replace('W', ''), 10)
  if (!Number.isFinite(colIndex) || colIndex < 0) {
    clickPopup.value.visible = false
    return
  }

  const index = getFrameDataIndex(rowIndex, field)
  const tableContainerEl = tableContainerRef.value
  if (!index || !tableContainerEl || !event) {
    clickPopup.value.visible = false
    return
  }

  const rect = tableContainerEl.getBoundingClientRect()
  const popupOffsetX = 10
  const popupOffsetY = 10

  clickPopup.value = {
    visible: true,
    x: event.clientX - rect.left + popupOffsetX,
    y: event.clientY - rect.top + popupOffsetY,
    text: `字节序号：${index}`,
  }

  if (popupTimer) {
    clearTimeout(popupTimer)
  }
  popupTimer = setTimeout(() => {
    clickPopup.value.visible = false
    popupTimer = null
  }, 2000)
}

const tableColumns = computed<Column<any>[]>(() => {
  const seqColumn: Column<any> = {
    key: 'seq',
    dataKey: 'seq',
    title: '序号',
    width: seqColumnWidth,
    fixed: true,
    align: 'center',
    cellRenderer: ({ rowIndex }) =>
      h('span', { class: 'frame-cell-text' }, String(rowIndex + 1)),
  }

  const dynamicColumns = staticPlaceholderColumns.value.map((col) => ({
    key: col.field,
    dataKey: col.field,
    title: col.title,
    width: col.width,
    align: 'center' as const,
    cellRenderer: ({ rowData, rowIndex }: { rowData: any; rowIndex: number }) =>
      h(
        'span',
        {
          class: 'frame-cell-text',
          title: String(rowData?.[col.field] ?? ''),
          onClick: (event: MouseEvent) =>
            handleCellClick(rowIndex, col.field, event),
        },
        String(rowData?.[col.field] ?? '')
      ),
  }))

  return [seqColumn, ...dynamicColumns]
})

const handleFrameMonitorWSMessage = (payload: unknown) => {
  const message = parseFrameMessage(payload)
  if (!message) return

  const currentSatelliteId = selectedSatelliteKey.value
  if (!currentSatelliteId) return

  if (String(message.satelliteId || '') !== currentSatelliteId) return

  nestedTableData.value = splitFrameRowsByLength(message, frameRowLength.value)
  gatherTimeText.value = String(message.gatherTime || '')
}

onMounted(() => {
  Bus.$on('onFrameMonitorWSMessage', handleFrameMonitorWSMessage)
})

onBeforeUnmount(() => {
  debouncedResize.cancel()
  Bus.$off('onFrameMonitorWSMessage')
  if (popupTimer) {
    clearTimeout(popupTimer)
    popupTimer = null
  }
})
</script>

<style scoped lang="scss">
.frame-table-container {
  position: relative;
  height: 100%;
  border-radius: 8px;
  border: 1px solid var(--border-dark);
  background: var(--fill-dark);
  overflow: hidden;
}

.table-header {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 40px;
  padding: 0 12px;
  border-bottom: 1px solid var(--border-dark);
  background: var(--tb-bg-page);

  .table-title {
    font-size: 12px;
    color: var(--text-regular);
  }

  .satellite-tags {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 10px;
    overflow-x: auto;
    white-space: nowrap;
    min-width: 0;
    padding-bottom: 2px;
  }

  .gather-time-box {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 26px;
    padding: 0 10px;
    border-radius: 6px;
    border: 1px solid var(--border-dark);
    background: var(--fill-dark);
    white-space: nowrap;
  }

  .gather-time-label {
    color: var(--text-regular);
    font-size: 12px;
  }

  .gather-time-value {
    color: var(--text-primary);
    font-size: 12px;
    font-weight: 500;
    font-variant-numeric: tabular-nums;
  }

  .satellite-tag {
    height: 24px;
    line-height: 22px;
    padding: 0 10px;
    border: 1px solid var(--border-dark);
    border-radius: 4px;
    min-width: 95px;
    background: transparent;
    color: var(--text-regular);
    font-size: 12px;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      border-color: var(--primary-color);
      color: var(--primary-color);
    }

    &.active {
      background: var(--primary-color);
      border-color: var(--primary-color);
      color: var(--text-white);
    }
  }
}

.cell-index-popup {
  position: absolute;
  z-index: 20;
  max-width: 320px;
  padding: 6px 10px;
  border: 1px solid var(--border-dark);
  border-radius: 4px;
  background: var(--tb-bg-page);
  color: var(--text-primary);
  font-size: 12px;
  line-height: 1.2;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  pointer-events: none;
}

.frame-table-wrap {
  display: flex;
  height: calc(100% - 40px);
  min-height: 0;
  flex-direction: column;
  box-sizing: border-box;
  padding: 0 8px 8px;
  overflow: hidden;
}

.frame-single-v2 {
  flex: 1;
  min-height: 0;
}

:deep(.cell-hover) {
  background: var(--el-table-row-hover-bg-color) !important;

  .frame-cell-text {
    color: var(--text-primary) !important;
  }
}

.placeholder_cus {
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

.status-tag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0 5px;
  height: 20px;
  border-radius: 4px;
  font-size: 12px;
  line-height: 1;

  &.status-success {
    color: var(--success-color);
    background-color: var(--tag-bg-success-9);
    border: 1px solid var(--tag-border-success);
  }

  &.status-danger {
    color: var(--error-color);
    background-color: rgba(222, 71, 83, 0.1);
    border: 1px solid var(--error-color);
  }
}
</style>
