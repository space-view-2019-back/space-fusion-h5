import Vditor from 'vditor'
import 'vditor/dist/index.css'
import { ref, watch, type Ref } from 'vue'

interface VditorMarkdownOptions {
  mode?: 'dark' | 'light'
  anchor?: number
  speech?: { enable: boolean }
  hljs?: { style: string }
}

const defaultOptions: VditorMarkdownOptions = {
  mode: 'dark',
  anchor: 0,
  speech: { enable: false },
  hljs: { style: 'github' },
}

/**
 * 批量渲染 Markdown 内容为 HTML
 * @param source - 包含 content 字段的数据源
 * @param options - Vditor 渲染选项
 */
export const useMarkdownRenderer = <T extends { content?: string }>(
  source: Ref<T[]>,
  options?: VditorMarkdownOptions
) => {
  const renderedHtmlMap = ref<Record<number, string>>({})
  const mergedOptions = { ...defaultOptions, ...options }

  const renderAll = async () => {
    const tasks = source.value.map(async (item, index) => {
      if (item.content) {
        const html = await Vditor.md2html(item.content, mergedOptions)
        renderedHtmlMap.value[index] = html
      } else {
        renderedHtmlMap.value[index] = ''
      }
    })
    await Promise.all(tasks)
  }

  watch(source, () => renderAll(), { immediate: true, deep: true })

  return { renderedHtmlMap }
}
