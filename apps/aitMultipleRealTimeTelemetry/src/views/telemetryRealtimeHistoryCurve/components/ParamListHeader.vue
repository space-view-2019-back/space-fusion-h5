<template>
  <div class="param-list-header">
    <div class="axis-config">
      <div class="axis-config-row">
        <span class="axis-label">Y轴最小值</span>
        <Input v-model.number="yAxisMin" size="small" class="axis-input" />
      </div>

      <div class="axis-config-row">
        <span class="axis-label">Y轴最大值</span>
        <Input v-model.number="yAxisMax" size="small" class="axis-input" />
      </div>

      <div class="axis-config-actions">
        <Button size="small" type="primary" @click="handleApplyAxis">
          应用
        </Button>
      </div>

      <div class="axis-config-switch">
        <Switch
          v-model="usePercentValue"
          size="small"
          active-text="归一化%"
          inactive-text="原始数值"
        />
      </div>
    </div>

    <div class="data-time-config">
      <div class="data-time-row">
        <span class="axis-label">(数据时间)</span>
        <InputNumber
          v-model.number="dataTimeValue"
          size="small"
          :min="1"
          class="axis-input"
          placeholder="请输入窗口分钟数，如 30"
        />
      </div>

      <div class="data-time-actions">
        <Button size="small" type="primary" @click="handleApplyDataTime">
          应用
        </Button>
      </div>
    </div>

    <div class="select-param-config">
      <div class="select-param-config-inner">
        <div class="chart-action-row">
          <Button size="small" @click="handleClearChart">清屏</Button>
          <Button
            size="small"
            :type="isPaused ? 'warning' : 'primary'"
            @click="handleTogglePause"
          >
            {{ isPaused ? '暂停中' : '暂停' }}
          </Button>

          <Switch
            v-model="useDelayMode"
            size="small"
            active-text="延时"
            inactive-text="实时"
          />
        </div>
        <Button size="small" type="primary" @click="handleOpenDialog">
          {{ title }}
        </Button>
      </div>
    </div>
  </div>

  <ParamSelectDialog v-model="showDialog" @apply="handleApply" />
</template>

<script setup lang="ts">
import { querySatelliteGroup } from '@ait/api/index'

import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { Button, Input, InputNumber, Switch } from '@monorepo/ui'

import { aitMultipleRealTimeTelemetryStore } from '@/store/modules/aitMultipleRealTimeTelemetry'
import { telemetryRealtimeHistoryCurveStore } from '@/store/modules/telemetryRealtimeHistoryCurve'

import ParamSelectDialog from './ParamSelectDialog.vue'

defineOptions({ name: 'ParamListHeader' })

defineProps({
  title: {
    type: String,
    default: '选择检测参数',
  },
})

const showDialog = ref(false)

const AITStore = aitMultipleRealTimeTelemetryStore()
const curveStore = telemetryRealtimeHistoryCurveStore()

const yAxisMin = ref<number>(curveStore.yAxisMin ?? 0)
const yAxisMax = ref<number>(curveStore.yAxisMax ?? 100)
const usePercentValue = computed({
  get: () => curveStore.usePercentValue,
  set: (value: boolean) => curveStore.setUsePercentValue(value),
})
const dataTimeValue = ref<number>(Number(curveStore.dataTimeValue))
const isPaused = computed(() => curveStore.isPaused)
const useDelayMode = computed({
  get: () => curveStore.useDelayMode,
  set: (value: boolean) => curveStore.setDelayMode(value),
})

// 原有页面会把分组写到这个 key。
// 为了让“曲线页”不覆盖原有页面数据，我们在弹窗打开/关闭时做临时 key 交换。
const ORIGINAL_SAVED_GROUPS_STORAGE_KEY =
  'ait-telemetry-custom-param-monitor-saved-groups'
const OWN_SAVED_GROUPS_STORAGE_KEY =
  'ait-telemetry-realtime-history-curve-saved-groups'

let originKeySnapshot: string | null = null
let didSwapKey = false

function swapStorageKeyOnOpen() {
  originKeySnapshot = localStorage.getItem(ORIGINAL_SAVED_GROUPS_STORAGE_KEY)
  const ownRaw = localStorage.getItem(OWN_SAVED_GROUPS_STORAGE_KEY)

  if (ownRaw) {
    localStorage.setItem(ORIGINAL_SAVED_GROUPS_STORAGE_KEY, ownRaw)
  } else {
    // 让原 hook 在无数据时得到空列表（savedGroups.value = []）
    localStorage.removeItem(ORIGINAL_SAVED_GROUPS_STORAGE_KEY)
  }
  didSwapKey = true
}

