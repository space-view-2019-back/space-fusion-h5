import type { SavedGroup } from '@/views/telemetryCustomParamMonitor/hooks/types'

import { computed, ref } from 'vue'

import { defineStore } from 'pinia'

import { normalizeSingleCurveToPercent } from '@/utils/normalizeCurve'

export interface CurveParamRow {
  key: string
  satelliteName: string
  modelName: string
  sourceLabel: string
  paramName: string
  paramCode: string
  paramId: string
  color: string
  sourceValue: string
  engineeringValue: string
  verticalLineValue: string
  currentValue: string
  unit: string
  updateTime: string
  visible: boolean
}

interface CurvePoint {
  timestamp: number
  paramValue: number | null
  rawValue: number | null
}

interface LatestValue {
  paramValue: unknown
  rawValue: unknown
  timestamp: string
}

const MAX_POINTS_PER_PARAM = 3000
const HISTORY_POINTS_LIMIT = 500
const DEFAULT_CURVE_COLORS = [
  '#409EFF',
  '#67C23A',
  '#E6A23C',
  '#F56C6C',
  '#909399',
  '#9C27B0',
]

function toNumberOrNull(value: unknown) {
  const n = Number(value)
  return Number.isFinite(n) ? n : null
}

function parseTimeToMs(value: string): number | null {
  const text = String(value || '').trim()
  if (!text) return null
  const direct = Date.parse(text)
  if (Number.isFinite(direct)) return direct
  const digits = text.replace(/[^\d]/g, '')
  if (digits.length < 14) return null
  const y = Number(digits.slice(0, 4))
  const m = Number(digits.slice(4, 6)) - 1
  const d = Number(digits.slice(6, 8))
  const hh = Number(digits.slice(8, 10))
  const mm = Number(digits.slice(10, 12))
  const ss = Number(digits.slice(12, 14))
  const ms = new Date(y, m, d, hh, mm, ss).getTime()
  return Number.isFinite(ms) ? ms : null
}

function parseWindowMinutes(value: string): number | null {
  const text = String(value || '').trim()
  if (!text) return null
  const n = Number(text)
  if (!Number.isFinite(n) || n <= 0) return null
  return n
}

