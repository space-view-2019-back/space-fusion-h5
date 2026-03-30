import { onMounted, ref, watch } from 'vue'

import Bus from '@/utils/eventbus'

import { animateSplitter } from './animatedSplitter'

export const useSplitter = () => {
  const splitterRef = ref(null)
  const tableSize = ref(74.7)
  const chartGroupSize = ref(25)
  // 左侧面板宽度
  const leftPanelSize = ref(100)
  // 处理手动拖动调整大小的事件
  const onResizeEnd = (e: any) => {
    leftPanelSize.value = e.sizes[0]
  }

  const chartLength = ref(-1)

  // 当曲线分组为0时关闭
  const curveGroupLength = (length: number) => {
    chartLength.value = length
  }

  watch([() => chartLength.value], () => {
    adjustSize()
  })

  let isInit = true
  const adjustSize = () => {
    if (chartLength.value <= 0) {
      leftPanelSize.value = 100
      tableSize.value = leftPanelSize.value
      chartGroupSize.value = 101 - leftPanelSize.value

      animateSplitter(
        splitterRef,
        tableSize.value,
        chartGroupSize.value,
        isInit ? 0 : undefined
      )
      isInit = false
    } else {
      if (leftPanelSize.value == 100) {
        leftPanelSize.value = 74.7
        tableSize.value = leftPanelSize.value
        chartGroupSize.value = 100 - leftPanelSize.value
        animateSplitter(splitterRef, tableSize.value, chartGroupSize.value)
        return
      }
      tableSize.value = leftPanelSize.value
      chartGroupSize.value = 100 - leftPanelSize.value
    }
  }

  onMounted(() => {
    adjustSize()
    Bus.$on('saveCurveGroup', () => {
      if (leftPanelSize.value > 80) {
        tableSize.value = leftPanelSize.value
        chartGroupSize.value = 25
        animateSplitter(splitterRef, tableSize.value, chartGroupSize.value)
      }
    })
  })

  return {
    splitterRef,
    tableSize,
    chartGroupSize,
    leftPanelSize,
    onResizeEnd,
    chartLength,
    curveGroupLength,
  }
}
