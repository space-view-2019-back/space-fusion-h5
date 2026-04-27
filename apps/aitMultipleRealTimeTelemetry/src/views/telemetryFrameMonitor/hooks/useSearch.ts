import { querySatelliteGroup } from '@ait/api/index'
import { useElementSize } from '@vueuse/core'

import { computed, onBeforeUnmount, ref, watch } from 'vue'

import { aitMultipleRealTimeTelemetryStore } from '@/store/modules/aitMultipleRealTimeTelemetry'

const DEFAULT_TELEMETRY_FRAME_LENGTH = 30
const TELEMETRY_FRAME_LENGTH_STORAGE_KEY =
  'ait-telemetry-frame-monitor-row-length'

/**
 * 遥测帧监视搜索相关逻辑
 */
export const useSearch = () => {
  const AITStore = aitMultipleRealTimeTelemetryStore()

  // 遥测类型（实时/延时）
  const telemetryType = ref(true)
  // 遥测帧长度（控制表格动态列数量）
  const telemetryFrameLength = ref<number>(
    Number(AITStore.telemetryFrameLength || DEFAULT_TELEMETRY_FRAME_LENGTH)
  )

  // 卫星级联选择器容器引用
  const cascaderContainerRef = ref(null)
  const { width: cascaderWidth } = useElementSize(cascaderContainerRef)

  // 已授权卫星数据
  const authedSatellite = ref()

  // 创建 Canvas 上下文用于测量文本宽度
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

  // 动态计算最大显示标签数
  const maxTags = computed(() => {
    const width = cascaderWidth.value
    if (!width) return 1

    const ids = AITStore.satelliteIds || []
    const total = ids.length
    if (total === 0) return 1

    const map = AITStore.satelliteIdMap

    // 常量定义 (px)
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

  // 卫星选择变化处理
  const setSatelliteMultiSelectList = (data: any) => {
    const statelliteIds = data.map(
      (i: string[]) => Array.isArray(i) && i[i.length - 1]
    )

    const statelliteList = statelliteIds.map(
      (i: string) => AITStore.satelliteIdMap[i]
    )

    AITStore.setSelectedSatelliteList(statelliteList)
  }

  // 显示类型变化处理
  const handleShowTypeChange = (value: any) => {
    AITStore.setShowType(value)
  }

  let telemetryFrameLengthTimer: ReturnType<typeof setTimeout> | null = null

  const loadTelemetryFrameLengthFromLocal = () => {
    const localValue = localStorage.getItem(TELEMETRY_FRAME_LENGTH_STORAGE_KEY)
    const parsed = Number(localValue)
    const safeLength =
      Number.isFinite(parsed) && parsed > 0
        ? Math.floor(parsed)
        : Number(
            AITStore.telemetryFrameLength || DEFAULT_TELEMETRY_FRAME_LENGTH
          )

    telemetryFrameLength.value = safeLength
    AITStore.setTelemetryFrameLength(safeLength)
  }

  // 输入过程中仅做数据清洗（不触发表格更新）
  watch(
    () => telemetryFrameLength.value,
    (value) => {
      if (value === null || Number.isNaN(value as number)) {
        telemetryFrameLength.value = DEFAULT_TELEMETRY_FRAME_LENGTH
        return
      }
      const safeValue = Math.max(0, Math.floor(Number(value)))
      if (safeValue !== value) {
        telemetryFrameLength.value = safeValue
        return
      }

      if (telemetryFrameLengthTimer) {
        clearTimeout(telemetryFrameLengthTimer)
      }
      telemetryFrameLengthTimer = setTimeout(() => {
        applyTelemetryFrameLength()
      }, 200)
    },
    { immediate: false }
  )

  // 数值变化后延迟同步帧长度，避免输入过程中频繁重建列
  const applyTelemetryFrameLength = () => {
    const parsed = Number(telemetryFrameLength.value)
    const safeLength =
      Number.isFinite(parsed) && parsed > 0
        ? Math.floor(parsed)
        : DEFAULT_TELEMETRY_FRAME_LENGTH

    telemetryFrameLength.value = safeLength
    AITStore.setTelemetryFrameLength(safeLength)
    localStorage.setItem(
      TELEMETRY_FRAME_LENGTH_STORAGE_KEY,
      String(safeLength)
    )
  }

  onBeforeUnmount(() => {
    if (telemetryFrameLengthTimer) {
      clearTimeout(telemetryFrameLengthTimer)
      telemetryFrameLengthTimer = null
    }
  })

  // 初始化已选卫星列表
  const initSelectedSatelliteList = () => {
    if (!Object.keys(AITStore.satelliteIdMap).length) {
      return setTimeout(() => {
        initSelectedSatelliteList()
      }, 30)
    }

    const statelliteList = AITStore.satelliteIds
      .map((i) => i[i.length - 1])
      .filter(Boolean)
      .map((i) => AITStore.satelliteIdMap[i])
      .filter(Boolean)

    AITStore.setSelectedSatelliteList(statelliteList)
  }

  // 获取卫星组数据
  const getSatelliteGroup = async () => {
    const res = await querySatelliteGroup()
    if (res.status) {
      authedSatellite.value = res.info
      AITStore.setSatelliteIdMap(res.info)
    }
  }

  // 初始化
  const init = () => {
    loadTelemetryFrameLengthFromLocal()
    AITStore.setShowType('rawValue')
    initSelectedSatelliteList()
    getSatelliteGroup()
  }

  return {
    // 状态
    telemetryType,
    telemetryFrameLength,
    cascaderContainerRef,
    authedSatellite,
    maxTags,
    AITStore,

    // 方法
    setSatelliteMultiSelectList,
    handleShowTypeChange,
    applyTelemetryFrameLength,
    init,
  }
}
