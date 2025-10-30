import type { Connection, Node } from '../types'

export function useAutoLayout() {
  // 2. 布局参数
  const horizontalGap = 160 // 节点水平间距
  const verticalGap = 140 // 节点垂直间距
  const startX = 180 // 起始X坐标（减少左侧空白）
  const startY = 40 // 起始Y坐标
  const nodeWidth = 120 // 节点宽度（用于计算中心点）
  const nodeHeight = 80 // 节点高度
  const padding = 100 // 底部和右侧额外的内边距

  /**
   * 自动整理节点布局 - 使用网格布局
   * 按连接关系进行拓扑排序，确保节点按照流程顺序排列
   * @returns 返回布局所需的总宽度和高度
   */
  const autoArrangeLayout = (
    nodes: Node[],
    connections: Connection[],
    nodesPerRow: number
  ): { width: number; height: number } => {
    if (nodes.length === 0) return { width: 0, height: 0 }

    // 1. 基于连接关系进行拓扑排序
    const nodeMap = new Map<string, Node>()
    nodes.forEach((node) => nodeMap.set(node.onlyId, node))

    // 构建邻接表和入度表
    const adjacencyList = new Map<string, string[]>()
    const inDegree = new Map<string, number>()

    nodes.forEach((node) => {
      adjacencyList.set(node.onlyId, [])
      inDegree.set(node.onlyId, 0)
    })

    connections.forEach((conn) => {
      const from = conn.from
      const to = conn.to
      if (adjacencyList.has(from) && inDegree.has(to)) {
        adjacencyList.get(from)!.push(to)
        inDegree.set(to, inDegree.get(to)! + 1)
      }
    })

    // 拓扑排序 (BFS)
    const queue: string[] = []
    const sortedNodes: Node[] = []

    // 找到所有入度为0的节点
    inDegree.forEach((degree, nodeId) => {
      if (degree === 0) {
        queue.push(nodeId)
      }
    })

    // BFS遍历
    while (queue.length > 0) {
      const nodeId = queue.shift()!
      const node = nodeMap.get(nodeId)
      if (node) {
        sortedNodes.push(node)
      }

      const neighbors = adjacencyList.get(nodeId) || []
      neighbors.forEach((neighborId) => {
        const newDegree = inDegree.get(neighborId)! - 1
        inDegree.set(neighborId, newDegree)
        if (newDegree === 0) {
          queue.push(neighborId)
        }
      })
    }

    // 如果有节点没有被访问到（存在环），按ID顺序添加剩余节点
    if (sortedNodes.length < nodes.length) {
      const visitedIds = new Set(sortedNodes.map((n) => n.onlyId))
      nodes.forEach((node) => {
        if (!visitedIds.has(node.onlyId)) {
          sortedNodes.push(node)
        }
      })
    }

    // 3. 特殊处理：start节点单独一行，居中显示
    let currentIndex = 0
    const startNode = sortedNodes.find((n) => n.type === 'start')

    if (startNode) {
      // 计算开始节点的居中位置
      const rowWidth = (nodesPerRow - 1) * horizontalGap
      const centerX = startX + rowWidth / 2
      startNode.x = centerX
      startNode.y = startY
      currentIndex = 1
    }

    // 4. 布局其他节点（从第二行开始）
    const processNodes = sortedNodes.filter(
      (n) => n.type !== 'start' && n.type !== 'end'
    )

    processNodes.forEach((node, index) => {
      const row = Math.floor(index / nodesPerRow)
      const col = index % nodesPerRow

      node.x = startX + col * horizontalGap
      node.y = startY + (row + 1) * verticalGap // +1 是因为第一行是start节点
    })

    // 5. 特殊处理：end节点单独一行，居中显示
    const endNode = sortedNodes.find((n) => n.type === 'end')
    let totalHeight = startY

    if (endNode) {
      const totalRows = Math.ceil(processNodes.length / nodesPerRow) + 1 // +1 是start节点行
      const rowWidth = (nodesPerRow - 1) * horizontalGap
      const centerX = startX + rowWidth / 2
      endNode.x = centerX
      endNode.y = startY + totalRows * verticalGap
      totalHeight = endNode.y + nodeHeight + padding
    } else if (processNodes.length > 0) {
      // 没有end节点时，计算最后一个process节点的位置
      const totalRows = Math.ceil(processNodes.length / nodesPerRow) + 1
      totalHeight = startY + totalRows * verticalGap + padding
    }

    // 6. 计算总宽度
    const totalWidth =
      startX + (nodesPerRow - 1) * horizontalGap + nodeWidth + padding

    return {
      width: totalWidth,
      height: totalHeight,
    }
  }

  return {
    autoArrangeLayout,
    startX,
    startY,
    nodeWidth,
    nodeHeight,
    padding,
    horizontalGap,
  }
}
