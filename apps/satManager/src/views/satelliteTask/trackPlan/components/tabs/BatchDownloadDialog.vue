<template>
  <Dialog
    title="批量下载"
    v-model:visible="visible"
    width="1500px"
    destroy-on-close
    class="batch-download-dialog"
    @close="handleClose"
  >
    <div class="batch-download-dialog__body">
      <div class="batch-download-dialog__table-shell">
        <vxe-table
          border
          align="center"
          :data="dialogRows"
          max-height="500"
          :row-config="{ useKey: true, keyField: 'id', isHover: true }"
          class="batch-download-table"
        >
          <vxe-column type="seq" title="序号" width="56" fixed="left" />

          <vxe-column title="卫星名称" width="160" fixed="left">
            <template #default="{ row }">
              <div class="satellite-card">
                <span class="satellite-card__name">
                  {{ getSatelliteName(row) }}
                </span>
              </div>
            </template>
          </vxe-column>

          <vxe-column title="轨控首次启动时刻（BJT）" min-width="160">
            <template #default="{ row }">
              {{ getFirstThrusterStartTime(row) }}
            </template>
          </vxe-column>

          <vxe-column title="首批次预计变轨量（m）" min-width="100">
            <template #default="{ row }">
              {{ formatPlannedDeltaA(row) }}
            </template>
          </vxe-column>

          <vxe-column title="预估首批次变轨燃料消耗（g）" min-width="120">
            <template #default="{ row }">
              {{ formatEstimatedFuelConsumption(row) }}
            </template>
          </vxe-column>

          <vxe-colgroup title="首批轨控">
            <vxe-column
              v-for="opt in fileOptions"
              :key="`first-col-${opt.value}`"
              width="120"
            >
              <template #header>
                <div class="col-file-header">
                  <Checkbox
                    :model-value="isColumnAllChecked('firstBatch', opt.value)"
                    :indeterminate="
                      isColumnIndeterminate('firstBatch', opt.value)
                    "
                    @change="
                      (val: boolean) =>
                        handleColumnCheckAll('firstBatch', opt.value, val)
                    "
                  />
                  <span class="col-file-header__label">
                    {{ opt.label }}
                  </span>
                </div>
              </template>
              <template #default="{ row }">
                <div
                  v-if="row.id && selectionMap[row.id]"
                  class="file-chip file-chip--solo"
                  :class="[
                    `file-chip--${getFileTypeModifier(opt.value)}`,
                    {
                      'is-selected': isFileSelected(
                        row.id,
                        'firstBatch',
                        opt.value
                      ),
                    },
                  ]"
                  @click="toggleFile(row.id, 'firstBatch', opt.value)"
                >
                  <!-- <span class="file-chip__check" /> -->
                  <span class="file-chip__label">{{ opt.label }}</span>
                </div>
              </template>
            </vxe-column>
          </vxe-colgroup>

          <vxe-colgroup title="预报周期内">
            <vxe-column
              v-for="opt in fileOptions"
              :key="`forecast-col-${opt.value}`"
              width="120"
            >
              <template #header>
                <div class="col-file-header">
                  <Checkbox
                    :model-value="isColumnAllChecked('forecast', opt.value)"
                    :indeterminate="
                      isColumnIndeterminate('forecast', opt.value)
                    "
                    @change="
                      (val: boolean) =>
                        handleColumnCheckAll('forecast', opt.value, val)
                    "
                  />
                  <span class="col-file-header__label">
                    {{ opt.label }}
                  </span>
                </div>
              </template>
              <template #default="{ row }">
                <div
                  v-if="row.id && selectionMap[row.id]"
                  class="file-chip file-chip--solo"
                  :class="[
                    `file-chip--${getFileTypeModifier(opt.value)}`,
                    {
                      'is-selected': isFileSelected(
                        row.id,
                        'forecast',
                        opt.value
                      ),
                    },
                  ]"
                  @click="toggleFile(row.id, 'forecast', opt.value)"
                >
                  <!-- <span class="file-chip__check" /> -->
                  <span class="file-chip__label">{{ opt.label }}</span>
                </div>
              </template>
            </vxe-column>
          </vxe-colgroup>

          <vxe-column title="操作" width="80" fixed="right">
            <template #default="{ row }">
              <Button
                type="danger"
                link
                size="small"
                @click="handleRemoveRow(row)"
              >
                移除
              </Button>
            </template>
          </vxe-column>

          <template #empty>
            <span class="table-empty-text">暂无可下载数据</span>
          </template>
        </vxe-table>
      </div>
    </div>

    <template #footer>
      <div class="batch-download-dialog__footer">
        <Button
          size="small"
          :disabled="!getSelectableRowIds().length"
          @click="handleGlobalCheckAll(!isGlobalAllChecked)"
        >
          {{ isGlobalAllChecked ? '取消全选' : '全选' }}
        </Button>
        <div class="batch-download-dialog__footer-actions">
          <Button size="small" @click="handleClose">取消</Button>
          <Button
            type="primary"
            size="small"
            :loading="submitting"
            :disabled="!hasSelectedFiles"
            @click="handleSubmit"
          >
            发起下载任务
          </Button>
        </div>
      </div>
    </template>
  </Dialog>
