import { computed, inject, onActivated, onDeactivated, ref, unref } from 'vue'

import { useRoute } from 'vue-router'

import { PANE_PATH_KEY } from '@/constants/pane'
import { useTabsStore } from '@/store/modules/tabs'

/**
 * keep-alive / 分屏场景下标记页面是否处于激活态，用于控制 WebSocket 等资源的挂载/卸载
 */
export const usePaneActive = () => {
  const tabsStore = useTabsStore()
  const route = useRoute()
  const panePath = inject(PANE_PATH_KEY, () => route.path, true)
  const path = computed(() => String(unref(panePath)))

  const keepAliveActive = ref(true)

  onActivated(() => {
    keepAliveActive.value = true
  })

  onDeactivated(() => {
    keepAliveActive.value = false
  })

  const isPageActive = computed(() => {
    if (tabsStore.isSplitMode) {
      return tabsStore.pinnedPaths.includes(path.value)
    }

    return route.path === path.value && keepAliveActive.value
  })

  return {
    isPageActive,
  }
}

/** @deprecated 使用 usePaneActive */
export const usePageActive = usePaneActive
