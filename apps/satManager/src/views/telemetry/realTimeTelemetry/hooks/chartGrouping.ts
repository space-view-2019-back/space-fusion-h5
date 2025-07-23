import Sortable from 'sortablejs'

import {
  computed,
  onBeforeMount,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
  nextTick,
} from 'vue'

import { useAppStore } from '@/store/modules/app'
import { useRealTimeTelemetryStore } from '@/store/modules/realTimeTelemetry'
import Bus from '@/utils/eventbus'
import { getUUID } from '@/utils/globalFunction'

import { getElementByText } from '../../hooks/index'

export const useChartGrouping = () => {
  const RTTStore = useRealTimeTelemetryStore()
  const app = useAppStore()

  // 选中的Tab页
  const currentTab = ref('')
  const updateValue = (tab: any) => {
    if (!tab) {
      return
    }
    currentTab.value = tab
  }

  watch([() => app.satellite?.id], () => {
    if (app.satellite?.id) {
      const data = RTTStore.userChartParam[app.satellite?.id || '']
      if (data && data.length) {
        currentTab.value = data[0].v
      }
    }
  })

  // 删除Tab页
  const removeCurve = (tabItem: any) => {
    RTTStore.removeUserChartParam(tabItem.v)
    if (!curveGroupTab.value[0]) {
      return
    }
    // 移除后，选中第一个
    if (tabItem.v == currentTab.value) {
      currentTab.value = curveGroupTab.value[0].v
    }
    restActiveTab()
  }

  const restActiveTab = () => {
    // 修复组件-tags删除后前标签后滑块不滚动的异常
    setTimeout(() => {
      const activeDom: any = getElementByText(
        '.chart-grouping .p-tablist-tab-list button span',
        currentTab.value
      )
      const activeSpan: any = document.querySelector(
        '.chart-grouping .p-tablist-tab-list .p-tablist-active-bar'
      )
      if (activeSpan) {
        activeSpan.style.left = activeDom?.parentNode?.offsetLeft + 'px'
      }
    }, 1)
  }
  onBeforeMount(() => {
    Bus.$on('restActiveTab', () => {
      // 移除后，选中第一个
      currentTab.value = curveGroupTab.value[0].v
      restActiveTab()
    })
  })
  onBeforeUnmount(() => {
    Bus.$off('restActiveTab')
  })

  // 曲线分组
  const curveGroupTab = computed(() => {
    const data = RTTStore.userChartParam[app.satellite?.id || '']
    if (!data) {
      return []
    }
    return RTTStore.userChartParam[app.satellite?.id || '']
  })
  // 默认就给第一个
  onMounted(() => {
    if (curveGroupTab.value.length) {
      currentTab.value = curveGroupTab.value[0].v
    }
    Bus.$on('saveCurveGroup', (data: any) => {
      if (data && data.v) {
        nextTick(() => {
          currentTab.value = data.v
        })
      }
    })
  })
  onBeforeUnmount(() => {
    Bus.$off('saveCurveGroup')
  })

  const curveGroup = computed(() => {
    return (
      curveGroupTab.value
        ?.find((i: any) => i.v == currentTab.value)
        ?.c.map((i: any) => ({
          ...i,
          v: i.v || i.paramId,
          id: (i.v || i.paramId || '') + getUUID(),
          paraName: i.paraName || i.l,
        })) || []
    )
  })

  return {
    removeCurve,
    currentTab,
    updateValue,
    curveGroupTab,
    curveGroup,
  }
}

/**
 * 拖拽
 */
export const useSortable = () => {
  const setSortable = () => {
    if (!document.getElementById('chart-list')) {
      return setTimeout(() => {
        setSortable()
      }, 100)
    }
    const sortable = new Sortable(
      document.getElementById('chart-list') as HTMLElement,
      {
        animation: 150,
        handle: '.drag',
      }
    )
  }

  return {
    setSortable,
  }
}
