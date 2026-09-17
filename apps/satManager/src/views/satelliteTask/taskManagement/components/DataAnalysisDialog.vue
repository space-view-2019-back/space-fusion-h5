<template>
  <Dialog
    v-model:visible="visible"
    :fullscreen="true"
    :close-on-click-modal="false"
    destroy-on-close
    class="data-analysis-dialog"
    body-class="data-analysis-dialog-body"
    @close="handleClose"
  >
    <template #header>
      <div class="analysis-dialog-header">
        <div class="analysis-dialog-header__main">
          <span class="analysis-dialog-header__title">数据分析</span>
          <span class="analysis-dialog-header__subtitle">
            多星数传量趋势对比
          </span>
        </div>
        <Button
          size="small"
          class="mapping-config-btn"
          @click="openMappingConfig"
        >
          <el-icon class="mapping-config-btn__icon"><Setting /></el-icon>
          映射配置
        </Button>
      </div>
    </template>

    <div class="analysis-body">
      <div class="analysis-toolbar">
        <div class="analysis-toolbar__left">
          <FormLabel label="时间范围">
            <DatePicker
              v-model="timeRange"
              type="datetimerange"
              placeholder="请选择时间范围"
              value-format="YYYY-MM-DD HH:mm:ss"
              format="YYYY-MM-DD HH:mm:ss"
              range-separator="至"
              start-placeholder="开始时间"
              end-placeholder="结束时间"
              size="small"
              class="filter-date"
            />
          </FormLabel>
          <FormLabel label="时间分组">
            <Select v-model="timeGrouping" size="small" class="filter-grouping">
              <SelectOption
                v-for="item in groupingOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </Select>
          </FormLabel>
          <Button
            type="primary"
            size="small"
            :loading="loading"
            class="filter-query"
            @click="fetchChart"
          >
            查询
          </Button>
        </div>
        <div
          v-if="!loading && !empty && chartList.length > 0"
          class="analysis-toolbar__right"
        >
          <Button
            size="small"
            class="filter-batch-download"
            @click="batchDownloadCharts"
          >
            <el-icon class="filter-batch-download__icon"><Download /></el-icon>
            批量下载
          </Button>
        </div>
      </div>

      <div v-loading="loading" class="chart-stage">
        <div class="chart-stage__glow" aria-hidden="true" />

        <Transition name="summary-fade">
          <div
            v-if="!loading && !empty && summary.visible"
            class="analysis-summary"
          >
            <span class="analysis-summary__item">
              <span class="analysis-summary__label">总数据量</span>
              <span
                class="analysis-summary__value analysis-summary__value--accent"
              >
                {{ summary.totalText }}
              </span>
            </span>
            <span class="analysis-summary__sep" aria-hidden="true">·</span>
            <span class="analysis-summary__item">
              <span class="analysis-summary__label">卫星</span>
              <span class="analysis-summary__value">{{ summary.satCount }}</span>
            </span>
            <span class="analysis-summary__sep" aria-hidden="true">·</span>
            <span class="analysis-summary__item">
              <span class="analysis-summary__label">分组</span>
              <span class="analysis-summary__value">
                {{ summary.groupingText }}
              </span>
            </span>
            <span class="analysis-summary__sep" aria-hidden="true">·</span>
            <span class="analysis-summary__item analysis-summary__item--muted">
              {{ summary.rangeText }}
            </span>
          </div>
        </Transition>

        <div
          v-if="!loading && empty"
          class="chart-empty"
        >
          <el-empty :image-size="88" description="当前条件下暂无数传量数据">
            <p class="chart-empty__hint">请调整时间范围或分组后重新查询</p>
          </el-empty>
        </div>

        <div
          v-else
          class="chart-grid"
        >
          <div
            v-for="(item, index) in chartList"
            :key="getChartKey(item, index)"
            class="chart-card"
          >
            <div class="chart-card__header">
              <Button
                size="small"
                class="chart-card__download"
                @click="downloadChart(getChartKey(item, index), item)"
              >
                <el-icon class="chart-card__download-icon">
                  <Download />
                </el-icon>
                下载
              </Button>
            </div>
            <div
              :ref="(el) => setChartEl(getChartKey(item, index), el)"
              class="chart-card__body"
            />
          </div>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="analysis-dialog-footer">
        <Button size="small" @click="handleClose">关闭</Button>
      </div>
    </template>
  </Dialog>

  <ProviderMappingConfigDialog ref="mappingConfigDialogRef" />