export const telemetryRealtimeHistoryCurveStore = defineStore(
  'telemetryRealtimeHistoryCurve',
  () => {
    const savedGroup = ref<SavedGroup | null>(null)
    const selectedRows = ref<CurveParamRow[]>([])
    const cacheByParamId = ref<Record<string, CurvePoint[]>>({})
    const rawDisplayByParamId = ref<Record<string, CurvePoint[]>>({})
    const displayByParamId = ref<Record<string, CurvePoint[]>>({})
    const latestValueByParamId = ref<Record<string, LatestValue>>({})

    const usePercentValue = ref(false)
    const isPaused = ref(false)
    const useDelayMode = ref(false)
    const yAxisMin = ref<number | null>(null)
    const yAxisMax = ref<number | null>(null)
    const dataTimeValue = ref('')
    // 数据时间窗口（分钟）。null = 不按时间窗口过滤
    const appliedWindowMinutes = ref<number | null>(null)

    const selectedParamIds = computed(() =>
      selectedRows.value.map((row) => row.paramId).filter(Boolean)
    )

    const visibleRows = computed(() =>
      selectedRows.value.filter((row) => row.visible !== false)
    )

    function setSavedGroup(payload: SavedGroup | null) {
      savedGroup.value = payload ? structuredClone(payload) : null
    }

    function setSelectedRows(rows: Array<Omit<CurveParamRow, 'key' | 'visible'>>) {
      const oldMap = new Map(selectedRows.value.map((row) => [row.paramId, row]))
      selectedRows.value = rows
        .filter((row) => row.paramId)
        .map((row, idx) => {
          const old = oldMap.get(row.paramId)
          return {
            ...row,
            key: `${row.paramId}_${row.satelliteName}`,
            visible: old?.visible ?? true,
            color: old?.color || row.color || DEFAULT_CURVE_COLORS[idx % DEFAULT_CURVE_COLORS.length],
            sourceValue: old?.sourceValue || row.sourceValue || '',
            engineeringValue: old?.engineeringValue || row.engineeringValue || '',
            verticalLineValue: old?.verticalLineValue || row.verticalLineValue || '',
          }
        })
      syncDisplayFromCache()
    }

    function setRowVisible(paramId: string, visible: boolean) {
      selectedRows.value = selectedRows.value.map((row) =>
        row.paramId === paramId ? { ...row, visible } : row
      )
      syncDisplayFromCache()
    }

    function removeRow(paramId: string) {
      selectedRows.value = selectedRows.value.filter((row) => row.paramId !== paramId)
      delete cacheByParamId.value[paramId]
      delete rawDisplayByParamId.value[paramId]
      delete displayByParamId.value[paramId]
      delete latestValueByParamId.value[paramId]
      displayByParamId.value = { ...displayByParamId.value }
    }

    function setRowColor(paramId: string, color: string) {
      selectedRows.value = selectedRows.value.map((row) =>
        row.paramId === paramId ? { ...row, color } : row
      )
    }

    function clearChart() {
      const next: Record<string, CurvePoint[]> = {}
      selectedParamIds.value.forEach((id) => {
        next[id] = []
      })
      cacheByParamId.value = next
      rawDisplayByParamId.value = {}
      latestValueByParamId.value = {}
      syncDisplayFromCache()
    }

    function setUsePercentValue(value: boolean) {
      usePercentValue.value = Boolean(value)
      syncDisplayFromCache()
    }

    function setPause(value: boolean) {
      isPaused.value = Boolean(value)
      if (!isPaused.value) syncDisplayFromCache()
    }

    function setDelayMode(value: boolean) {
      useDelayMode.value = Boolean(value)
    }

    function setYAxis(min: number | null, max: number | null) {
      yAxisMin.value = min
      yAxisMax.value = max
      syncDisplayFromCache()
    }

    function setDataTimeText(value: string) {
      dataTimeValue.value = value
    }

    function applyDataTimeFilter() {
      appliedWindowMinutes.value = parseWindowMinutes(dataTimeValue.value)
      syncDisplayFromCache()
    }

    function normalizePoints(points: CurvePoint[]): CurvePoint[] {
      if (!usePercentValue.value) return points
      const rawValues = points.map((point) => point.paramValue ?? point.rawValue)
      const normalizedValues = normalizeSingleCurveToPercent(rawValues, {
        centerWhenFlat: 50,
      })
      return points.map((point, idx) => ({
        ...point,
        paramValue: normalizedValues[idx],
      }))
    }

    function filterPointsByWindow(points: CurvePoint[]): CurvePoint[] {
      if (!points.length) return []
      if (appliedWindowMinutes.value === null) {
        return points.slice(-HISTORY_POINTS_LIMIT)
      }
      // 以当前序列最新点作为窗口结束时刻，适配历史回放与实时滚动
      const endTime = points[points.length - 1].timestamp
      const startTime = endTime - appliedWindowMinutes.value * 60 * 1000
      return points
        .filter((point) => point.timestamp >= startTime && point.timestamp <= endTime)
        .slice(-HISTORY_POINTS_LIMIT)
    }

    function syncDisplayFromCache() {
      const next: Record<string, CurvePoint[]> = {}
      const rawNext: Record<string, CurvePoint[]> = {}
      visibleRows.value.forEach((row) => {
        const points = cacheByParamId.value[row.paramId] || []
        const latestPoints = filterPointsByWindow(points)
        rawNext[row.paramId] = latestPoints
        next[row.paramId] = normalizePoints(latestPoints)
      })
      rawDisplayByParamId.value = rawNext
      displayByParamId.value = next

      selectedRows.value = selectedRows.value.map((row) => {
        const latestRaw = latestValueByParamId.value[row.paramId]
        const displayPoints = next[row.paramId] || []
        const latestDisplay = displayPoints[displayPoints.length - 1]
        const currentValue = usePercentValue.value
          ? latestDisplay?.paramValue === null || latestDisplay?.paramValue === undefined
            ? '-'
            : `${latestDisplay.paramValue.toFixed(2)}%`
          : String(latestRaw?.paramValue ?? latestRaw?.rawValue ?? '-')
        return {
          ...row,
          currentValue,
          sourceValue: String(latestRaw?.rawValue ?? '-'),
          engineeringValue: String(latestRaw?.paramValue ?? latestRaw?.rawValue ?? '-'),
          updateTime: latestRaw?.timestamp || row.updateTime,
        }
      })
    }

    function ingestParamMessage(payload: {
      paramId: string
      paramValue: unknown
      rawValue: unknown
      timestamp: string
    }) {
      const paramId = String(payload.paramId || '')
      if (!paramId) return
      latestValueByParamId.value[paramId] = {
        paramValue: payload.paramValue,
        rawValue: payload.rawValue,
        timestamp: payload.timestamp || '',
      }
      const ts = parseTimeToMs(payload.timestamp) ?? Date.now()
      const point: CurvePoint = {
        timestamp: ts,
        paramValue: toNumberOrNull(payload.paramValue),
        rawValue: toNumberOrNull(payload.rawValue),
      }
      const list = cacheByParamId.value[paramId] || []
      list.push(point)
      if (list.length > MAX_POINTS_PER_PARAM) {
        list.splice(0, list.length - MAX_POINTS_PER_PARAM)
      }
      cacheByParamId.value[paramId] = list

      if (!isPaused.value) {
        syncDisplayFromCache()
      } else {
        selectedRows.value = selectedRows.value.map((row) =>
          row.paramId === paramId
            ? {
                ...row,
                currentValue: String(payload.paramValue ?? payload.rawValue ?? '-'),
                updateTime: payload.timestamp || '',
              }
            : row
        )
      }
    }

    function resetAll() {
      selectedRows.value = []
      cacheByParamId.value = {}
      rawDisplayByParamId.value = {}
      displayByParamId.value = {}
      latestValueByParamId.value = {}
      savedGroup.value = null
      usePercentValue.value = false
      isPaused.value = false
      useDelayMode.value = false
      yAxisMin.value = null
      yAxisMax.value = null
      dataTimeValue.value = ''
      appliedWindowMinutes.value = null
    }

    return {
      savedGroup,
      selectedRows,
      selectedParamIds,
      visibleRows,
      displayByParamId,
      rawDisplayByParamId,
      usePercentValue,
      isPaused,
      useDelayMode,
      yAxisMin,
      yAxisMax,
      dataTimeValue,
      appliedWindowMinutes,
      setSavedGroup,
      setSelectedRows,
      setRowVisible,
      setRowColor,
      removeRow,
      clearChart,
      setUsePercentValue,
      setPause,
      setDelayMode,
      setYAxis,
      setDataTimeText,
      applyDataTimeFilter,
      ingestParamMessage,
      syncDisplayFromCache,
      resetAll,
    }
  }
)
