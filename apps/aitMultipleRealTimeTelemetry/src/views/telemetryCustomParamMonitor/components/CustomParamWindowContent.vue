<template>
  <div class="window-content">
    <SatelliteSelectBar
      :model-value="checkedSatelliteIds"
      :options="selectedSatelliteOptions"
      class="window-satellite-strip"
      @update:model-value="handleSatelliteIdsChange"
    />

    <div class="window-table-wrap">
      <el-auto-resizer>
        <template #default="{ height, width }">
          <el-table-v2
            v-if="width > 0"
            :key="tableV2StableKey"
            :columns="columns"
            :data="rows"
            row-key="_uniqueKey"
            :width="width"
            :height="height - 2"
            :row-height="40"
            fixed
          />
        </template>
      </el-auto-resizer>
    </div>
  </div>
</template>

<script setup lang="ts">
import Bus from '@satManager/utils/eventbus'

import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

import { useColumnResize } from '@/views/aitMultipleRealTimeTelemetry/hooks/useColumnResize'

import {
  CUSTOM_PARAM_REQUEST_TAB,
  CUSTOM_PARAM_UPDATE_SATELLITES,
  getCustomParamTabChannel,
} from '../constants/customParamDisplayBus'
import SatelliteSelectBar from './SatelliteSelectBar.vue'

defineOptions({
  name: 'CustomParamWindowContent',
})

const props = defineProps<{
  /** 与 VueDragSplit window.key 一致，用于 EventBus 定向投递 */
  windowKey: string
}>()

const rawColumns = ref<any[]>([])
const rows = ref<any[]>([])
const selectedSatelliteOptions = ref<Array<{ value: string; label: string }>>(
  []
)
const checkedSatelliteIds = ref<string[]>([])
/** 兜底全选仅在首包初始化时触发一次，避免用户取消全选后被反向强制全选 */
const didInitDefaultSatelliteSelection = ref(false)

const { columnWidths, createResizableHeader } = useColumnResize()

/** 将接收到的列配置包装上可拖拽列宽表头 */
const columns = computed(() =>
  rawColumns.value.map((col) => {
    const key = String(col.key)
    return {
      ...col,
      width: columnWidths.value[key] ?? col.width,
      headerCellRenderer: createResizableHeader(col.title, key),
    }
  })
)

const tableV2StableKey = computed(
  () =>
    `${rows.value?.length ?? 0}:${(rawColumns.value || [])
      .map((c) => String(c?.key ?? ''))
      .join('|')}`
)

function onTabPayload(payload: {
  columns: any[]
  rows: any[]
  selectedSatelliteOptions?: Array<{ value: string; label: string }>
  checkedSatelliteIds?: string[]
}) {
  const nextOptions = payload.selectedSatelliteOptions ?? []
  const nextChecked = payload.checkedSatelliteIds ?? []
  selectedSatelliteOptions.value = nextOptions
  // EventBus 兜底：父级尚未完成默认勾选初始化时，子级按当前选项全选并回传
  if (
    !didInitDefaultSatelliteSelection.value &&
    nextOptions.length > 0 &&
    nextChecked.length === 0
  ) {
    didInitDefaultSatelliteSelection.value = true
    handleSatelliteIdsChange(nextOptions.map((item) => String(item.value)))
  } else {
    checkedSatelliteIds.value = nextChecked
  }

  const newColumns: any[] = payload.columns ?? []
  // 初始化新增列的默认宽度
  newColumns.forEach((col) => {
    const key = String(col.key)
    if (columnWidths.value[key] === undefined) {
      columnWidths.value[key] = col.width ?? 160
    }
  })
  rawColumns.value = newColumns
  rows.value = payload.rows ?? []
}

function handleSatelliteIdsChange(ids: string[]) {
  checkedSatelliteIds.value = ids
  Bus.$emit(CUSTOM_PARAM_UPDATE_SATELLITES, ids)
}

onMounted(() => {
  const channel = getCustomParamTabChannel(props.windowKey)
  Bus.$on(channel, onTabPayload)
  Bus.$emit(CUSTOM_PARAM_REQUEST_TAB, props.windowKey)
})

onBeforeUnmount(() => {
  Bus.$off(getCustomParamTabChannel(props.windowKey))
})
</script>

<style scoped lang="scss">
.window-content {
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.window-satellite-strip {
  flex: none;
}

.window-table-wrap {
  flex: 1;
  min-height: 0;
  min-width: 0;
}

:deep(.el-table-v2__table),
:deep(.el-table-v2__header-cell) {
  background-color: var(--tb-bg-page) !important;
}

:deep(.el-table-v2__header-row) {
  color: var(--text-regular);
}

:deep(.el-table-v2__cell-text) {
  color: var(--text-regular);
}

:deep(.el-table-v2__row) {
  position: relative;
  transition: none !important;
  border: none !important;

  &::after {
    content: ' ';
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 1px;
    background: var(--border-dark);
    pointer-events: none;
  }
}

:deep(.satellite-header-wrapper) {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  line-height: 1.1;
  width: 100%;
}

:deep(.satellite-value) {
  font-size: 12px;
  color: var(--text-primary);
}

:deep(.satellite-time) {
  font-size: 12px;
  color: var(--text-placeholder);
}

// 可拖拽列宽表头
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
    transition: background 0.2s;
  }

  &:hover::before {
    background: var(--el-color-primary);
  }
}
</style>