</template>

<script setup lang="ts">
import * as echarts from 'echarts'
import { Download, Setting } from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import type { ECharts, EChartsOption, LineSeriesOption } from 'echarts'

import { nextTick, onBeforeUnmount, reactive, ref } from 'vue'

import { ElMessage } from 'element-plus'

import {
  Button,
  DatePicker,
  Dialog,
  FormLabel,
  Select,
  SelectOption,
} from '@monorepo/ui'

import type { SatelliteVolume } from '@/api/generated/sat-basic/models/satellite-volume'
import SatelliteDataAnalysisModel, {
  type TimeGrouping,
} from '@/api/sat-basic/SatelliteDataAnalysisModel'

import ProviderMappingConfigDialog from './ProviderMappingConfigDialog.vue'

const SERIES_COLORS = [
  '#0C8CE9',
  '#0D9488',
  '#EA580C',
  '#2563EB',
  '#059669',
  '#D97706',
  '#0284C7',
  '#DC2626',
]

const groupingOptions: { label: string; value: TimeGrouping }[] = [
  { label: '天', value: 'DAY' },
  { label: '周', value: 'WEEK' },
  { label: '月', value: 'MONTH' },
]

const groupingLabelMap: Record<TimeGrouping, string> = {
  DAY: '按天',
  WEEK: '按周',
  MONTH: '按月',
}

const visible = ref(false)
const loading = ref(false)
const empty = ref(false)
const timeRange = ref<[string, string] | null>(null)
const timeGrouping = ref<TimeGrouping>('DAY')
const chartList = ref<SatelliteVolume[]>([])
const mappingConfigDialogRef =
  ref<InstanceType<typeof ProviderMappingConfigDialog>>()

const summary = reactive({
  visible: false,
  totalText: '—',
  satCount: 0,
  groupingText: '按天',
  rangeText: '',
})

const chartEls = new Map<string, HTMLElement>()
const chartInstances = new Map<string, ECharts>()

const defaultTimeRange = (): [string, string] => [
  dayjs().subtract(30, 'day').startOf('day').format('YYYY-MM-DD HH:mm:ss'),
  dayjs().endOf('day').format('YYYY-MM-DD HH:mm:ss'),
]

const getChartKey = (item: SatelliteVolume, index: number) =>
  `${item.satelliteName || 'unknown'}__${index}`

const setChartEl = (key: string, el: unknown) => {
  if (el instanceof HTMLElement) {
    chartEls.set(key, el)
  } else {
    chartEls.delete(key)
  }
}

