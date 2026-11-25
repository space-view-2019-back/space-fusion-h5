import { onBeforeUnmount, ref } from 'vue'

/**
 * 读取根元素上的 CSS 变量，根元素 class 变化（系统主题切换）后自动重新解析。
 *
 * Canvas 图表（ECharts）拿不到 CSS 变量，option 里必须写真实色值，
 * 故图表配置侧统一从这里取当前主题下的色值，主题切换后图表随之重绘。
 */
export function useThemeTokens(names: readonly string[]) {
  const tokens = ref<Record<string, string>>({})

  const resolve = () => {
    const style = getComputedStyle(document.documentElement)
    const next: Record<string, string> = {}
    for (const name of names) {
      next[name] = style.getPropertyValue(name).trim()
    }
    tokens.value = next
  }

  resolve()

  const observer = new MutationObserver(resolve)
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class'],
  })

  onBeforeUnmount(() => observer.disconnect())

  return tokens
}
