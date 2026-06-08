<template>
  <Dialog
    :title="`地面站可见性（${rowData?.satelliteName}）`"
    v-model:visible="visible"
    width="1280px"
    destroy-on-close
    class="station-visibility-dialog"
    @open="handleDialogOpen"
  >
    <div class="dialog-content">
      <div class="toolbar-row">
        <span class="time-tip">查询时间范围：</span>
        <DatePicker
          type="datetimerange"
          v-model="timeRange"
          format="YYYY-MM-DD HH:mm:ss"
          value-format="YYYY-MM-DD HH:mm:ss"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          :disabled="loading"
          @change="handleTimeChange"
        />
      </div>

      <div class="basic-info">
        <div class="info-item">
          <span class="label">更新时间（BJT）：</span>
          <span class="value">{{ rowData?.updateTime || '-' }}</span>
        </div>
        <div class="info-item">
          <span class="label">轨道历元（BJT）：</span>
          <span class="value">{{ rowData?.epoch || '-' }}</span>
        </div>
        <div class="info-item orbit-info">
          <span class="label text-(--primary-color)!">轨道平根数（TOD）：</span>
          <span class="value orbit-params text-(--primary-color)!">
            {{ formatOrbitalElements(rowData?.meanOrbit) }}
          </span>
        </div>
        <div class="info-item orbit-info">
          <span class="label text-(--success-color)!">
            轨道平根数（J2000）：
          </span>
          <span class="value orbit-params text-(--success-color)!">
            {{ formatOrbitalElements(rowData?.meanOrbit?.orbitalElements) }}
          </span>
        </div>
      </div>

      <div class="table-wrapper" ref="tableContainer">
        <vxe-table
          border
          :data="stationData"
          :height="tableHeight"
          :row-config="{ useKey: true, keyField: 'startTime' }"
          :scroll-y="{ enabled: true, gt: 20 }"
          :loading="loading"
          align="center"
        >
          <vxe-column type="seq" title="序号" width="70" />
          <vxe-column field="startTime" title="开始时间" min-width="220" />
          <vxe-column field="endTime" title="结束时间" min-width="220" />
          <vxe-column field="duration" title="持续时长(s)" min-width="120">
            <template #default="{ row }">
              {{ row.duration?.toFixed(1) || '-' }}
            </template>
          </vxe-column>
          <vxe-column field="maxElevation" title="最大仰角(°)" min-width="120">
            <template #default="{ row }">
              {{ row.maxElevation?.toFixed(4) || '-' }}
            </template>
          </vxe-column>
          <vxe-column field="minElevation" title="最小仰角(°)" min-width="120">
            <template #default="{ row }">
              {{ row.minElevation?.toFixed(4) || '-' }}
            </template>
          </vxe-column>
        </vxe-table>
      </div>
    </div>

    <template #footer>
      <Button @click="visible = false">关 闭</Button>
    </template>
  </Dialog>
</template>

<script lang="ts" setup>
import { useElementSize } from '@vueuse/core'

import { computed, ref } from 'vue'

import { ElMessage } from 'element-plus'

import { Button, DatePicker, Dialog, Tag } from '@monorepo/ui'

import type {
  BasicSatelliteDetail,
  OrbitalElements,
  StationVisibilityResult,
} from '@/api/generated/sat-space-dynamics'
import orekitApi from '@/api/sat-space-dynamics/orekit'