const hexToRgba = (hex: string, alpha: number) => {
  const raw = hex.replace('#', '')
  const full =
    raw.length === 3
      ? raw
          .split('')
          .map((c) => c + c)
          .join('')
      : raw
  const num = Number.parseInt(full, 16)
  const r = (num >> 16) & 255
  const g = (num >> 8) & 255
  const b = num & 255
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

const getThemeTextPrimary = () => {
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue('--text-primary')
    .trim()
  return value || '#202d40'
}

const getThemeTextRegular = () => {
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue('--text-regular')
    .trim()
  return value || '#455166'
}

/** 按容器绘图区宽度估算可展示的竖排标签数，再换算 interval */
const getXAxisLabelInterval = (
  count: number,
  containerWidth: number,
  fontSize = 14
) => {
  const gridHorizontalPadding = 52 + 20
  const plotWidth = Math.max(containerWidth - gridHorizontalPadding, 0)
  // 竖排时标签宽度约等于字号，额外留 4px 间距
  const labelSlot = fontSize + 4
  const maxLabels = Math.max(1, Math.floor(plotWidth / labelSlot))
  if (count <= maxLabels) return 0
  return Math.ceil(count / maxLabels) - 1
}

const getCategories = (item: SatelliteVolume) =>
  Array.from(
    new Set((item.points || []).map((p) => p.date || '').filter(Boolean))
  ).sort()

const getXAxisLabelFontSize = (categoryCount: number) =>
  categoryCount > 40 ? 12 : 14

const formatVolume = (value: number) => {
  if (!Number.isFinite(value)) return '—'
  if (Math.abs(value) < 10) return `${value.toFixed(2)} GB`
  return `${value.toFixed(1)} GB`
}

const updateSummary = (list: SatelliteVolume[]) => {
  let total = 0
  let satCount = 0
  list.forEach((item) => {
    const points = item.points || []
    if (!points.length) return
    satCount += 1
    points.forEach((p) => {
      if (typeof p.volumeGb === 'number' && Number.isFinite(p.volumeGb)) {
        total += p.volumeGb
      }
    })
  })

  summary.visible = satCount > 0
  summary.totalText = formatVolume(total)
  summary.satCount = satCount
  summary.groupingText = groupingLabelMap[timeGrouping.value]
  if (timeRange.value?.[0] && timeRange.value?.[1]) {
    summary.rangeText = `${dayjs(timeRange.value[0]).format('YYYY-MM-DD')} → ${dayjs(timeRange.value[1]).format('YYYY-MM-DD')}`
  } else {
    summary.rangeText = ''
  }
}

const resetSummary = () => {
  summary.visible = false
  summary.totalText = '—'
  summary.satCount = 0
  summary.groupingText = groupingLabelMap[timeGrouping.value]
  summary.rangeText = ''
}

const openMappingConfig = () => {
  mappingConfigDialogRef.value?.open()
}

const getChartBgColor = () =>
  getComputedStyle(document.documentElement)
    .getPropertyValue('--fill-base')
    .trim() || '#fff'

const getDownloadRangePart = () =>
  summary.rangeText
    ? summary.rangeText.replace(/\s*→\s*/g, '_')
    : dayjs().format('YYYYMMDD')

const sanitizeFileName = (name: string) =>
  name.replace(/[\\/:*?"<>|]/g, '_')

const triggerPngDownload = (url: string, fileName: string) => {
  const link = document.createElement('a')
  link.download = fileName
  link.href = url
  link.click()
}

const downloadChart = (key: string, item: SatelliteVolume) => {
  const instance = chartInstances.get(key)
  if (!instance) {
    ElMessage.warning('暂无可下载的图表')
    return
  }
  const satName = sanitizeFileName(item.satelliteName || '未知卫星')
  triggerPngDownload(
    instance.getDataURL({
      type: 'png',
      pixelRatio: 2,
      backgroundColor: getChartBgColor(),
    }),
    `数传量趋势_${satName}_${getDownloadRangePart()}.png`
  )
}

const batchDownloadCharts = async () => {
  if (!chartList.value.length || chartInstances.size === 0) {
    ElMessage.warning('暂无可下载的图表')
    return
  }

  const bg = getChartBgColor()
  const rangePart = getDownloadRangePart()

  for (let index = 0; index < chartList.value.length; index++) {
    const item = chartList.value[index]
    const key = getChartKey(item, index)
    const instance = chartInstances.get(key)
    if (!instance) continue
    const satName = sanitizeFileName(item.satelliteName || '未知卫星')
    triggerPngDownload(
      instance.getDataURL({
        type: 'png',
        pixelRatio: 2,
        backgroundColor: bg,
      }),
      `数传量趋势_${satName}_${rangePart}.png`
    )
    // 错开触发，避免浏览器拦截连续下载
    await new Promise((resolve) => setTimeout(resolve, 180))
  }
}

const disposeAllCharts = () => {
  chartInstances.forEach((instance) => instance.dispose())
  chartInstances.clear()
  chartEls.clear()
}

const ensureChart = (key: string) => {
  const el = chartEls.get(key)
  if (!el) return null
  let instance = chartInstances.get(key)
  if (!instance) {
    instance = echarts.init(el)
    chartInstances.set(key, instance)
  }
  return instance
}

const buildSeries = (
  item: SatelliteVolume,
  categories: string[],
  color: string
): LineSeriesOption => {
  const volumeMap = new Map(
    (item.points || []).map((p) => [p.date || '', p.volumeGb ?? 0])
  )
  return {
    name: item.satelliteName || '未知卫星',
    type: 'line',
    smooth: false,
    showSymbol: true,
    symbol: 'circle',
    symbolSize: 10,
    lineStyle: { width: 3, color },
    itemStyle: {
      color,
      borderWidth: 1.5,
      borderColor: '#fff',
    },
    emphasis: {
      focus: 'none',
    },
    data: categories.map((date) => volumeMap.get(date) ?? null),
  }
}

const buildOption = (
  item: SatelliteVolume,
  color: string,
  containerWidth: number
): EChartsOption => {
  const categories = getCategories(item)
  const fontSize = getXAxisLabelFontSize(categories.length)

  return {
    color: [color],
    animationDuration: 480,
    animationEasing: 'cubicOut',
    title: {
      text: item.satelliteName || '未知卫星',
      subtext: summary.rangeText || '',
      left: 'center',
      top: 2,
      itemGap: 4,
      textStyle: {
        color: getThemeTextPrimary(),
        fontSize: 14,
        fontWeight: 600,
      },
      subtextStyle: {
        color: getThemeTextRegular(),
        fontSize: 12,
        fontWeight: 500,
      },
    },
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255,255,255,0.96)',
      borderColor: '#E4E4E7',
      borderWidth: 1,
      textStyle: { color: '#202D40', fontSize: 12 },
      extraCssText:
        'box-shadow:0 8px 24px rgba(32,45,64,0.1);border-radius:8px;padding:10px 12px;',
      axisPointer: {
        type: 'line',
        lineStyle: {
          color: hexToRgba('#0C8CE9', 0.35),
          width: 1,
          type: 'dashed',
        },
      },
      valueFormatter: (value) =>
        value == null || value === '' ? '—' : `${value} GB`,
    },
    grid: {
      left: 52,
      right: 20,
      top: 58,
      bottom: 110,
      containLabel: false,
    },
    // Source: https://echarts.apache.org/en/option.html#dataZoom-inside
    dataZoom: [
      {
        type: 'inside',
        xAxisIndex: 0,
        filterMode: 'none',
        zoomOnMouseWheel: true,
        moveOnMouseMove: true,
        moveOnMouseWheel: false,
        preventDefaultMouseMove: true,
      },
    ],
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: categories,
      axisLine: { lineStyle: { color: '#E4E4E7' } },
      axisTick: { show: false },
      splitLine: {
        show: true,
        lineStyle: {
          type: 'dashed',
          color: 'rgba(32, 45, 64, 0.06)',
          width: 1,
        },
      },
      axisLabel: {
        color: getThemeTextPrimary(),
        fontSize,
        rotate: 90,
        interval: getXAxisLabelInterval(
          categories.length,
          containerWidth,
          fontSize
        ),
        hideOverlap: true,
        margin: 14,
      },
    },
    yAxis: {
      type: 'value',
      name: 'GB',
      nameTextStyle: {
        color: getThemeTextPrimary(),
        fontSize: 14,
        padding: [0, 28, 0, 0],
      },
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: {
        color: getThemeTextPrimary(),
        fontSize: 14,
      },
      splitLine: {
        lineStyle: {
          type: 'dashed',
          color: 'rgba(32, 45, 64, 0.06)',
          width: 1,
        },
      },
    },
    series: [buildSeries(item, categories, color)],
  }
}

