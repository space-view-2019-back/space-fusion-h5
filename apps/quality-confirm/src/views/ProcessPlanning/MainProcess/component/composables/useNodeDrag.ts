import { ref } from 'vue'

import type { Node } from '../types'

export function useNodeDrag() {
  // 正在拖拽的节点ID
  const draggingNodeId = ref<string | null>(null)

  // 拖拽偏移量
  const dragOffset = ref({ x: 0, y: 0 })

  // 初始拖拽位置
  const dragStartPos = ref({ x: 0, y: 0 })

  /**
   * 处理节点鼠标按下（开始拖拽）
   */
  const handleNodeMouseDown = (
    event: MouseEvent,
    node: Node,
    canvasRect: DOMRect
  ) => {
    draggingNodeId.value = node.onlyId

    // 计算鼠标相对于画布的位置
    const mouseX = event.clientX - canvasRect.left
    const mouseY = event.clientY - canvasRect.top

    // 保存初始位置
    dragStartPos.value = { x: node.x, y: node.y }

    // 计算鼠标相对于节点的偏移量
    dragOffset.value = {
      x: mouseX - node.x,
      y: mouseY - node.y,
    }
  }

  /**
   * 处理画布鼠标移动（拖拽节点）
   * 使用直接修改节点坐标，避免使用transform导致的定位问题
   */
  const handleCanvasMouseMove = (
    event: MouseEvent,
    nodes: Node[],
    canvasRect: DOMRect
  ) => {
    if (!draggingNodeId.value) return

    const node = nodes.find((n) => n.onlyId === draggingNodeId.value)
    if (!node) return

    // 直接计算新位置并更新（避免使用transform，直接操作position）
    const newX = event.clientX - canvasRect.left - dragOffset.value.x
    const newY = event.clientY - canvasRect.top - dragOffset.value.y

    // 限制在画布范围内
    node.x = Math.max(0, Math.min(newX, canvasRect.width - 120))
    node.y = Math.max(0, Math.min(newY, canvasRect.height - 80))
  }

  /**
   * 处理画布鼠标松开（结束拖拽）
   */
  const handleCanvasMouseUp = () => {
    draggingNodeId.value = null
  }

  return {
    draggingNodeId,
    dragOffset,
    handleNodeMouseDown,
    handleCanvasMouseMove,
    handleCanvasMouseUp,
  }
}
