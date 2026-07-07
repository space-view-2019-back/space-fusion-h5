import { useAppStore } from '@common/store'

import { computed, inject, unref } from 'vue'

import {
  PANE_CONTAINER_SIZE_KEY,
  type PaneContainerSize,
} from '@/constants/pane'

export const usePaneContainerSize = () => {
  const app = useAppStore()
  const paneSize = inject<PaneContainerSize | null>(
    PANE_CONTAINER_SIZE_KEY,
    null
  )

  const containerSize = computed(() => {
    console.log(paneSize, 'paneSize')
    if (paneSize) {
      const width = unref(paneSize.width)
      const height = unref(paneSize.height)

      if (width > 0 && height > 0) {
        return { width, height }
      }
    }

    return {
      width: app.containerSize.width,
      height: app.containerSize.height,
    }
  })

  return {
    containerSize,
  }
}
