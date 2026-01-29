import * as echarts from 'echarts'

import { nextTick, ref, watch } from 'vue'
import { Ref } from 'vue'

export const useChartPanelControl = (
  initChart: () => void,
  chart: Ref<echarts.ECharts | undefined>,
  defaultShowChartPanel: boolean = false,
  _className?: string
) => {
  const className = _className || 'chart-container'
  const showChartPanel = ref(defaultShowChartPanel)

  // 数据高度
  const dataHeight = ref(0)
  let MAX_RETRIES = 0
  const setDataHeight = () => {
    if (!showChartPanel.value) {
      return
    }
    if (MAX_RETRIES > 30) {
      return
    }
    // 获取图表容器的高度
    const chartContainer = document.querySelector(`.${className}`)
    const height = chartContainer?.clientHeight || 0

    if (!height) {
      return setTimeout(() => {
        MAX_RETRIES += 1
        setDataHeight()
      }, 100)
    }
    MAX_RETRIES = 0
    dataHeight.value = height
  }

  // 手动切换图表面板
  const toggleChartPanel = () => {
    showChartPanel.value = !showChartPanel.value
  }

  // 监听图表面板显示状态
  watch(
    () => showChartPanel.value,
    (val) => {
      if (val) {
        // 等待DOM更新后重新计算图表尺寸
        nextTick(() => {
          setTimeout(() => {
            MAX_RETRIES = 0
            setDataHeight()
            initChart()
            chart.value?.resize()
          }, 350) // 等待动画完成
        })
      }
    }
  )

  return {
    showChartPanel,
    toggleChartPanel,
    dataHeight,
  }
}
