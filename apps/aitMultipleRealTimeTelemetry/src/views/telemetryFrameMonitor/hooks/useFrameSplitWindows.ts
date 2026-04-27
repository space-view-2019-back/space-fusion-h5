import { useResizeObserver } from '@vueuse/core'
import { debounce } from 'lodash-es'

import { nextTick, onBeforeUnmount, onMounted, ref, type Ref, watch } from 'vue'

import { aitMultipleRealTimeTelemetryStore } from '@/store/modules/aitMultipleRealTimeTelemetry'

/**
 * VueDragSplit 窗口对象（与组件约定的数据结构保持一致）
 */
export interface SatelliteWindowItem {
  key: string
  label: string
  value: string
  count: number
}

interface UseFrameSplitWindowsOptions {
  /**
   * 外层容器（FrameTable 根容器），用于计算内层表格可用高度
   */
  tableContainerRef: Ref<HTMLElement | undefined>
  /**
   * 由 useTable 提供：用于在分栏变化后触发 vxe-table 重新计算
   */
  recalculateTable: () => void
}

/**
 * 遥测帧监视页 - 多卫星分窗逻辑封装
 *
 * 设计目标：
 * 1. 将「选中卫星列表」与「VueDragSplit 窗口列表」做双向同步；
 * 2. 降低组件内状态复杂度，避免模板文件承载过多业务流程；
 * 3. 对关键边界（组件尚未挂载、主动关窗/被动关窗）做显式处理。
 */
