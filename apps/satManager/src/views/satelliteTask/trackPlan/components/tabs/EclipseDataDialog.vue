<template>
  <Dialog
    :title="`地影区查看（${rowData?.satelliteName}）`"
    v-model:visible="visible"
    width="1280px"
    destroy-on-close
    class="eclipse-data-dialog"
  >
    <div class="dialog-content">
      <div class="toolbar-row">
        <Button
          size="small"
          :disabled="loading || hour <= 24"
          :icon="ArrowLeft"
          @click="emit('hour-change', -1)"
        >
          前一小时
        </Button>
        <Button
          size="small"
          :disabled="loading || hour >= 240"
          @click="emit('hour-change', 1)"
        >
          后一小时
          <el-icon class="el-icon--right"><ArrowRight /></el-icon>
        </Button>
        <span class="hour-tip">当前查询时长：{{ hour }} 小时</span>
      </div>

      <div class="basic-info">
        <div class="info-item">
          <span class="label">GNSS时间：</span>
          <span class="value">{{ rowData?.epoch || '-' }}</span>
        </div>
        <div class="info-item">
          <span class="label">更新时间（BJT）：</span>
          <span class="value">{{ rowData?.updateTime || '-' }}</span>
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
          :data="eclipseData"
          :height="tableHeight"
          :row-config="{ useKey: true, keyField: 'enterTime' }"
          :scroll-y="{ enabled: true, gt: 20 }"
          :loading="loading"
          align="center"
        >
          <vxe-column type="seq" title="#" width="70" />
          <vxe-column field="enterTime" title="入影时刻" min-width="220" />
          <vxe-column field="exitTime" title="出影时刻" min-width="220" />
          <vxe-column field="durationSec" title="持续时长(s)" min-width="160" />
        </vxe-table>
      </div>
    </div>

    <template #footer>
      <Button @click="visible = false">关 闭</Button>
    </template>
  </Dialog>
</template>

<script lang="ts" setup>
import { ArrowLeft, ArrowRight } from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'

import { computed, ref } from 'vue'

import { Button, Dialog } from '@monorepo/ui'

import type {
  BasicSatelliteDetail,
  OrbitalElements,
} from '@/api/generated/sat-space-dynamics'

interface EclipseItem {
  enterTime?: string
  exitTime?: string
  durationSec?: number
}

interface Props {
  modelValue: boolean
  rowData: BasicSatelliteDetail | null
  eclipseData: EclipseItem[]
  hour: number
  loading: boolean
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void
  (e: 'hour-change', step: -1 | 1): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

const tableContainer = ref<HTMLElement>()
const { height: tableHeight } = useElementSize(tableContainer)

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
</script>

<style lang="scss" scoped>
:deep(.el-dialog.eclipse-data-dialog) {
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

    .hour-tip {
      margin-left: 8px;
      font-size: 13px;
      color: var(--text-regular);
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