const renderCharts = async (list: SatelliteVolume[]) => {
  const validList = list.filter((item) => item.points?.length)
  if (!validList.length) {
    empty.value = true
    chartList.value = []
    resetSummary()
    disposeAllCharts()
    return
  }

  empty.value = false
  updateSummary(validList)
  disposeAllCharts()
  chartList.value = validList
  await nextTick()

  validList.forEach((item, index) => {
    const key = getChartKey(item, index)
    const instance = ensureChart(key)
    if (!instance) return
    const color = SERIES_COLORS[index % SERIES_COLORS.length]
    const width =
      chartEls.get(key)?.clientWidth || instance.getWidth() || 0
    // Source: https://echarts.apache.org/handbook/en/how-to/data/dynamic-data/
    instance.setOption(buildOption(item, color, width), { notMerge: true })
  })

  handleResize()
}

const fetchChart = async () => {
  if (!timeRange.value?.[0] || !timeRange.value?.[1]) {
    ElMessage.warning('请选择时间范围')
    return
  }

  loading.value = true
  empty.value = false
  try {
    const res = await SatelliteDataAnalysisModel.dataVolume({
      startTime: timeRange.value[0],
      endTime: timeRange.value[1],
      timeGrouping: timeGrouping.value,
    })
    const list = Array.isArray(res?.info) ? res.info : []
    await renderCharts(list)
  } catch (e: any) {
    empty.value = true
    chartList.value = []
    resetSummary()
    disposeAllCharts()
    ElMessage.error(e?.message || '查询数传量失败')
  } finally {
    loading.value = false
  }
}