export const useFrameSplitWindows = (options: UseFrameSplitWindowsOptions) => {
  const { tableContainerRef, recalculateTable } = options
  const AITStore = aitMultipleRealTimeTelemetryStore()

  /**
   * VueDragSplit 组件实例。
   * 通过实例方法 newWindow / closeWindow 控制窗口增删。
   */
  const vueDragSplitRef = ref<any>(null)

  /**
   * 当前激活标签 key（对应卫星 id）
   */
  const activeTabKey = ref('')

  /**
   * VueDragSplit 的窗口列表（v-model:windowListSync）
   */
  const windowList = ref<SatelliteWindowItem[]>([])

  /**
   * 快速索引当前已存在窗口 key，减少重复遍历
   */
  const existingWindowKeys = ref<Set<string>>(new Set())

  /**
   * 强制刷新计数器。
   * 在分栏尺寸/拖拽后递增，用作 TabView key 的一部分，驱动必要的重渲染。
   */
  const refreshCounter = ref(0)

  /**
   * 内嵌 vxe-table 高度（由外层容器动态换算）
   */
  const nestedTableHeight = ref(320)

  /**
   * 将卫星对象规整为稳定 key。
   * - 优先 value，其次 id；
   * - 最终统一为 string，避免 number/string 混用导致比较失效。
   */
  const getSatelliteKey = (satellite: any) => {
    const value = satellite?.value ?? satellite?.id
    return value != null && value !== '' ? String(value) : ''
  }

  /**
   * 生成窗口标签文本。
   * 回退顺序：label -> name -> key -> 默认文案。
   */
  const getSatelliteLabel = (satellite: any) => {
    const key = getSatelliteKey(satellite)
    return satellite?.label || satellite?.name || key || '卫星'
  }

  /**
   * 兜底窗口配置（当 VueDragSplit 主动触发“新增标签”时使用）
   * 当前页面已隐藏“新增”按钮，此方法主要用于满足组件必传项约束。
   */
  const generateWindowConfig = () => ({
    key: `manual_${Date.now()}`,
    label: `新窗口${Date.now()}`,
    value: '',
    count: 1,
  })

  /**
   * 根据容器高度更新内嵌表格高度。
   * 预留标题栏区域，避免表格压住标签行。
   */
  const updateNestedTableHeight = () => {
    if (!tableContainerRef.value) return
    const containerHeight = tableContainerRef.value.clientHeight
    const tabBarHeight = 50
    nestedTableHeight.value = Math.max(200, containerHeight - tabBarHeight)
  }

  /**
   * 分栏结构变化（resize/drag-end）后的统一处理：
   * - 标记刷新；
   * - 触发表格重算；
   * - 下一帧再更新内层表格高度，保证读取到的是最新 DOM 尺寸。
   */
  const onLayoutChange = () => {
    refreshCounter.value++
    recalculateTable()
    nextTick(() => {
      updateNestedTableHeight()
    })
  }

  /**
   * 容器尺寸变化防抖处理，避免 ResizeObserver 高频触发导致抖动。
   */
  const debouncedResize = debounce(() => {
    recalculateTable()
    updateNestedTableHeight()
    refreshCounter.value++
  }, 300)

  useResizeObserver(tableContainerRef, debouncedResize)

  /**
   * 核心同步逻辑：
   * 将 store.selectedSatelliteList 映射为 VueDragSplit 窗口集合。
   *
   * 同步顺序：
   * 1) 先关闭多余窗口；
   * 2) 再新增缺失窗口；
   * 3) 最后更新 activeTab。
   *
   * 先删后增可以避免“同 key 复用”导致的激活错乱。
   */
  const syncWindowsFromSelectedSatellites = async () => {
    // 组件可能尚未挂载完成，等待一次 nextTick 后再判定
    if (!vueDragSplitRef.value) {
      await nextTick()
      if (!vueDragSplitRef.value) return
    }

    const selectedSatellites = (AITStore.selectedSatelliteList || []).filter(
      (s) => getSatelliteKey(s)
    )
    const selectedKeys = new Set(
      selectedSatellites.map((s) => getSatelliteKey(s))
    )

    // 先与当前 windowList 对齐，避免 existingWindowKeys 过期
    existingWindowKeys.value = new Set(
      windowList.value
        .map((windowItem) => windowItem.key || windowItem.value)
        .filter(Boolean)
    )

    // 第一步：关闭已不在选中列表中的窗口
    const keysToClose = [...existingWindowKeys.value].filter(
      (windowKey) => !selectedKeys.has(windowKey)
    )

    if (keysToClose.length > 0) {
      if (typeof vueDragSplitRef.value?.closeWindow === 'function') {
        for (const key of keysToClose) {
          const targetWindow = windowList.value.find(
            (windowItem) =>
              windowItem.key === key ||
              windowItem.value === key ||
              windowItem.label === key
          )
          if (!targetWindow) continue
          vueDragSplitRef.value.closeWindow(targetWindow)
          existingWindowKeys.value.delete(key)
        }
      } else {
        // 降级兜底：直接改 v-model 绑定的数据
        windowList.value = windowList.value.filter(
          (windowItem) =>
            !keysToClose.includes(windowItem.key) &&
            !keysToClose.includes(windowItem.value)
        )
        keysToClose.forEach((key) => existingWindowKeys.value.delete(key))
      }

      // 给 vue-drag-split 留出内部状态同步时间
      await nextTick()
      await new Promise((resolve) => setTimeout(resolve, 50))
    }

    // 第二步：新增尚未创建的卫星窗口
    const satellitesToAdd = selectedSatellites.filter((satellite) => {
      const key = getSatelliteKey(satellite)
      if (existingWindowKeys.value.has(key)) return false
      return !windowList.value.some(
        (windowItem) => windowItem.key === key || windowItem.value === key
      )
    })

    for (const satellite of satellitesToAdd) {
      const key = getSatelliteKey(satellite)
      const windowConfig: SatelliteWindowItem = {
        key,
        label: getSatelliteLabel(satellite),
        value: key,
        count: 1,
      }

      try {
        if (typeof vueDragSplitRef.value?.newWindow === 'function') {
          vueDragSplitRef.value.newWindow(windowConfig)
          existingWindowKeys.value.add(key)
          await nextTick()
        }
      } catch (error) {
        console.error('创建窗口失败:', error, windowConfig)
        await new Promise((resolve) => setTimeout(resolve, 50))
      }
    }

    // 第三步：更新当前激活窗口
    if (selectedSatellites.length > 0) {
      await nextTick()
      activeTabKey.value = getSatelliteKey(selectedSatellites[0]!)
    } else {
      activeTabKey.value = ''
    }
  }

  /**
   * 用户主动点击标签关闭按钮时的处理。
   *
   * 注意区分两类来源：
   * 1) 用户主动关窗：需要反写 store，取消卫星选中；
   * 2) 同步逻辑触发的被动关窗：此时 store 可能已更新，避免重复写入。
   */
  const onCloseWindow = (params: { key?: string; value?: string }) => {
    refreshCounter.value++
    const id = params?.key || params?.value
    if (!id) return

    const targetKey = String(id)
    existingWindowKeys.value.delete(targetKey)

    const stillSelected = (AITStore.selectedSatelliteList || []).some(
      (satellite) => getSatelliteKey(satellite) === targetKey
    )
    if (!stillSelected) return

    const nextSatellitePaths = (
      AITStore.satelliteIds as unknown as (string | string[])[]
    ).filter((pathItem) => {
      const leafId = Array.isArray(pathItem)
        ? pathItem[pathItem.length - 1]
        : pathItem
      return String(leafId) !== targetKey
    })
    AITStore.setSatelliteIds(nextSatellitePaths as any)

    const nextSelectedSatelliteList = nextSatellitePaths
      .map((pathItem: any) =>
        Array.isArray(pathItem) ? pathItem[pathItem.length - 1] : pathItem
      )
      .map((satelliteId: string) => AITStore.satelliteIdMap[satelliteId])
      .filter(Boolean)
    AITStore.setSelectedSatelliteList(nextSelectedSatelliteList)
  }

  // 监听选星变化：驱动窗口同步
  watch(
    () => AITStore.selectedSatelliteList,
    () => {
      void syncWindowsFromSelectedSatellites()
    },
    { deep: true, flush: 'post' }
  )

  // 监听窗口列表变化：持续更新 key 快照
  watch(
    () => windowList.value,
    (newWindowList) => {
      existingWindowKeys.value = new Set(
        newWindowList
          .map((windowItem) => windowItem.key || windowItem.value)
          .filter(Boolean)
      )
    },
    { deep: true }
  )

  // 首次挂载后做一次初始同步，兼容“进入页面时已有已选卫星”的场景
  onMounted(() => {
    setTimeout(() => {
      void syncWindowsFromSelectedSatellites()
      updateNestedTableHeight()
      recalculateTable()
    }, 100)
  })

  onBeforeUnmount(() => {
    debouncedResize.cancel()
  })

  return {
    vueDragSplitRef,
    activeTabKey,
    windowList,
    refreshCounter,
    nestedTableHeight,
    generateWindowConfig,
    onLayoutChange,
    onCloseWindow,
  }
}
