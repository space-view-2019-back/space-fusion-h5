import { computed, nextTick, watch } from 'vue'

import { useRealTimeTelemetryStore } from '@/store/modules/realTimeTelemetry'

/**
 * 通过文本赛选元素 类名要精准
 */
export const getElementByText = (
  selector: string,
  text: string
): HTMLElement | null => {
  const elements = document.querySelectorAll(selector)
  for (let i = 0; i < elements.length; i++) {
    if (elements[i].textContent === text) {
      return elements[i] as HTMLElement
    }
  }
  return null
}

export const useTabs = () => {
  const RTTStore = useRealTimeTelemetryStore()
  // 已选参数
  const paramGroup = computed(() => {
    return RTTStore.packNodeItems
  })
  watch(
    [() => paramGroup.value, () => RTTStore.currentTab],

    () => {
      // 默认第一个
      if (paramGroup.value.length) {
        if (!RTTStore.currentTab || !RTTStore.packNodes[RTTStore.currentTab]) {
          if (!RTTStore.currentTab) {
            RTTStore.setCurrentTab(paramGroup.value[0].v)
            RTTStore.setPackType(paramGroup.value[0].type)
          }
          nextTick(() => {
            if (
              document.querySelector('.p-tablist-tab-list')?.parentElement
                ?.scrollLeft
            ) {
              // @ts-ignore
              document.querySelector(
                '.p-tablist-tab-list'
              ).parentElement.scrollLeft = 0
            }
          })
        } else {
          // 修复组件-tags删除后前标签后滑块不滚动的异常
          try {
            setTimeout(() => {
              let activeDom: any = getElementByText(
                '.telemetry-parameter .p-tablist-tab-list button span',
                RTTStore.packNodes[RTTStore.currentTab].label
              )?.parentNode?.parentNode

              /**
               * 兼容IE
               */
              if (
                activeDom?.parentNode &&
                activeDom?.parentNode?.nodeName == 'FONT'
              ) {
                activeDom = activeDom?.parentNode
              }

              const offsetLeft = activeDom?.parentNode?.offsetLeft || 0
              const activeSpan: any = document.querySelector(
                '.telemetry-parameter  .p-tablist-tab-list .p-tablist-active-bar'
              )
              if (activeSpan) {
                activeSpan.style.left = offsetLeft + 'px'
                // @ts-ignore
                const parentElement = document.querySelector(
                  '.p-tablist-tab-list'
                )?.parentElement

                if (parentElement) {
                  parentElement.scrollLeft = offsetLeft ? offsetLeft - 500 : 0
                }
              }
            }, 1)
          } catch (error) {
            console.log(error)
          }
        }
      }
    },
    { deep: true }
  )
}
