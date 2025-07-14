import { onUnmounted } from 'vue'

interface SplitterRefs {
  value: {
    $el: HTMLElement
  } | null
}

let currentAnimation: number | null = null
function extractPercentageFromCalc(value: string) {
  if (!value.includes('calc')) {
    return value
  }
  // 使用正则表达式提取 calc 中的百分比
  const match = value.match(/calc\((\d+(\.\d+)?)%\s*[-+*/]?\s*\d+px\)/)

  // 如果匹配成功，返回百分比值，否则返回 null
  return String(match ? parseFloat(match[1]) : null)
}
// 动画函数：传入目标尺寸即可
const animateSplitter = (
  splitterRef: SplitterRefs,
  leftPanelTarget: number,
  rightPanelTarget: number,
  duration = 300
): void => {
  // 如果有正在进行的动画,先取消它
  if (currentAnimation !== null) {
    cancelAnimationFrame(currentAnimation)
  }

  if (!splitterRef.value) return

  // const splitter: HTMLElement = splitterRef.value.$el
  const panels: NodeListOf<HTMLElement> =
    document.querySelectorAll('.p-splitterpanel')
  if (!panels[0] || !panels[1]) return

  // 获取当前尺寸
  const leftCurrentSize: number =
    parseFloat(extractPercentageFromCalc(panels[0].style.flexBasis)) || 0
  const rightCurrentSize: number =
    parseFloat(extractPercentageFromCalc(panels[1].style.flexBasis)) || 0

  const startTime: number = performance.now()
  const leftTotalChange: number = leftPanelTarget - leftCurrentSize
  const rightTotalChange: number = rightPanelTarget - rightCurrentSize

  // 动画函数，使用 requestAnimationFrame 来创建动画效果
  const animate = (currentTime: number): void => {
    // 计算已过时间，elapsed 是当前时间与动画开始时间的差值
    const elapsed: number = currentTime - startTime

    // 计算动画进度，进度是已过时间除以动画持续时间，最大值为 1
    const progress: number = Math.min(elapsed / duration, 1)

    // 根据进度计算当前的面板尺寸
    // leftCurrentSize 和 rightCurrentSize 分别是起始尺寸
    // leftTotalChange 和 rightTotalChange 是尺寸变化的总量
    // 通过 progress 来控制尺寸的逐步变化，实现平滑过渡
    const leftCurrentValue: number =
      leftCurrentSize + leftTotalChange * progress
    const rightCurrentValue: number =
      rightCurrentSize + rightTotalChange * progress

    // 更新面板的尺寸，面板的尺寸由 flexBasis 控制
    panels[0].style.flexBasis = `${leftCurrentValue}%` // 更新左边面板的尺寸
    panels[1].style.flexBasis = `${rightCurrentValue}%` // 更新右边面板的尺寸

    // 判断动画是否完成，如果 progress 小于 1，表示动画还未完成，继续请求下一帧
    if (progress < 1) {
      // 如果进度小于 1，继续执行动画，requestAnimationFrame 会自动传入当前时间
      // 递归调用 animate 函数，传入下一帧的时间
      currentAnimation = requestAnimationFrame(animate)
    } else {
      // 如果进度达到 1，表示动画完成，停止动画
      currentAnimation = null
    }
  }

  currentAnimation = requestAnimationFrame(animate)
}

// 组件卸载时清理动画
onUnmounted(() => {
  if (currentAnimation !== null) {
    cancelAnimationFrame(currentAnimation)
  }
})

export { animateSplitter }