interface Props {
  modelValue: boolean
  rowData: BasicSatelliteDetail | null
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

const tableContainer = ref<HTMLElement>()
const { height: tableHeight } = useElementSize(tableContainer)

const stationData = ref<StationVisibilityResult[]>([])
const timeRange = ref<[string, string] | null>(null)
const loading = ref(false)

// 格式化日期为 YYYY-MM-DD HH:mm:ss
const formatDate = (date: Date): string => {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  const h = String(date.getHours()).padStart(2, '0')
  const min = String(date.getMinutes()).padStart(2, '0')
  const s = String(date.getSeconds()).padStart(2, '0')
  return `${y}-${m}-${d} ${h}:${min}:${s}`
}

// 地面站可见性数据请求
const fetchStationVisibilityData = async (
  meanOrbitId: string,
  startTime: string,
  endTime: string
) => {
  if (!meanOrbitId) return
  loading.value = true
  try {
    const res: any = await orekitApi.analysisStationVisibility({
      meanOrbitId,
      startTime,
      endTime,
    })
    if (res?.status) {
      stationData.value = Array.isArray(res?.info) ? res.info : []
      return
    }
    ElMessage.warning(res?.data?.message || '获取地面站可见性数据失败')
  } catch (error) {
    console.error('获取地面站可见性数据失败:', error)
    ElMessage.error('获取地面站可见性数据失败')
  } finally {
    loading.value = false
  }
}

// 弹窗打开时，初始化默认时间范围并请求数据
const handleDialogOpen = () => {
  const meanOrbitId = props.rowData?.meanOrbit?.id || ''
  // 以 createAt 为基准：开始时间 = createAt 前2小时，结束时间 = createAt 后24小时
  const createAt = props.rowData?.meanOrbit?.createAt || ''
  const baseTime = createAt ? new Date(createAt) : new Date()
  const startTime = new Date(baseTime.getTime() - 2 * 60 * 60 * 1000)
  const endTime = new Date(baseTime.getTime() + 24 * 60 * 60 * 1000)
  const startStr = formatDate(startTime)
  const endStr = formatDate(endTime)
  timeRange.value = [startStr, endStr]
  fetchStationVisibilityData(meanOrbitId, startStr, endStr)
}

// 时间范围变更处理（v-model 已自动更新 timeRange，此处仅触发请求）
const handleTimeChange = (
  value: string | number | Date | Array<string | number | Date> | null
) => {
  if (!value || !Array.isArray(value) || value.length !== 2) return
  const [start, end] = value as string[]
  if (!start || !end) return
  const meanOrbitId = props.rowData?.meanOrbit?.id || ''
  fetchStationVisibilityData(meanOrbitId, start, end)
}

const formatOrbitalElements = (orbit: OrbitalElements | undefined): string => {
  if (!orbit) return '-'
  const a = orbit.semiMajorAxis?.toFixed(4) ?? '-'
  const e = orbit.eccentricity?.toFixed(6) ?? '-'
  const i = orbit.inclination?.toFixed(4) ?? '-'
  const omega = orbit.rightAscensionOfAscendingNode?.toFixed(4) ?? '-'
  const w = orbit.argumentOfPerigee?.toFixed(4) ?? '-'
  const m = orbit.meanAnomaly?.toFixed(4) ?? '-'
  return `a=${a}km, e=${e}, i=${i}°, Ω=${omega}°, ω=${w}°, M=${m}°`
}

// 任务类型映射
const getTaskTypeLabel = (taskType: string | undefined): string => {
  if (!taskType) return '-'
  const labelMap: Record<string, string> = {
    TT: '测控',
    DT: '数传',
  }
  return labelMap[taskType] || taskType
}

const getTaskTypeTagType = (
  taskType: string | undefined
): 'primary' | 'success' | 'warning' | 'info' | 'danger' => {
  if (!taskType) return 'info'
  const typeMap: Record<string, 'primary' | 'success' | 'warning' | 'info'> = {
    TT: 'primary',
    DT: 'success',
  }
  return typeMap[taskType] || 'info'
}
</script>

<style lang="scss" scoped>
:deep(.el-dialog.station-visibility-dialog) {
  --el-dialog-margin-top: 5vh !important;
  .el-dialog__body {
    height: calc(100vh - 240px);
    padding: 12px 20px;
  }
}

.dialog-content {
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 12px;

  .toolbar-row {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    gap: 8px;

    .time-tip {
      margin-left: 8px;
      font-size: 13px;
      color: var(--text-regular);
      white-space: nowrap;
    }
  }

  .basic-info {
    flex-shrink: 0;
    background-color: var(--fill-light);
    border-radius: 8px;
    padding: 12px 16px;
    display: flex;
    flex-wrap: wrap;
    gap: 12px 24px;

    .info-item {
      display: flex;
      align-items: center;
      gap: 4px;

      .label {
        color: var(--text-regular);
        font-size: 13px;
      }

      .value {
        color: var(--text-primary);
        font-size: 13px;
      }

      &.orbit-info {
        width: 100%;

        .orbit-params {
          font-size: 12px;
        }
      }
    }
  }

  .table-wrapper {
    flex: 1;
    min-height: 0;
  }
}
</style>