const updateXAxisLabelByWidth = (item: SatelliteVolume, key: string) => {
  const instance = chartInstances.get(key)
  if (!instance) return
  const categories = getCategories(item)
  const fontSize = getXAxisLabelFontSize(categories.length)
  const width = instance.getWidth() || chartEls.get(key)?.clientWidth || 0
  instance.setOption({
    xAxis: {
      axisLabel: {
        fontSize,
        interval: getXAxisLabelInterval(categories.length, width, fontSize),
      },
    },
  })
}

const handleResize = () => {
  chartList.value.forEach((item, index) => {
    const key = getChartKey(item, index)
    const instance = chartInstances.get(key)
    if (!instance) return
    instance.resize()
    updateXAxisLabelByWidth(item, key)
  })
}

const handleClose = () => {
  visible.value = false
  window.removeEventListener('resize', handleResize)
  disposeAllCharts()
  chartList.value = []
  empty.value = false
  resetSummary()
}

const open = async () => {
  visible.value = true
  timeRange.value = defaultTimeRange()
  timeGrouping.value = 'DAY'
  resetSummary()
  await nextTick()
  window.addEventListener('resize', handleResize)
  await fetchChart()
}

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  disposeAllCharts()
})

defineExpose({ open })
</script>

<style scoped lang="scss">
.analysis-dialog-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  width: 100%;
  padding-right: 8px;
}

.analysis-dialog-header__main {
  display: flex;
  align-items: baseline;
  gap: 10px;
  min-width: 0;
}

.analysis-dialog-header__title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  line-height: 24px;
  letter-spacing: 0.02em;
}

.analysis-dialog-header__subtitle {
  font-size: 12px;
  font-weight: 400;
  color: var(--text-placeholder);
  line-height: 18px;
  white-space: nowrap;
}

.mapping-config-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;

  &__icon {
    margin-right: 2px;
    font-size: 14px;
  }
}

.analysis-body {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
  overflow: hidden;
}

.analysis-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-shrink: 0;
  padding: 10px 12px;
  background: var(--fill-base);
  border: 1px solid var(--border-lighter);
  border-radius: 8px;
  box-shadow: 0 1px 0 rgba(32, 45, 64, 0.02);
}

.analysis-toolbar__left {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  min-width: 0;
}

.analysis-toolbar__right {
  display: flex;
  align-items: center;
  flex-shrink: 0;
  margin-left: auto;
}

