import { queryHistoryTelemetryApi } from '@satManager/api/sat-telemetry/TelemetryFrameModel'
import type { ParamDataQueryRES } from '@satManager/api/sat-telemetry/types/TelemetryFrameModelTypes'

import type { ComputedRef } from 'vue'
import { ref, shallowRef, watch } from 'vue'

import { formatByDefault } from '@/utils/dateUtils'

import type { ParsedQueryCondition } from '../types'
import type { SparklinePayload } from '../utils/sparkline'
import { buildSparklinePayload } from '../utils/sparkline'

export type SparklineDataMap = Record<string, SparklinePayload>

/** 将时间范围按最多 3 天一段切分 */
const splitTimeRange = (
  startTime: string,
  endTime: string
): Array<[string, string]> => {
  const MS_PER_3_DAYS = 3 * 24 * 60 * 60 * 1000
  const start = new Date(startTime).getTime()
  const end = new Date(endTime).getTime()
  if (isNaN(start) || isNaN(end) || start >= end) return []

  const chunks: Array<[string, string]> = []
  let cursor = start
  while (cursor < end) {
    const chunkEnd = Math.min(cursor + MS_PER_3_DAYS, end)
    chunks.push([
      formatByDefault(new Date(cursor)),
      formatByDefault(new Date(chunkEnd)),
    ])
    cursor = chunkEnd
  }
  return chunks
}

const pickMax = (...values: Array<number | undefined>) => {
  const validValues = values.filter(
    (value): value is number =>
      typeof value === 'number' && Number.isFinite(value)
  )
  return validValues.length ? Math.max(...validValues) : undefined
}

const pickMin = (...values: Array<number | undefined>) => {
  const validValues = values.filter(
    (value): value is number =>
      typeof value === 'number' && Number.isFinite(value)
  )
  return validValues.length ? Math.min(...validValues) : undefined
}

/** 将单次返回的分片数据合并到现有曲线数据中 */
const mergeCurveChunk = (
  currentData: ParamDataQueryRES,
  currentSparklineData: SparklineDataMap,
  chunkData: ParamDataQueryRES
): {
  nextData: ParamDataQueryRES
  nextSparklineData: SparklineDataMap
} => {
  const nextData: ParamDataQueryRES = { ...currentData }
  const nextSparklineData: SparklineDataMap = { ...currentSparklineData }

  for (const [paramId, entry] of Object.entries(chunkData)) {
    const currentEntry = nextData[paramId]

    if (!currentEntry) {
      const nextEntry = {
        ...entry,
        paramDataList: [...(entry.paramDataList || [])],
      }
      nextData[paramId] = nextEntry
      const sparklinePayload = buildSparklinePayload(nextEntry.paramDataList)
      if (sparklinePayload) {
        nextSparklineData[paramId] = sparklinePayload
      } else {
        delete nextSparklineData[paramId]
      }
      continue
    }

    const nextEntry = {
      ...currentEntry,
      ...entry,
      paramDataList: [
        ...(currentEntry.paramDataList || []),
        ...(entry.paramDataList || []),
      ],
      maxValue: pickMax(currentEntry.maxValue, entry.maxValue),
      minValue: pickMin(currentEntry.minValue, entry.minValue),
      maxViewValue: pickMax(currentEntry.maxViewValue, entry.maxViewValue),
      minViewValue: pickMin(currentEntry.minViewValue, entry.minViewValue),
    }
    nextData[paramId] = nextEntry

    const sparklinePayload = buildSparklinePayload(nextEntry.paramDataList)
    if (sparklinePayload) {
      nextSparklineData[paramId] = sparklinePayload
    } else {
      delete nextSparklineData[paramId]
    }
  }

  return { nextData, nextSparklineData }
}

/**
 * 获取报表参数曲线数据
 *
 * 从 queryConditionParsed 中提取所有主键参数 ID，
 * 按时间范围分段（每段最多 3 天）调用历史遥测接口，
 * 合并后以 paramId 为键返回曲线数据。
 */
export const useReportCurveData = (
  queryConditionRef: ComputedRef<ParsedQueryCondition | null>
) => {
  const curveLoading = ref(false)
  const curveDataMap = shallowRef<ParamDataQueryRES>({})
  const sparklineDataMap = shallowRef<SparklineDataMap>({})
  /** 曲线分段请求总数 */
  const curveRequestTotal = ref(0)
  /** 已完成的分段请求数 */
  const curveRequestDone = ref(0)
  let requestVersion = 0

  const resetCurveRequestProgress = () => {
    curveRequestTotal.value = 0
    curveRequestDone.value = 0
  }

  /** 手动中断正在进行的曲线分段请求 */
  const stopCurveRequests = () => {
    ++requestVersion
    curveLoading.value = false
    resetCurveRequestProgress()
  }

  watch(
    queryConditionRef,
    async (qc) => {
      const currentRequestVersion = ++requestVersion
      curveDataMap.value = {}
      sparklineDataMap.value = {}
      resetCurveRequestProgress()

      if (!qc) {
        curveLoading.value = false
        return
      }

      const dtls = (qc as any).paramReportDtls
      if (!dtls?.length) {
        curveLoading.value = false
        return
      }

      // 提取所有主键参数 ID
      const paramIds: string[] = dtls.map((d: any) => d.paramId).filter(Boolean)
      if (!paramIds.length) {
        curveLoading.value = false
        return
      }

      const satelliteId = (qc as any).satelliteId
      const startTime = qc.timeRange?.startTime
      const endTime = qc.timeRange?.endTime
      if (!satelliteId || !startTime || !endTime) {
        curveLoading.value = false
        return
      }

      const timeChunks = splitTimeRange(startTime, endTime)
      if (!timeChunks.length) {
        curveLoading.value = false
        return
      }

      curveRequestTotal.value = timeChunks.length
      curveRequestDone.value = 0
      curveLoading.value = true
      try {
        // 串行请求，每段返回后立即追加，首段返回即可先渲染图表
        for (const [chunkStart, chunkEnd] of timeChunks) {
          if (currentRequestVersion === requestVersion) {
            curveRequestDone.value += 1
          }
          const res = await queryHistoryTelemetryApi({
            satelliteId,
            paramIds,
            paramTypes: [1],
            algorithmParamIds: [],
            timeType: 0,
            searchTimeRange: [chunkStart, chunkEnd],
          })
          if (currentRequestVersion !== requestVersion) return

          if (res.status && res.info) {
            const { nextData, nextSparklineData } = mergeCurveChunk(
              curveDataMap.value,
              sparklineDataMap.value,
              res.info as ParamDataQueryRES
            )
            curveDataMap.value = nextData
            sparklineDataMap.value = nextSparklineData
          }
        }
      } catch (error) {
        if (currentRequestVersion !== requestVersion) return
        console.error('获取曲线数据失败:', error)
        curveDataMap.value = {}
        sparklineDataMap.value = {}
      } finally {
        if (currentRequestVersion === requestVersion) {
          curveLoading.value = false
          resetCurveRequestProgress()
        }
      }
    },
    { immediate: true }
  )

  return {
    curveLoading,
    curveDataMap,
    sparklineDataMap,
    curveRequestTotal,
    curveRequestDone,
    stopCurveRequests,
  }
}
