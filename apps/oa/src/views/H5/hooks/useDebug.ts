import { createVNode, ref, render } from 'vue'
import type { VNode } from 'vue'

interface DebugModalProps {
  content: string
  onClose: () => void
  onCopy: () => void
  copied: boolean
}

// 创建调试弹窗的 render 函数
const createDebugModal = (props: DebugModalProps): VNode => {
  return createVNode(
    'div',
    {
      class: 'debug-modal',
      onClick: (e: MouseEvent) => {
        // 点击遮罩层关闭
        if ((e.target as HTMLElement).classList.contains('debug-modal')) {
          props.onClose()
        }
      },
    },
    [
      createVNode('div', { class: 'debug-content' }, [
        // Header
        createVNode('div', { class: 'debug-header' }, [
          createVNode('span', { class: 'debug-title' }, '调试信息'),
          createVNode(
            'button',
            {
              class: 'debug-close',
              onClick: props.onClose,
            },
            '✕'
          ),
        ]),
        // Body
        createVNode('div', { class: 'debug-body' }, [
          createVNode('pre', { class: 'debug-text' }, props.content),
        ]),
        // Footer
        createVNode('div', { class: 'debug-footer' }, [
          createVNode(
            'button',
            {
              class: 'debug-btn debug-btn-primary',
              onClick: props.onCopy,
            },
            props.copied ? '已复制!' : '复制'
          ),
          createVNode(
            'button',
            {
              class: 'debug-btn debug-btn-default',
              onClick: props.onClose,
            },
            '关闭'
          ),
        ]),
      ]),
    ]
  )
}

export const useDebug = () => {
  let container: HTMLDivElement | null = null
  const copied = ref(false)
  let currentContent = ''

  // 复制到剪贴板
  const copyToClipboard = async (text: string) => {
    try {
      // 尝试使用现代API
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text)
        copied.value = true
        updateModal()
        setTimeout(() => {
          copied.value = false
          updateModal()
        }, 2000)
      } else {
        // 降级方案：使用传统方法
        const textarea = document.createElement('textarea')
        textarea.value = text
        textarea.style.position = 'fixed'
        textarea.style.opacity = '0'
        document.body.appendChild(textarea)
        textarea.select()
        document.execCommand('copy')
        document.body.removeChild(textarea)
        copied.value = true
        updateModal()
        setTimeout(() => {
          copied.value = false
          updateModal()
        }, 2000)
      }
    } catch (err) {
      alert('复制失败: ' + err)
    }
  }

  // 更新弹窗内容
  const updateModal = () => {
    if (!container) return

    const vnode = createDebugModal({
      content: currentContent,
      onClose: hideDebug,
      onCopy: () => copyToClipboard(currentContent),
      copied: copied.value,
    })

    render(vnode, container)
  }

  // 显示调试信息
  const showDebug = (data: any) => {
    currentContent = JSON.stringify(data, null, 2)
    copied.value = false

    if (!container) {
      container = document.createElement('div')
      document.body.appendChild(container)
    }

    updateModal()
  }

  // 隐藏调试信息
  const hideDebug = () => {
    if (container) {
      render(null, container)
      document.body.removeChild(container)
      container = null
    }
    currentContent = ''
    copied.value = false
  }

  return {
    showDebug,
    hideDebug,
  }
}