.filter-date {
  width: 360px;
}

.filter-grouping {
  width: 120px;
  flex-shrink: 0;
}

.filter-query {
  margin-left: 4px;
}

.filter-batch-download {
  display: inline-flex;
  align-items: center;
  gap: 4px;

  &__icon {
    font-size: 14px;
  }
}

.analysis-summary {
  position: relative;
  z-index: 2;
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 6px 4px;
  flex-shrink: 0;
  padding: 2px 6px 10px;
  font-size: 13px;
  color: var(--text-regular);
  line-height: 20px;

  &__item {
    display: inline-flex;
    align-items: baseline;
    gap: 6px;
  }

  &__item--muted {
    color: var(--text-placeholder);
    font-size: 12px;
  }

  &__label {
    color: var(--text-placeholder);
    font-size: 12px;
  }

  &__value {
    font-size: 14px;
    font-weight: 600;
    color: var(--text-primary);
    font-variant-numeric: tabular-nums;
  }

  &__value--accent {
    color: var(--success-color);
  }

  &__sep {
    margin: 0 8px;
    color: var(--border-dark);
    user-select: none;
  }
}

.summary-fade-enter-active,
.summary-fade-leave-active {
  transition: opacity 0.2s ease;
}

.summary-fade-enter-from,
.summary-fade-leave-to {
  opacity: 0;
}

.chart-stage {
  position: relative;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  padding: 10px;
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--el-color-primary) 4%, var(--fill-base)) 0%,
    var(--fill-base) 28%
  );
  border: 1px solid var(--border-lighter);
  border-radius: 10px;
  overflow: hidden;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.65),
    0 1px 2px rgba(32, 45, 64, 0.03);

  &__glow {
    position: absolute;
    top: -40%;
    right: -10%;
    width: 42%;
    height: 70%;
    pointer-events: none;
    background: radial-gradient(
      ellipse at center,
      color-mix(in srgb, var(--el-color-primary) 10%, transparent) 0%,
      transparent 70%
    );
  }
}

.chart-grid {
  position: relative;
  z-index: 1;
  flex: 1;
  min-height: 0;
  overflow-x: hidden;
  overflow-y: auto;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  /* 一页最多 4 个：两行填满可视区，超出纵向滚动 */
  grid-auto-rows: calc((100% - 12px) / 2);
  gap: 12px;
  padding-right: 2px;
}

.chart-card {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
  padding: 8px 10px 6px;
  background: var(--fill-base);
  border: 1px solid var(--border-lighter);
  border-radius: 8px;
  box-shadow: 0 1px 2px rgba(32, 45, 64, 0.03);
}

.chart-card__header {
  position: absolute;
  top: 8px;
  right: 10px;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: flex-end;
}

.chart-card__download {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

.chart-card__download-icon {
  font-size: 14px;
}

.chart-card__body {
  flex: 1;
  min-height: 0;
  width: 100%;
}

.chart-empty {
  position: absolute;
  inset: 0;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  background: color-mix(in srgb, var(--fill-base) 88%, transparent);
  backdrop-filter: blur(1px);
  pointer-events: none;

  &__hint {
    margin: 8px 0 0;
    font-size: 12px;
    line-height: 18px;
    color: var(--text-placeholder);
  }
}

.analysis-dialog-footer {
  display: flex;
  justify-content: flex-end;
}

@media (max-width: 1100px) {
  .filter-date {
    width: 320px;
  }

  .analysis-dialog-header__subtitle {
    display: none;
  }

  .chart-grid {
    grid-template-columns: 1fr;
    grid-auto-rows: calc((100% - 12px) / 2);
  }
}
</style>

<style lang="scss">
.data-analysis-dialog-body {
  display: flex !important;
  flex-direction: column;
  height: calc(100vh - 110px);
  padding: 12px 16px 8px !important;
  background: var(--bg-page) !important;
  overflow: hidden !important;
}
</style>