</template>

<script lang="ts" setup>
import { computed, reactive, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { Button, Checkbox, Dialog } from '@monorepo/ui'

import type { BAlnesOrbitCtl } from '@/api/generated/sat-space-dynamics'
import type { OrbitDownloadItemBOTypesEnum } from '@/api/generated/sat-space-dynamics/models/orbit-download-item-bo'
import { OrbitDownloadItemBOTypesEnum as FileTypeEnum } from '@/api/generated/sat-space-dynamics/models/orbit-download-item-bo'
import { orbitControlStore } from '@/store/modules/orbitControl'
import { AlnesOrbitCalcApi } from '@/utils/generatedRequest'

interface Props {
  rows: BAlnesOrbitCtl[]
}

type FileGroupKey = 'firstBatch' | 'forecast'

const props = defineProps<Props>()
const visible = defineModel<boolean>({ default: false })

const orbitStore = orbitControlStore()
const submitting = ref(false)

const fileOptions = [
  { label: '星历文件', shortLabel: 'TXT', value: FileTypeEnum.TXT },
  { label: '策略报表', shortLabel: 'XLS', value: FileTypeEnum.EXCEL },
  { label: '轨控指令', shortLabel: 'ZIP', value: FileTypeEnum.CTL },
] as const

const ALL_FILE_TYPES: OrbitDownloadItemBOTypesEnum[] = fileOptions.map(
  (opt) => opt.value
)

const TOTAL_FILE_COUNT = ALL_FILE_TYPES.length * 2

interface RowFileSelection {
  firstBatch: OrbitDownloadItemBOTypesEnum[]
  forecast: OrbitDownloadItemBOTypesEnum[]
}

const selectionMap = reactive<Record<string, RowFileSelection>>({})

const dialogRows = ref<BAlnesOrbitCtl[]>([])

const selectedFileCount = computed(() =>
  Object.values(selectionMap).reduce(
    (sum, sel) => sum + sel.firstBatch.length + sel.forecast.length,
    0
  )
)

const DEFAULT_FIRST_BATCH: OrbitDownloadItemBOTypesEnum[] = [FileTypeEnum.CTL]
const DEFAULT_FORECAST: OrbitDownloadItemBOTypesEnum[] = [
  FileTypeEnum.TXT,
  FileTypeEnum.EXCEL,
]

const initSelectionMap = () => {
  Object.keys(selectionMap).forEach((key) => delete selectionMap[key])
  dialogRows.value.forEach((row) => {
    if (!row.id) return
    selectionMap[row.id] = {
      firstBatch: [...DEFAULT_FIRST_BATCH],
      forecast: [...DEFAULT_FORECAST],
    }
  })
}

const handleRemoveRow = (row: BAlnesOrbitCtl) => {
  if (!row.id) return
  dialogRows.value = dialogRows.value.filter((item) => item.id !== row.id)
  delete selectionMap[row.id]
}

const hasSelectedFiles = computed(() => selectedFileCount.value > 0)

const isGlobalAllChecked = computed(() => {
  const rowIds = getSelectableRowIds()
  if (rowIds.length === 0) return false
  return rowIds.every((rowId) => isRowAllChecked(rowId))
})

const isFileSelected = (
  rowId: string,
  group: FileGroupKey,
  type: OrbitDownloadItemBOTypesEnum
) => selectionMap[rowId]?.[group].includes(type) ?? false

const FILE_TYPE_MODIFIER: Record<OrbitDownloadItemBOTypesEnum, string> = {
  [FileTypeEnum.TXT]: 'txt',
  [FileTypeEnum.EXCEL]: 'excel',
  [FileTypeEnum.CTL]: 'ctl',
}

const getFileTypeModifier = (type: OrbitDownloadItemBOTypesEnum) =>
  FILE_TYPE_MODIFIER[type] ?? 'txt'

const getSatelliteName = (row: BAlnesOrbitCtl) =>
  (row.satelliteId
    ? orbitStore.satelliteIdToNameMap[row.satelliteId]
    : undefined) ||
  row.satelliteName ||
  '-'

const getFirstPlanResult = (row: BAlnesOrbitCtl) =>
  row.conditionDetail?.firstPlan?.fureq13OrbitControlResult

const getFirstThrusterStartTime = (row: BAlnesOrbitCtl) =>
  getFirstPlanResult(row)?.ignitionTimings?.[0]?.thrusterStartTime || '-'

const formatNumInt = (val: number | undefined | null): string => {
  if (val === undefined || val === null) return '-'
  const num = Number(val)
  return Number.isNaN(num) ? '-' : String(Math.round(num))
}

const formatPlannedDeltaA = (row: BAlnesOrbitCtl) =>
  formatNumInt(getFirstPlanResult(row)?.plannedDeltaA)

const formatEstimatedFuelConsumption = (row: BAlnesOrbitCtl) => {
  const val = getFirstPlanResult(row)?.estimatedFuelConsumption
  return val !== undefined && val !== null ? val.toFixed(3) : '-'
}

const toggleFile = (
  rowId: string,
  group: FileGroupKey,
  type: OrbitDownloadItemBOTypesEnum
) => {
  const sel = selectionMap[rowId]
  if (!sel) return
  const list = sel[group]
  const idx = list.indexOf(type)
  if (idx >= 0) {
    list.splice(idx, 1)
  } else {
    list.push(type)
  }
}

const isRowAllChecked = (rowId: string) => {
  const sel = selectionMap[rowId]
  if (!sel) return false
  return (
    sel.firstBatch.length === ALL_FILE_TYPES.length &&
    sel.forecast.length === ALL_FILE_TYPES.length
  )
}

const handleRowCheckAll = (rowId: string, checked: boolean) => {
  const sel = selectionMap[rowId]
  if (!sel) return
  if (checked) {
    sel.firstBatch = [...ALL_FILE_TYPES]
    sel.forecast = [...ALL_FILE_TYPES]
  } else {
    sel.firstBatch = []
    sel.forecast = []
  }
}

const handleGlobalCheckAll = (checked: boolean) => {
  getSelectableRowIds().forEach((rowId) => handleRowCheckAll(rowId, checked))
}

const getSelectableRowIds = () =>
  dialogRows.value
    .map((row) => row.id)
    .filter((id): id is string => Boolean(id))

const isColumnAllChecked = (
  group: FileGroupKey,
  type: OrbitDownloadItemBOTypesEnum
) => {
  const rowIds = getSelectableRowIds()
  if (rowIds.length === 0) return false
  return rowIds.every((rowId) => isFileSelected(rowId, group, type))
}

const isColumnIndeterminate = (
  group: FileGroupKey,
  type: OrbitDownloadItemBOTypesEnum
) => {
  const rowIds = getSelectableRowIds()
  if (rowIds.length === 0) return false
  const selectedCount = rowIds.filter((rowId) =>
    isFileSelected(rowId, group, type)
  ).length
  return selectedCount > 0 && selectedCount < rowIds.length
}

const handleColumnCheckAll = (
  group: FileGroupKey,
  type: OrbitDownloadItemBOTypesEnum,
  checked: boolean
) => {
  getSelectableRowIds().forEach((rowId) => {
    const sel = selectionMap[rowId]
    if (!sel) return
    const list = sel[group]
    const idx = list.indexOf(type)
    if (checked && idx < 0) {
      list.push(type)
    } else if (!checked && idx >= 0) {
      list.splice(idx, 1)
    }
  })
}

const buildDownloadItems = () => {
  const items: {
    dataId: string
    forecastData?: boolean
    types: OrbitDownloadItemBOTypesEnum[]
  }[] = []

  dialogRows.value.forEach((row) => {
    if (!row.id) return
    const sel = selectionMap[row.id]
    if (!sel) return
    if (sel.firstBatch.length > 0) {
      items.push({
        dataId: row.id,
        forecastData: false,
        types: [...sel.firstBatch],
      })
    }
    if (sel.forecast.length > 0) {
      items.push({
        dataId: row.id,
        forecastData: true,
        types: [...sel.forecast],
      })
    }
  })

  return items
}

const handleSubmit = async () => {
  const items = buildDownloadItems()
  if (items.length === 0) {
    ElMessage.warning('请至少选择一个文件')
    return
  }

  submitting.value = true
  try {
    const { data } =
      await AlnesOrbitCalcApi.alnesOrbitCalcControllerBatchDownload({
        items,
      })
    if (data?.status) {
      ElMessage.success('下载任务已发起')
      visible.value = false
    }
  } catch (error) {
    console.error('批量下载失败:', error)
  } finally {
    submitting.value = false
  }
}

const handleClose = () => {
  visible.value = false
}

watch(
  () => [visible.value, props.rows] as const,
  ([val, rows]) => {
    if (val) {
      dialogRows.value = [...rows]
      initSelectionMap()
    }
  },
  { deep: true }
)
</script>

<style lang="scss" scoped>
.batch-download-dialog {
  justify-content: space-between;
  &__body {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  &__summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 10px 12px;
    border: 1px solid var(--border-lighter);
    border-radius: 8px;
    background: var(--fill-light);
  }

  &__table-shell {
    padding: 8px;
    border: 1px solid var(--border-lighter);
    border-radius: 8px;
    background: var(--fill-base);
  }

  &__footer {
    display: flex;
    align-items: center;
    padding: 0 10px;
    justify-content: space-between;
  }

  &__footer-actions {
    display: flex;
    gap: 8px;
  }
}

.summary-info {
  display: flex;
  align-items: center;
  gap: 20px;
  font-size: 13px;
  color: var(--text-regular);

  span {
    white-space: nowrap;
  }
}

.summary-tip {
  font-size: 12px;
  color: var(--text-regular);
  line-height: 1.5;
}

.batch-download-table {
  :deep(.vxe-table--header) {
    .vxe-header--column {
      background-color: var(--fill-light);
      font-weight: 600;
      color: var(--text-primary);
    }
  }

  :deep(.vxe-body--column) {
    vertical-align: middle;
    padding-top: 10px;
    padding-bottom: 10px;
  }

  :deep(.vxe-body--row.row--hover) {
    background-color: var(--vxe-body-row);
  }
}

.col-file-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 2px 0;

  :deep(.el-checkbox__inner) {
    border-color: var(--el-color-primary);
    border-width: 2px;
  }

  &__label {
    font-size: 11px;
    font-weight: 500;
    color: var(--text-regular);
    line-height: 1.3;
    white-space: nowrap;
  }
}

