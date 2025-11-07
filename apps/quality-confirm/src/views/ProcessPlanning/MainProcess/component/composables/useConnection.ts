import { computed, ref } from 'vue'

import type { Connection, Node } from '../types'

export function useConnection(
  nodes: { value: Node[] },
  connections: { value: Connection[] }
) {
  // 是否正在连接节点
  const isConnecting = ref(false)

  // 连接起始节点
  const connectingFrom = ref<Node | null>(null)

  // 临时连接线的鼠标位置
  const connectingMousePos = ref({ x: 0, y: 0 })

  // 选中的连接线（用于删除）
  const selectedConnection = ref<Connection | null>(null)

  /**
   * 开始创建连接线
   */
  const handleConnectionStart = (
    event: MouseEvent,
    node: Node,
    canvasRect: DOMRect
  ) => {
    event.stopPropagation()
    isConnecting.value = true
    connectingFrom.value = node

    connectingMousePos.value = {
      x: event.clientX - canvasRect.left,
      y: event.clientY - canvasRect.top,
    }
  }

  /**
   * 完成连接线创建
   */
  const handleConnectionEnd = (event: MouseEvent, targetNode: Node) => {
    event.stopPropagation()

    if (!isConnecting.value || !connectingFrom.value) return

    // 检查是否已存在相同的连接
    const existingConnection = connections.value.find(
      (conn) =>
        conn.from === connectingFrom.value!.onlyId && conn.to === targetNode.onlyId
    )

    if (!existingConnection && connectingFrom.value.onlyId !== targetNode.onlyId) {
      connections.value.push({
        from: connectingFrom.value.onlyId,
        to: targetNode.onlyId,
        active: true,
      })
    }

    isConnecting.value = false
    connectingFrom.value = null
  }

  /**
   * 更新连接线鼠标位置
   */
  const updateConnectionMousePos = (event: MouseEvent, canvasRect: DOMRect) => {
    if (isConnecting.value) {
      connectingMousePos.value = {
        x: event.clientX - canvasRect.left,
        y: event.clientY - canvasRect.top,
      }
    }
  }

  /**
   * 取消连接
   */
  const cancelConnection = () => {
    isConnecting.value = false
    connectingFrom.value = null
    selectedConnection.value = null
  }

  /**
   * 获取节点的连接点位置
   */
  const getNodeConnectionPoint = (
    nodeId: string,
    isStart: boolean
  ): { x: number; y: number } | null => {
    const node = nodes.value.find((n) => n.onlyId === nodeId)
    if (!node) return null

    // 节点中心点
    const centerY = node.y + 40

    if (isStart) {
      // 起始节点：从右侧中心出发
      return {
        x: node.x + 120, // 节点右侧边缘
        y: centerY,
      }
    } else {
      // 目标节点：到左侧中心
      return {
        x: node.x, // 节点左侧边缘
        y: centerY,
      }
    }
  }

  /**
   * 计算连接线的直角折线路径
   */
  const getConnectionPath = (connection: Connection): string => {
    const fromPos = getNodeConnectionPoint(connection.from, true)
    const toPos = getNodeConnectionPoint(connection.to, false)

    if (!fromPos || !toPos) return ''

    const fromNode = nodes.value.find((n) => n.onlyId === connection.from)
    const toNode = nodes.value.find((n) => n.onlyId === connection.to)

    if (!fromNode || !toNode) return ''

    // 计算两个节点的相对位置
    const isHorizontal = Math.abs(fromNode.y - toNode.y) < 20 // 在同一行（容差20px）
    const isAbove = toNode.y < fromNode.y // 目标在上方
    const isBelow = toNode.y > fromNode.y // 目标在下方

    if (isHorizontal) {
      // 情况1：同一行，直接横向连接
      return `M ${fromPos.x} ${fromPos.y} L ${toPos.x} ${toPos.y}`
    } else if (isBelow && toPos.x < fromPos.x) {
      // 特殊情况：目标在下方且在左侧（换行回到行首）
      // 路径：向右延伸 → 向下 → 向左避开节点 → 再向下 → 向右连接目标
      const gap = 20
      const verticalGap = 65 // 垂直方向的第一个转折距离（节点高度的一半 + 间距）
      const leftPosition = toPos.x - gap // 目标左侧的水平位置

      // M: 起点
      // L1: 向右延伸一小段
      // L2: 向下到中间位置
      // L3: 向左到目标左侧
      // L4: 向下到目标高度
      // L5: 向右连接到目标
      return (
        `M ${fromPos.x} ${fromPos.y} ` +
        `L ${fromPos.x + gap} ${fromPos.y} ` +
        `L ${fromPos.x + gap} ${fromPos.y + verticalGap} ` +
        `L ${leftPosition} ${fromPos.y + verticalGap} ` +
        `L ${leftPosition} ${toPos.y} ` +
        `L ${toPos.x} ${toPos.y}`
      )
    } else {
      // 情况2：不同行，使用直角折线
      // 计算中间点位置
      const gap = 20 // 节点间的间距
      const midX = fromPos.x + gap // 先向右延伸一小段

      if (toPos.x > fromPos.x) {
        // 目标在右侧：向右 → 向下/向上 → 向右
        const midX2 = toPos.x - gap // 到达前向右延伸一小段
        return `M ${fromPos.x} ${fromPos.y} L ${midX} ${fromPos.y} L ${midX} ${toPos.y} L ${toPos.x} ${toPos.y}`
      } else {
        // 目标在左侧（回退）：向右 → 向下/向上 → 向左
        const turnX = fromPos.x + gap
        return `M ${fromPos.x} ${fromPos.y} L ${turnX} ${fromPos.y} L ${turnX} ${toPos.y} L ${toPos.x} ${toPos.y}`
      }
    }
  }

  /**
   * 获取临时连接线路径
   */
  const getTempConnectionPath = computed(() => {
    if (!connectingFrom.value) return ''

    const fromPos = getNodeConnectionPoint(connectingFrom.value.onlyId, true)
    if (!fromPos) return ''

    const toPos = connectingMousePos.value
    const gap = 20
    const midX = fromPos.x + gap

    // 使用直角折线
    return `M ${fromPos.x} ${fromPos.y} L ${midX} ${fromPos.y} L ${midX} ${toPos.y} L ${toPos.x} ${toPos.y}`
  })

  /**
   * 点击连接线选中
   */
  const handleConnectionClick = (event: MouseEvent, connection: Connection) => {
    event.stopPropagation()
    selectedConnection.value = connection
  }

  /**
   * 删除连接线
   */
  const deleteConnection = (fromId: string, toId: string) => {
    const index = connections.value.findIndex(
      (conn) => conn.from === fromId && conn.to === toId
    )
    if (index !== -1) {
      connections.value.splice(index, 1)
    }
    selectedConnection.value = null
  }

  /**
   * 删除选中的连接线
   */
  const deleteSelectedConnection = () => {
    if (selectedConnection.value) {
      deleteConnection(
        selectedConnection.value.from,
        selectedConnection.value.to
      )
    }
  }

  /**
   * 计算连接线中点位置（用于放置删除按钮）
   */
  const getConnectionMidpoint = (
    connection: Connection
  ): { x: number; y: number } | null => {
    const fromPos = getNodeConnectionPoint(connection.from, true)
    const toPos = getNodeConnectionPoint(connection.to, false)

    if (!fromPos || !toPos) return null

    const fromNode = nodes.value.find((n) => n.onlyId === connection.from)
    const toNode = nodes.value.find((n) => n.onlyId === connection.to)

    if (!fromNode || !toNode) return null

    const isHorizontal = Math.abs(fromNode.y - toNode.y) < 20
    const isBelow = toNode.y > fromNode.y

    if (isHorizontal) {
      // 同一行：取中点
      return {
        x: (fromPos.x + toPos.x) / 2,
        y: fromPos.y,
      }
    } else if (isBelow && toPos.x < fromPos.x) {
      // 特殊情况：换行回到行首，删除按钮放在水平线段的中点
      const gap = 20
      const verticalGap = 65
      const leftPosition = toPos.x - gap
      return {
        x: (fromPos.x + gap + leftPosition) / 2,
        y: fromPos.y + verticalGap,
      }
    } else {
      // 不同行：取垂直线段的中点
      const gap = 20
      const midX = fromPos.x + gap
      return {
        x: midX,
        y: (fromPos.y + toPos.y) / 2,
      }
    }
  }

  return {
    isConnecting,
    connectingFrom,
    connectingMousePos,
    selectedConnection,
    handleConnectionStart,
    handleConnectionEnd,
    updateConnectionMousePos,
    cancelConnection,
    getConnectionPath,
    getTempConnectionPath,
    handleConnectionClick,
    deleteConnection,
    deleteSelectedConnection,
    getConnectionMidpoint,
  }
}
