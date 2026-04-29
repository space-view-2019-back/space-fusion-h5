<template>
  <div class="subpackage-data-row">
    <div class="subpackage-data-card">
      <PacketMetaInfo
        :gather-time-text="gatherTimeText"
        :satellite-options="satelliteOptions"
        :selected-satellite-key="selectedSatelliteKey"
        :tm-pkg-head="tmPkgHead"
        :tm-pkg-code="displayPkgCode"
        :tm-pkg-data="tmPkgData"
        @satellite-change="handleSatelliteChange"
      />
      <div class="subpackage-data-table">
        <div :class="['table-panel', rootClass]" :id="uniqueId">
          <el-auto-resizer>
            <template #default="{ width, height }">
              <el-table-v2
                class="frame-single-v2"
                :columns="visibleColumns"
                :data="filteredTableData"
                :cell-props="cellProps"
                :width="width"
                :height="height"
                :row-height="36"
                :header-height="40"
                fixed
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
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import Bus from '@satManager/utils/eventbus'

import { computed, h, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import type { Column } from 'element-plus'

import { aitMultipleRealTimeTelemetryStore } from '@/store/modules/aitMultipleRealTimeTelemetry'

import { useColumnResize } from '../../aitMultipleRealTimeTelemetry/hooks/useColumnResize'
import { useHoverHighlight } from '../../telemetryFrameMonitor/hooks/useHoverHighlight'
import PacketMetaInfo from './PacketMetaInfo.vue'

interface TmPkgHeadData {
  version?: number
  type?: number
  auxiliaryGuidFlag?: number
  applicationProcessDiscern?: string
  splitFlag?: number
  sequenceCount?: number
  packageLength?: number
  alertCount?: number
}

interface SubpackageMonitorMessage {
  starCode?: string | number
  tmPkgCode?: string
  tmPkgData?: string
  gatherTime?: string
  tmPkgHead?: TmPkgHeadData
  tmPkg?: string[]
}

const AITStore = aitMultipleRealTimeTelemetryStore()
const { rootClass, uniqueId, cellProps } = useHoverHighlight()
const { columnWidths, createResizableHeader } = useColumnResize()

columnWidths.value['column-n-1'] = 60
columnWidths.value.pkgCode = 180
columnWidths.value.code = 180
columnWidths.value.name = 220
columnWidths.value.value = 220

const rowLength = computed(() =>
  Math.max(1, Number(AITStore.telemetryFrameLength || 3))
)

const dynamicColumns = computed(() =>
  Array.from({ length: rowLength.value }, (_, index) => ({
    key: `W${index}`,
    dataKey: `W${index}`,
    title: `W${index}`,
    width: Math.max(60, String(index).length * 20 + 20),
  }))
)

const tableColumns = computed<Column<any>[]>(() => {
  const seqColumn: Column<any> = {
    key: 'index',
    dataKey: 'index',
    title: '序号',
    width: columnWidths.value['column-n-1'],
    align: 'center',
    headerCellRenderer: createResizableHeader('序号', 'column-n-1'),
    cellRenderer: ({ rowIndex }: { rowIndex: number }) =>
      h(
        'span',
        { class: 'frame-cell-text', title: String(rowIndex + 1) },
        String(rowIndex + 1)
      ),
  }

  const pkgColumns = dynamicColumns.value.map((column) => ({
    ...column,
    align: 'center' as const,
    cellRenderer: ({ rowData, rowIndex }: { rowData: any; rowIndex: number }) =>
      h(
        'span',
        {
          class: 'frame-cell-text',
          title: String(rowData?.[column.dataKey] ?? ''),
          onClick: (event: MouseEvent) =>
            handleCellClick(rowIndex, String(column.dataKey), event),
        },
        String(rowData?.[column.dataKey] ?? '')
      ),
  }))

  return [seqColumn, ...pkgColumns]
})

const visibleColumns = computed(() => {
  return tableColumns.value
})

const tableData = ref<any[]>([])
const gatherTimeText = ref('')
const selectedSatelliteKey = ref('')
const tmPkgHead = ref<TmPkgHeadData | null>(null)
const tmPkgCode = ref('')
const tmPkgData = ref('')
const rawTmPkg = ref<string[]>([])
const currentMessageStarCode = ref('')
const clickPopup = ref({
  visible: false,
  x: 0,
  y: 0,
  text: '',
})
let popupTimer: ReturnType<typeof setTimeout> | null = null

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

const displayPkgCode = computed(() => {
  const selectedPkgCode = String(
    (AITStore.selectedPackages?.[0] as any)?.pkgCode || ''
  )
  if (selectedPkgCode) {
    const [code] = selectedPkgCode.split('_')
    return code || selectedPkgCode
  }
  return tmPkgCode.value || ''
})

const clearSubpackageDisplay = () => {
  tableData.value = []
  rawTmPkg.value = []
  currentMessageStarCode.value = ''
  gatherTimeText.value = ''
  tmPkgHead.value = null
  tmPkgCode.value = ''
  tmPkgData.value = ''
}

const filteredTableData = computed(() => {
  if (!selectedSatelliteKey.value) {
    return tableData.value
  }
  // starCode 与卫星 id 不是同一个字段，不在此处做强过滤，避免误过滤导致无数据
  return tableData.value.filter((row: any) => {
    return Boolean(row)
  })
})

const handleSatelliteChange = (key: string) => {
  if (selectedSatelliteKey.value === key) return
  Bus.$emit('clearSubpackageMonitorDisplay')
  selectedSatelliteKey.value = key
  AITStore.setCurrentWindow(key)
}

watch(
  () => satelliteOptions.value,
  (options) => {
    if (!options.length) {
      selectedSatelliteKey.value = ''
      clearSubpackageDisplay()
      return
    }
    const exists = options.some(
      (item) => item.value === selectedSatelliteKey.value
    )
    if (!exists) {
      selectedSatelliteKey.value = options[0]!.value
    }
    if (selectedSatelliteKey.value) {
      AITStore.setCurrentWindow(selectedSatelliteKey.value)
    }
  },
  { immediate: true, deep: true }
)

const splitPackageRowsByLength = (
  bytes: string[],
  length: number,
  starCode: string
) => {
  const safeLength = Math.max(1, Number(length) || 1)
  const rows: Array<Record<string, string>> = []
  for (let rowStart = 0; rowStart < bytes.length; rowStart += safeLength) {
    const row: Record<string, string> = {
      starCode,
    }
    for (let index = 0; index < safeLength; index += 1) {
      row[`W${index}`] = bytes[rowStart + index] ?? ''
    }
    rows.push(row)
  }
  return rows
}

const getPackageDataIndex = (rowIndex: number, field: string) => {
  const colIndex = Number.parseInt(field.replace('W', ''), 10)
  if (!Number.isFinite(colIndex) || colIndex < 0) return ''
  return rowIndex * rowLength.value + colIndex + 1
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

  const index = getPackageDataIndex(rowIndex, field)
  const tableContainerEl = document.getElementById(uniqueId)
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

const parseSubpackageMessage = (
  payload: unknown
): SubpackageMonitorMessage | null => {
  if (!payload) return null

  let parsed: any = payload
  if (typeof parsed === 'string') {
    try {
      parsed = JSON.parse(parsed)
    } catch {
      return null
    }
  }

  if (Array.isArray(parsed) && parsed.length) {
    parsed = parsed[0]
  }

  if (parsed?.tmPkg) return parsed
  if (parsed?.data?.tmPkg) return parsed.data

  return null
}

const handleSubpackageMonitorWSMessage = (payload: unknown) => {
  const message = parseSubpackageMessage(payload)
  if (!message) return

  const currentSatelliteId = String(selectedSatelliteKey.value || '')
  const selectedPackage = AITStore.selectedPackages?.[0] as any
  const currentPkgId =
    selectedPackage?.pkgId && currentSatelliteId
      ? String(selectedPackage.pkgId[currentSatelliteId] || '')
      : ''
  const expectedStarCode = currentPkgId.includes('_')
    ? currentPkgId.split('_')[0]
    : ''

  const messageStarCode = String(message.starCode || '')
  if (
    expectedStarCode &&
    messageStarCode &&
    messageStarCode !== expectedStarCode
  ) {
    return
  }

  const pkgBytes = Array.isArray(message.tmPkg) ? message.tmPkg : []
  rawTmPkg.value = pkgBytes
  currentMessageStarCode.value = messageStarCode
  tableData.value = splitPackageRowsByLength(
    rawTmPkg.value,
    rowLength.value,
    currentMessageStarCode.value
  )
  gatherTimeText.value = String(message.gatherTime || '')
  tmPkgHead.value = message.tmPkgHead || null
  tmPkgCode.value = String(message.tmPkgCode || '')
  tmPkgData.value = String(message.tmPkgData || '')
}

watch(
  () => rowLength.value,
  () => {
    if (!rawTmPkg.value.length) return
    tableData.value = splitPackageRowsByLength(
      rawTmPkg.value,
      rowLength.value,
      currentMessageStarCode.value
    )
  }
)

onMounted(() => {
  Bus.$on('onSubpackageMonitorWSMessage', handleSubpackageMonitorWSMessage)
  Bus.$on('clearSubpackageMonitorDisplay', clearSubpackageDisplay)
})

onBeforeUnmount(() => {
  Bus.$off('onSubpackageMonitorWSMessage')
  Bus.$off('clearSubpackageMonitorDisplay')
  if (popupTimer) {
    clearTimeout(popupTimer)
    popupTimer = null
  }
})
</script>

<style scoped lang="scss">
.table-panel {
  display: flex;
  flex: 1;
  min-height: 0;
  border-radius: 0;
  background: var(--tb-bg-page);
  overflow: hidden;
}

.subpackage-data-row {
  display: flex;
  flex: 1;
  min-height: 0;
  flex-direction: column;
}

.subpackage-data-card {
  display: flex;
  flex: 1;
  min-height: 0;
  flex-direction: column;
  border: 1px solid var(--border-dark);
  border-radius: 8px;
  overflow: hidden;
  background: var(--tb-bg-page);
}

.subpackage-data-title {
  color: var(--text-regular);
  font-size: var(--text-12);
  white-space: nowrap;
}

.subpackage-data-table {
  position: relative;
  display: flex;
  flex: 1;
  min-height: 0;
  border-top: 1px solid var(--border-dark);
  overflow: hidden;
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

.frame-single-v2 {
  flex: 1;
  min-height: 0;
}

:deep(.resizable-header-wrapper) {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

:deep(.column-resize-handle) {
  position: absolute;
  right: 0;
  top: 0;
  bottom: 0;
  width: 8px;
  cursor: col-resize;
  z-index: 10;
  background: transparent;
  transition: background 0.2s;

  &:hover {
    background: var(--el-color-primary);
    opacity: 0.3;
  }

  &::before {
    content: '';
    position: absolute;
    right: 3px;
    top: 50%;
    transform: translateY(-50%);
    width: 2px;
    height: 20px;
    background: var(--el-color-primary);
    opacity: 0.1;
  }
}

:deep(.el-table-v2__header-cell) {
  background: var(--fill-dark) !important;
}

:deep(.el-table-v2__row-cell) {
  background: var(--tb-bg-page) !important;
}

:deep(.cell-hover) {
  background: var(--el-table-row-hover-bg-color) !important;

  .frame-cell-text {
    color: var(--text-primary) !important;
  }
}
</style>