function restoreStorageKeyOnClose() {
  if (!didSwapKey) return

  const updatedRaw =
    localStorage.getItem(ORIGINAL_SAVED_GROUPS_STORAGE_KEY) ?? '[]'
  localStorage.setItem(OWN_SAVED_GROUPS_STORAGE_KEY, updatedRaw)

  if (originKeySnapshot === null) {
    localStorage.removeItem(ORIGINAL_SAVED_GROUPS_STORAGE_KEY)
  } else {
    localStorage.setItem(ORIGINAL_SAVED_GROUPS_STORAGE_KEY, originKeySnapshot)
  }

  originKeySnapshot = null
  didSwapKey = false
}

function handleOpenDialog() {
  // 点击后才允许触发对方 hook 的 loadSavedGroups（watch visibleNow 时）
  swapStorageKeyOnOpen()
  showDialog.value = true
}

function handleApply(payload: any) {
  const rows = Array.isArray(payload?.rows) ? payload.rows : []
  curveStore.setSelectedRows(
    rows.map((row: any) => ({
      satelliteName: String(row.satelliteName || ''),
      modelName: String(row.modelName || ''),
      sourceLabel: String(row.sourceLabel || ''),
      paramName: String(row.paramName || ''),
      paramCode: String(row.paramCode || ''),
      paramId: String(row.paramId || ''),
      color: String(row.color || ''),
      sourceValue: String(row.sourceValue || ''),
      engineeringValue: String(row.engineeringValue || ''),
      verticalLineValue: String(row.verticalLineValue || ''),
      currentValue: String(row.currentValue || ''),
      unit: String(row.unit || ''),
      updateTime: String(row.updateTime || ''),
    }))
  )
  curveStore.syncDisplayFromCache()
}

function handleApplyAxis() {
  const min = Number(yAxisMin.value)
  const max = Number(yAxisMax.value)
  if (!Number.isFinite(min) || !Number.isFinite(max)) return
  curveStore.setYAxis(min, max)
}

function handleApplyDataTime() {
  curveStore.setDataTimeText(String(dataTimeValue.value))
  curveStore.applyDataTimeFilter()
}

function handleClearChart() {
  curveStore.clearChart()
}

function handleTogglePause() {
  curveStore.setPause(!curveStore.isPaused)
}

// 获取卫星组数据（用于本页参数选择弹窗的卫星树回显）
const getSatelliteGroup = async () => {
  const res = await querySatelliteGroup()
  if (res.status) {
    AITStore.setSatelliteIdMap(res.info)
  }
}

onMounted(() => {
  getSatelliteGroup()
})

watch(showDialog, (visibleNow) => {
  if (!visibleNow) {
    restoreStorageKeyOnClose()
  }
})

onBeforeUnmount(() => {
  restoreStorageKeyOnClose()
})
</script>

<style scoped lang="scss">
.param-list-header {
  flex: none;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  position: relative;
  z-index: 8;
}

.axis-config {
  display: flex;
  gap: 8px;
  min-width: 360px;
  padding: 8px;
  border: 1px solid var(--border-dark);
  border-radius: 6px;
  background: var(--tb-bg-page);
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
}

.axis-config-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
}

.axis-config-actions {
  display: flex;
  justify-content: flex-end;
}

.axis-config-switch {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  justify-content: flex-end;
}

.axis-label {
  width: 88px;
  color: var(--text-primary);
  font-size: var(--text-12);
}

.axis-input {
  width: 100%;
}

.chart-action-config {
  display: flex;
  flex: 1;
  min-width: 220px;
  padding: 8px;
  border: 1px solid var(--border-dark);
  border-radius: 6px;
  background: var(--tb-bg-page);
  align-items: center;
  justify-content: center;
}

.chart-action-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.data-time-config {
  display: flex;
  min-width: 280px;
  padding: 8px;
  border: 1px solid var(--border-dark);
  border-radius: 6px;
  background: var(--tb-bg-page);
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.data-time-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.data-time-actions {
  display: flex;
  justify-content: flex-end;
}

.select-param-config {
  display: flex;
  flex: 1;
  min-width: 160px;
  align-items: center;
  justify-content: end;
}

.select-param-config-inner {
  display: flex;
  border: 1px solid var(--border-dark);
  border-radius: 6px;
  background: var(--tb-bg-page);
  padding: 8px;
  gap: 20px;
}
</style>