.table-empty-text {
  color: var(--text-regular);
  font-size: 13px;
}

.row-check-cell {
  display: flex;
  align-items: center;
  justify-content: center;
}

.satellite-card {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 6px 8px;
  border-radius: 6px;
  background: var(--fill-light);

  word-break: break-all;
  font-weight: 500;
  color: var(--text-primary);
  line-height: 1.4;
}

.file-panel {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 6px;
  border-radius: 6px;

  &__row {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 6px;
  }
}

.file-chip--solo {
  margin: 0 auto;
  max-width: 132px;
}

.file-chip {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-width: 0;
  padding: 8px 10px;
  border: 1px solid var(--border-lighter);
  border-radius: 6px;
  background: var(--fill-base);
  cursor: pointer;
  transition:
    border-color 0.15s,
    background-color 0.15s;
  user-select: none;
  text-align: left;

  .file-chip__label {
    text-align: center;
  }

  &:hover {
    border-color: var(--border-dark);
  }

  &__check {
    width: 14px;
    height: 14px;
    border: 1px solid var(--form-border);
    border-radius: 50%;
    background: var(--fill-base);
    flex-shrink: 0;
    transition:
      border-color 0.15s,
      background-color 0.15s;
  }

  &__icon {
    flex-shrink: 0;
    min-width: 28px;
    padding: 2px 6px;
    border-radius: 4px;
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.3px;
    text-align: center;
    background: var(--fill-light);
    color: var(--text-regular);
    transition:
      background-color 0.15s,
      color 0.15s;
  }

  &__label {
    flex: 1;
    font-size: 12px;
    color: var(--text-regular);
    line-height: 1.4;
  }
}

@mixin file-chip-type($color, $bg-hover, $bg-selected) {
  &:hover {
    border-color: $color;
    background: $bg-hover;
  }

  &.is-selected {
    border-color: $color;
    background: $bg-selected;
    box-shadow: 0 0 0 1px $color;

    .file-chip__check {
      border-color: $color;
      background: $color;
    }

    .file-chip__icon {
      background: $color;
      color: var(--text-white);
    }

    .file-chip__label {
      color: $color;
      font-weight: 500;
    }
  }
}

.file-chip--txt {
  @include file-chip-type(
    var(--primary-color),
    var(--primary-color-9),
    var(--primary-color-9)
  );
}

.file-chip--excel {
  @include file-chip-type(
    var(--success-color),
    var(--tag-bg-success-9),
    var(--tag-bg-success-8)
  );
}

.file-chip--ctl {
  @include file-chip-type(
    var(--warning-color),
    var(--warning-color-9),
    var(--warning-color-9)
  );
}

@media (max-width: 1200px) {
  .batch-download-dialog {
    &__summary {
      flex-direction: column;
      align-items: flex-start;
    }
  }
}
</style>
