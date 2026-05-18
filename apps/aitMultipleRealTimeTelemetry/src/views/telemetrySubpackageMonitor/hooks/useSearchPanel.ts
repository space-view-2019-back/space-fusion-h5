import { querySatelliteGroup } from '@ait/api/index'
import { useAppStore } from '@ait/store'
import { useElementSize } from '@vueuse/core'

import { computed, onMounted, ref } from 'vue'

import { aitMultipleRealTimeTelemetryStore } from '@/store/modules/aitMultipleRealTimeTelemetry'

export const useSearchPanel = () => {
  const DEFAULT_TELEMETRY_FRAME_LENGTH = 20
  const TELEMETRY_FRAME_LENGTH_STORAGE_KEY =
    'ait-subpackage-table-column-length'
  /** 历史分包页单独存的卫星，迁移到 store 公共 key `aitSatelliteIds` 后可删 */
  const LEGACY_SELECTED_SATELLITES_STORAGE_KEY =
    'ait-subpackage-selected-satellites'
  const app = useAppStore()
  const AITStore = aitMultipleRealTimeTelemetryStore()

  const telemetryType = computed({
    get: () => AITStore.subpackageTelemetryRealtime,
    set: (value: boolean) => {
      AITStore.setSubpackageTelemetryRealtime(value)
    },
  })
  const selectedSatellitesForDisplay = ref<any[]>([])
  const cascaderContainerRef = ref()
  const { width: cascaderWidth } = useElementSize(cascaderContainerRef)
  const authedSatellite = ref()

  let canvasContext: CanvasRenderingContext2D | null = null
  const measureTextWidth = (
    text: string,
    font = '12px "Helvetica Neue", Helvetica, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "微软雅黑", Arial, sans-serif'
  ) => {
    if (!canvasContext) {
      const canvas = document.createElement('canvas')
      canvasContext = canvas.getContext('2d')
    }
    if (canvasContext) {
      canvasContext.font = font
      return canvasContext.measureText(text).width
    }
    return 0
  }

  const maxTags = computed(() => {
    const width = cascaderWidth.value
    if (!width) return 1
    const ids = AITStore.satelliteIds || []
    const total = ids.length
    if (total === 0) return 1

    const map = AITStore.satelliteIdMap
    const CONTAINER_PADDING = 280
    const TAG_PADDING = 30
    const TAG_GAP = 6
    const REST_TAG_WIDTH = 45

    const available = width - CONTAINER_PADDING
    let currentWidth = 0
    let count = 1

    for (let i = 0; i < total; i++) {
      const path = ids[i]
      const id = Array.isArray(path) ? path[path.length - 1] : path
      const item = map?.[id]
      const label =
        item?.label || item?.name || (typeof id === 'string' ? id : 'Item')
      const textWidth = measureTextWidth(label)
      const tagWidth = textWidth + TAG_PADDING

      if (i === total - 1) {
        if (currentWidth + tagWidth <= available) {
          count++
        }
      } else {
        const widthNeeded = currentWidth + tagWidth + TAG_GAP + REST_TAG_WIDTH
        if (widthNeeded <= available) {
          currentWidth += tagWidth + TAG_GAP
          count++
        } else {
          break
        }
      }
    }

    if (count < total && count < 5) {
      count++
    }
    return Math.max(1, count)
  })

  const handleShowTypeChange = (
    value: 'paramValue' | 'rawValue' | 'paramValueAndRawValue' | any
  ) => {
    AITStore.setShowType(value)
  }

  const telemetryFrameLength = computed({
    get: () =>
      Number(AITStore.telemetryFrameLength || DEFAULT_TELEMETRY_FRAME_LENGTH),
    set: (value: number) => {
      const safeLength = value > 0 ? value : DEFAULT_TELEMETRY_FRAME_LENGTH
      AITStore.setTelemetryFrameLength(safeLength)
      localStorage.setItem(
        TELEMETRY_FRAME_LENGTH_STORAGE_KEY,
        String(safeLength)
      )
    },
  })

  const setSatelliteMultiSelectList = (data: any) => {
    selectedSatellitesForDisplay.value = data
    AITStore.setSatelliteIds(data as any)
    const statelliteIds = data.map(
      (i: string[]) => Array.isArray(i) && i[i.length - 1]
    )
    const statelliteList = statelliteIds.map(
      (i: string) => AITStore.satelliteIdMap[i]
    )
    AITStore.setSelectedSatelliteList(statelliteList)
  }

  const initSelectedSatelliteList = () => {
    if (!Object.keys(AITStore.satelliteIdMap).length) {
      return
    }
    const statelliteList = AITStore.satelliteIds
      .map((i) => i[i.length - 1])
      .filter(Boolean)
      .map((i) => AITStore.satelliteIdMap[i])
      .filter(Boolean)
    AITStore.setSelectedSatelliteList(statelliteList)
  }

  const getSatelliteGroup = async () => {
    const res = await querySatelliteGroup()
    if (res.status) {
      authedSatellite.value = res.info
      AITStore.setSatelliteIdMap(res.info)
      initSelectedSatelliteList()
      selectedSatellitesForDisplay.value = Array.isArray(AITStore.satelliteIds)
        ? [...AITStore.satelliteIds]
        : []
    }
  }

  const migrateLegacySatelliteSelectionIfNeeded = () => {
    if (AITStore.satelliteIds?.length) {
      return
    }
    try {
      const raw = localStorage.getItem(LEGACY_SELECTED_SATELLITES_STORAGE_KEY)
      if (!raw) {
        return
      }
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length) {
        AITStore.setSatelliteIds(parsed as any)
        localStorage.removeItem(LEGACY_SELECTED_SATELLITES_STORAGE_KEY)
      }
    } catch {
      // ignore
    }
  }

  onMounted(() => {
    const localLength = Number.parseInt(
      localStorage.getItem(TELEMETRY_FRAME_LENGTH_STORAGE_KEY) ||
        String(DEFAULT_TELEMETRY_FRAME_LENGTH),
      10
    )
    const safeLength =
      localLength > 0 ? localLength : DEFAULT_TELEMETRY_FRAME_LENGTH
    AITStore.setTelemetryFrameLength(safeLength)
    migrateLegacySatelliteSelectionIfNeeded()
    getSatelliteGroup()
    app.setConstellationPageHeaderVisible(false)
    app.setSatelliteMultiSelect(false)
  })

  return {
    AITStore,
    telemetryType,
    selectedSatellitesForDisplay,
    cascaderContainerRef,
    authedSatellite,
    maxTags,
    telemetryFrameLength,
    handleShowTypeChange,
    setSatelliteMultiSelectList,
  }
}
