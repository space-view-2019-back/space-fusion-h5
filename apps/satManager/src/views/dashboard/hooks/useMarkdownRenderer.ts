import { marked } from 'marked'
import { ref, watch, type Ref } from 'vue'

// 保留 vditor 基础排版：输出维持 .vditor-reset 包裹结构，
// 消费方（MessageBox 等）的 :deep(.vditor-reset) 样式与本基础排版共同依赖
import 'vditor/dist/index.css'

/**
 * Markdown → HTML 轻量渲染（批量）
 *
 * 旧实现用 Vditor.md2html，Lute 引擎单条同步解析约 300ms：
 * 大屏关键信息一次数十条全量渲染连续占用主线程十余秒，
 * 初始化时直接把 1s 遮罩摘除定时器饿死（大屏 15s loading 的根因）；
 * 且 Left.vue 3s 轮询整数组替换 + deep watch 每次都触发全量重渲染。
 *
 * 现方案：marked 同步解析（毫秒级）+ 模块级内容缓存（命中即零解析，
 * 轮询重复数据零消耗）；输出包一层 .vditor-reset，样式与原实现逐像素一致。
 */

/** 单行换行转 <br>（对齐 Vditor/钉钉消息体换行语义，需 gfm 开启） */
marked.use({ gfm: true, breaks: true })

/** 内容 → HTML 缓存（模块级共享：跨组件、跨卸载存活；键为内容本体，消息体重复率高） */
const htmlCache = new Map<string, string>()
/** 缓存上限，满则淘汰最早插入项（FIFO），防大屏常驻无限增长 */
const MAX_CACHE = 500

const renderMarkdown = (content: string): string => {
  const hit = htmlCache.get(content)
  if (hit !== undefined) return hit
  const html = `<div class="vditor-reset">${marked.parse(content) as string}</div>`
  if (htmlCache.size >= MAX_CACHE) {
    const firstKey = htmlCache.keys().next().value
    if (firstKey !== undefined) htmlCache.delete(firstKey)
  }
  htmlCache.set(content, html)
  return html
}

/**
 * 批量渲染 Markdown 内容为 HTML
 * @param source - 包含 content 字段的数据源
 */
export const useMarkdownRenderer = <T extends { content?: string }>(
  source: Ref<T[]>
) => {
  const renderedHtmlMap = ref<Record<number, string>>({})

  const renderAll = () => {
    const next: Record<number, string> = {}
    source.value.forEach((item, index) => {
      next[index] = item.content ? renderMarkdown(item.content) : ''
    })
    renderedHtmlMap.value = next
  }

  watch(source, renderAll, { immediate: true, deep: true })

  return { renderedHtmlMap }
}
