<template>
  <div class="process-flow-container">
    <!-- 左侧工具栏 -->
    <!-- <Toolbar /> -->

    <!-- 主画布区域 -->
    <div
      class="canvas-container"
      ref="canvasRef"
      @drop="handleDrop"
      @dragover.prevent
      @mousedown="handleCanvasMouseDown"
      @mousemove="handleCanvasMouseMove"
      @mouseup="handleCanvasMouseUp"
    >
      <!-- 内部容器用于支撑滚动高度 -->
      <div class="canvas-inner" :style="canvasInnerStyle">
        <!-- SVG 连接线层 -->
        <ConnectionLayer
          :connections="connections"
          :nodes="nodes"
          :show-temp-line="isConnecting"
          :temp-connection-path="getTempConnectionPath"
          :selected-connection="selectedConnection"
          :get-connection-path="getConnectionPath"
          :get-connection-midpoint="getConnectionMidpoint"
          :is-sequential-mode="isSequentialMode"
          :can-node-be-completed="canNodeBeCompleted"
          @line-click="handleConnectionClick"
          @delete-connection="deleteSelectedConnection"
        />

        <!-- 节点层 -->
        <ProcessNode
          v-for="(node, index) in nodes"
          :key="node.id"
          :node="node"
          :index="index"
          :is-dragging="node.id === draggingNodeId"
          :is-selected="selectedNode?.id === node.id"
          :show-actions="hoveredNodeId === node.id"
          :is-disabled="!canNodeBeCompleted(node)"
          :is-sequential-mode="isSequentialMode"
          @mousedown="handleNodeMouseDown($event, node)"
          @click="handleNodeClick(node)"
          @mouseenter="hoveredNodeId = node.id"
          @mouseleave="hoveredNodeId = null"
          @add-node="showAddNodeMenu(node, index)"
          @delete-node="confirmDeleteNode(node)"
          @connection-start="handleConnectionStart($event, node)"
          @connection-end="handleConnectionEnd($event, node)"
        />
      </div>

      <!-- 添加节点菜单 -->
      <div
        v-if="addNodeMenuVisible"
        class="add-node-menu"
        :style="addNodeMenuStyle"
      >
        <div class="menu-title">添加节点</div>
        <div class="menu-item" @click="addNodeAfter('process')">
          <svg viewBox="0 0 24 24" fill="none">
            <rect
              x="4"
              y="4"
              width="16"
              height="16"
              rx="2"
              stroke="currentColor"
              stroke-width="2"
            />
          </svg>
          流程节点
        </div>
        <div
          class="menu-item"
          @click="addNodeAfter('end')"
          v-if="isShowAddEndNode"
        >
          <svg viewBox="0 0 24 24" fill="none">
            <circle
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              stroke-width="2"
            />
            <circle cx="12" cy="12" r="3" fill="currentColor" />
          </svg>
          结束节点
        </div>
        <div class="menu-divider"></div>
        <div class="menu-item cancel" @click="hideAddNodeMenu">取消</div>
      </div>
    </div>

    <!-- 全局工具栏 -->
    <div class="global-toolbar">
      <!-- 完成模式切换 -->
      <div class="toolbar-item">
        <label class="mode-switch">
          <span class="mode-label">连续完成模式</span>
          <el-switch
            v-model="isSequentialMode"
            active-text="开启"
            inactive-text="关闭"
            :active-value="true"
            :inactive-value="false"
          />
        </label>
        <el-tooltip
          content="开启后，节点必须按顺序完成，上节点未完成则下节点无法完成"
          placement="left"
        >
          <el-icon class="help-icon">
            <QuestionFilled />
          </el-icon>
        </el-tooltip>
      </div>

      <div class="toolbar-divider"></div>

      <button
        @click="handleAutoArrange"
        class="toolbar-btn"
        title="自动整理节点布局"
      >
        <svg viewBox="0 0 24 24" fill="none">
          <path
            d="M4 6h16M4 12h16M4 18h16"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
          />
        </svg>
        <span>一键整理</span>
      </button>
    </div>

    <!-- 属性面板 -->
    <div v-if="selectedNode" class="property-panel">
      <div class="panel-header">
        <span>节点属性</span>
        <button @click="selectedNode = null" class="close-btn">×</button>
      </div>
      <div class="panel-content">
        <div class="form-item">
          <label>节点ID:</label>
          <input v-model="selectedNode.id" disabled />
        </div>
        <div class="form-item">
          <label>节点名称:</label>
          <input v-model="selectedNode.label" @input="updateNode" />
        </div>
        <div class="form-item" v-if="selectedNode.type === 'process'">
          <label>子标签:</label>
          <input v-model="selectedNode.subLabel" @input="updateNode" />
        </div>
        <div class="form-item" v-if="selectedNode.type === 'process'">
          <label>完成状态:</label>
          <label class="switch">
            <input
              type="checkbox"
              v-model="selectedNode.completed"
              @change="updateNode"
            />
            <span class="slider"></span>
          </label>
        </div>
        <div class="form-item">
          <label>表单数量:</label>
          <input
            type="number"
            v-model.number="selectedNode.formCount"
            @input="updateNode"
            min="0"
          />
        </div>
        <div class="form-actions">
          <button @click="deleteNode" class="btn-danger">删除节点</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { QuestionFilled } from '@element-plus/icons-vue'
import eventbus from '@quality/utils/eventbus'
import { useElementSize } from '@vueuse/core'
import { debounce } from 'lodash-es'

import { computed, onMounted, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { useAutoLayout } from './component/composables/useAutoLayout'
import { useConnection } from './component/composables/useConnection'
import { useNodeDrag } from './component/composables/useNodeDrag'
import ConnectionLayer from './component/ConnectionLayer.vue'
import ProcessNode from './component/ProcessNode.vue'
import Toolbar from './component/Toolbar.vue'
import type { Connection, Node } from './component/types'
import type { ProcessPlan } from './component/types'
import {
  getInitialMockData,
  transformProcessPlanToFrontend,
} from './hooks/index'

// 画布引用
const canvasRef = ref<HTMLElement>()
const { width } = useElementSize(canvasRef)

// 使用自动布局composable
const {
  autoArrangeLayout,
  startX,
  startY,
  nodeWidth,
  nodeHeight,
  padding,
  horizontalGap,
} = useAutoLayout()

const nodesPerRow = ref(8)
watch(
  [() => width],
  debounce(() => {
    nodesPerRow.value = Math.floor(
      (width.value - startX - startY) /
        (nodeWidth + (horizontalGap - nodeWidth))
    )

    console.log(nodesPerRow.value, 'nodesPerRow.value')

    handleAutoArrange()
  }, 100),
  {
    immediate: true,
  }
)

// 节点列表
const nodes = ref<Node[]>([])

// 连接线列表
const connections = ref<Connection[]>([])

// 当前选中的节点
const selectedNode = ref<Node | null>(null)

// 节点ID计数器
let nodeIdCounter = 0

// 当前悬停的节点ID
const hoveredNodeId = ref<string | null>(null)

// 完成模式：false = 独立完成，true = 连续完成
const isSequentialMode = ref(false)
eventbus.$on('sequentialModeChange', (value: boolean) => {
  isSequentialMode.value = value
})

// 添加节点菜单相关
const addNodeMenuVisible = ref(false)
const addNodeMenuStyle = ref({})
const targetNodeForAdd = ref<Node | null>(null)

// 使用拖拽composable
const {
  draggingNodeId,
  handleNodeMouseDown: _handleNodeMouseDown,
  handleCanvasMouseMove: _handleCanvasMouseMove,
  handleCanvasMouseUp: _handleCanvasMouseUp,
} = useNodeDrag()

// 使用连接线composable
const {
  isConnecting,
  connectingFrom,
  selectedConnection,
  handleConnectionStart: _handleConnectionStart,
  handleConnectionEnd: _handleConnectionEnd,
  updateConnectionMousePos,
  cancelConnection,
  getConnectionPath,
  getTempConnectionPath,
  handleConnectionClick,
  deleteSelectedConnection,
  getConnectionMidpoint,
} = useConnection(nodes, connections)

// 画布内部容器尺寸
const canvasInnerStyle = ref({
  minWidth: '100%',
  minHeight: '100%',
})

// 是否是最后一个节点
const isShowAddEndNode = computed(() => {
  console.log(nodes.value, 'nodes.value')

  // 包含结束节点
  if (nodes.value.some((node) => node.type === 'end')) {
    return false
  }

  return currentAddNodeIndex.value === nodes.value.length - 1
})

/**
 * 初始化示例数据
 */

const initSampleData = () => {
  const mockData = transformProcessPlanToFrontend({
    processPlanNodeList: [
      {
        sequence: 0, // 序号从0开始
        code: 'START', // 特殊标识：开始节点
        name: '开始',
        processPlanNodeJoinList: [], // 绑定的表单项列表（开始节点通常没有关联表单）
      },
    ],
  })
  nodes.value = mockData.nodes
  connections.value = mockData.connections
  nodeIdCounter = mockData.nextNodeId
}

/**
 * 处理工具栏节点拖放
 */
const handleDrop = (event: DragEvent) => {
  event.preventDefault()

  const nodeType = event.dataTransfer?.getData('nodeType')
  if (!nodeType || !canvasRef.value) return

  const rect = canvasRef.value.getBoundingClientRect()
  const x = event.clientX - rect.left - 60
  const y = event.clientY - rect.top - 40

  const newNode: Node = {
    id: `Q${nodeIdCounter++}`,
    type: nodeType as 'start' | 'process' | 'end',
    label:
      nodeType === 'start'
        ? '开始'
        : nodeType === 'end'
          ? '结束'
          : '新流程节点',
    subLabel: nodeType === 'process' ? '(待配置)' : undefined,
    x,
    y,
    completed: false,
    formCount: nodeType === 'process' ? 1 : 0,
  }

  nodes.value.push(newNode)
}

/**
 * 包装拖拽处理函数
 */
const handleNodeMouseDown = (event: MouseEvent, node: Node) => {
  if (!canvasRef.value) return
  const rect = canvasRef.value.getBoundingClientRect()
  _handleNodeMouseDown(event, node, rect)
}

const handleCanvasMouseMove = (event: MouseEvent) => {
  if (!canvasRef.value) return
  const rect = canvasRef.value.getBoundingClientRect()

  _handleCanvasMouseMove(event, nodes.value, rect)
  updateConnectionMousePos(event, rect)
}

const handleCanvasMouseUp = () => {
  _handleCanvasMouseUp()
  cancelConnection()
}

const handleCanvasMouseDown = () => {
  if (!draggingNodeId.value) {
    selectedNode.value = null
    selectedConnection.value = null
  }
}

const handleNodeClick = (node: Node) => {
  selectedNode.value = node
  selectedConnection.value = null
}

const handleConnectionStart = (event: MouseEvent, node: Node) => {
  if (!canvasRef.value) return
  const rect = canvasRef.value.getBoundingClientRect()
  _handleConnectionStart(event, node, rect)
}

const handleConnectionEnd = (event: MouseEvent, targetNode: Node) => {
  _handleConnectionEnd(event, targetNode)
}

/**
 * 自动整理布局
 */
const handleAutoArrange = () => {
  const { width, height } = autoArrangeLayout(
    nodes.value,
    connections.value,
    nodesPerRow.value
  )

  // 更新画布内部容器的最小尺寸，确保所有节点都能显示
  canvasInnerStyle.value = {
    minWidth: `${width}px`,
    minHeight: `${height}px`,
  }
}

/**
 * 判断节点是否应该被禁用（致灰）
 * 在连续完成模式下，满足以下任一条件的节点应该被禁用：
 * 1. 自己未完成 AND 前方有未完成的祖先节点
 * 2. 自己已完成 AND 前方有未完成的祖先节点（说明完成顺序异常）
 *
 * 简化：只要前方有未完成的祖先节点，就应该被禁用
 */
const canNodeBeCompleted = (node: Node): boolean => {
  // 独立完成模式下，所有节点都不禁用
  if (!isSequentialMode.value) {
    return true
  }

  // 检查前方是否有任意祖先节点未完成
  const visited = new Set<string>() // 防止循环依赖

  const hasUncompletedAncestor = (currentNodeId: string): boolean => {
    // 防止循环依赖导致的无限递归
    if (visited.has(currentNodeId)) {
      return false
    }
    visited.add(currentNodeId)

    // 获取当前节点的所有前置连接
    const incomingConnections = connections.value.filter(
      (conn) => conn.to === currentNodeId
    )

    // 如果没有前置节点，说明没有未完成的祖先
    if (incomingConnections.length === 0) {
      return false
    }

    // 检查所有前置节点
    return incomingConnections.some((conn) => {
      const sourceNode = nodes.value.find((n) => n.id === conn.from)
      if (!sourceNode) {
        return false
      }

      // 如果任何前置节点未完成，返回 true（有未完成的祖先）
      if (!sourceNode.completed) {
        return true
      }

      // 递归检查前置节点的祖先
      return hasUncompletedAncestor(sourceNode.id)
    })
  }

  // 如果有未完成的祖先，应该被禁用
  return !hasUncompletedAncestor(node.id)
}

/**
 * 审查并取消依赖于指定节点的所有后续节点
 * 当某个节点从完成变为未完成时，需要级联取消所有依赖它的后续节点
 * @param uncompletedNodeId 被取消完成的节点ID
 */
const reviewDependentNodes = (uncompletedNodeId: string) => {
  console.log('🔍 reviewDependentNodes 被调用, 取消节点:', uncompletedNodeId)
  console.log('当前模式:', isSequentialMode.value ? '连续完成' : '独立完成')

  // 如果不是连续模式，不需要审查
  if (!isSequentialMode.value) {
    console.log('⚠️ 不是连续模式，跳过审查')
    return
  }

  let hasChanges = false
  let changedCount = 0

  // 持续循环检查，直到没有节点状态改变为止（处理级联情况）
  do {
    hasChanges = false

    nodes.value.forEach((node) => {
      // 只检查已完成的节点
      if (node.completed) {
        // 获取该节点的所有前置连接
        const incomingConnections = connections.value.filter(
          (conn: Connection) => conn.to === node.id
        )

        // 检查前置节点中是否有未完成的
        const hasDependencyOnUncompleted = incomingConnections.some(
          (conn: Connection) => {
            const sourceNode = nodes.value.find((n) => n.id === conn.from)
            return sourceNode && !sourceNode.completed
          }
        )

        if (hasDependencyOnUncompleted) {
          console.log(
            `🔄 取消节点 ${node.label}(${node.id}) 的完成状态 (依赖的前置节点未完成)`
          )
          node.completed = false
          hasChanges = true
          changedCount++
        }
      }
    })
  } while (hasChanges) // 如果有节点状态改变，继续检查（可能影响其他节点）

  console.log(`✅ 审查完成，共取消了 ${changedCount} 个依赖节点`)

  if (changedCount > 0) {
    ElMessage.info(`已自动取消 ${changedCount} 个依赖节点的完成状态`)
  }
}

/**
 * 更新节点
 */
const updateNode = () => {
  if (!selectedNode.value) return

  const previousCompletedState = nodes.value.find(
    (n) => n.id === selectedNode.value?.id
  )?.completed

  // 如果是在更新完成状态，需要验证是否允许
  if (selectedNode.value.completed && !canNodeBeCompleted(selectedNode.value)) {
    selectedNode.value.completed = false
    ElMessage.warning('请先完成前置节点')
    return
  }

  // 如果节点从完成变为未完成，需要审查所有后续节点
  console.log('🔔 节点状态更新:', {
    nodeLabel: selectedNode.value.label,
    previousState: previousCompletedState,
    currentState: selectedNode.value.completed,
    isSequentialMode: isSequentialMode.value,
  })

  if (
    previousCompletedState &&
    !selectedNode.value.completed &&
    isSequentialMode.value
  ) {
    console.log('🚀 触发依赖审查: 节点从完成变为未完成')
    // 审查依赖该节点的所有后续节点，自动取消它们的完成状态
    reviewDependentNodes(selectedNode.value.id)
  }

  nodes.value = [...nodes.value]
}

/**
 * 删除节点
 */
const deleteNode = () => {
  if (!selectedNode.value) return

  const nodeId = selectedNode.value.id

  // 找到指向该节点的所有连接（入边）
  const incomingConnections = connections.value.filter((c) => c.to === nodeId)
  // 找到该节点指向的所有连接（出边）
  const outgoingConnections = connections.value.filter((c) => c.from === nodeId)

  // 删除节点
  nodes.value = nodes.value.filter((n) => n.id !== nodeId)

  // 删除与该节点相关的所有连接
  connections.value = connections.value.filter(
    (c) => c.from !== nodeId && c.to !== nodeId
  )

  // 重新建立连接：将所有入边的起点连接到所有出边的终点
  // 这样可以保持流程的连续性
  incomingConnections.forEach((inConn) => {
    outgoingConnections.forEach((outConn) => {
      // 避免创建自环
      if (inConn.from !== outConn.to) {
        connections.value.push({
          from: inConn.from,
          to: outConn.to,
          active: true,
        })
      }
    })
  })

  selectedNode.value = null
}

const confirmDeleteNode = (node: Node) => {
  selectedNode.value = node
  deleteNode()

  // 自动重新排序所有节点
  handleAutoArrange()
}

/**
 * 添加节点菜单
 */
const currentAddNodeIndex = ref(0)
const showAddNodeMenu = (node: Node, index: number) => {
  targetNodeForAdd.value = node
  addNodeMenuVisible.value = true
  currentAddNodeIndex.value = index

  addNodeMenuStyle.value = {
    left: `${node.x + 130}px`,
    top: `${node.y}px`,
  }
}

const hideAddNodeMenu = () => {
  addNodeMenuVisible.value = false
  targetNodeForAdd.value = null
}

const addNodeAfter = (type: 'process' | 'end') => {
  if (!targetNodeForAdd.value) return

  const sourceNode = targetNodeForAdd.value
  const outgoingConnections = connections.value.filter(
    (conn) => conn.from === sourceNode.id
  )

  nodeIdCounter++
  const newNodeId = type === 'end' ? 'end' : `Q${nodeIdCounter}`

  const newNode: Node = {
    id: newNodeId,
    type,
    label: type === 'end' ? '结束' : '新流程节点',
    subLabel: type === 'process' ? '(待配置)' : undefined,
    x: sourceNode.x + 200,
    y: sourceNode.y,
    completed: false,
    formCount: type === 'process' ? 1 : 0,
  }

  nodes.value.push(newNode)

  outgoingConnections.forEach((conn) => {
    conn.from = newNodeId
  })

  connections.value.push({
    from: sourceNode.id,
    to: newNodeId,
    active: true,
  })

  hideAddNodeMenu()

  // 自动重新排序所有节点
  handleAutoArrange()
}

onMounted(() => {
  // 初始化数据
  initSampleData()
  // 自动整理布局
  handleAutoArrange()
})
</script>

<style scoped lang="scss">
.process-flow-container {
  display: flex;
  width: 100%;
  height: 100%;
  background: var(--bg-page);
  overflow: hidden;
}

.canvas-container {
  flex: 1;
  position: relative;
  overflow: auto;
  background:
    linear-gradient(90deg, var(--fill-dark) 1px, transparent 1px),
    linear-gradient(var(--fill-dark) 1px, transparent 1px);
  background-size: 20px 20px;
}

.canvas-inner {
  position: relative;
  width: 100%;
  height: 100%;
}

/* 添加节点菜单 */
.add-node-menu {
  position: absolute;
  background: white;
  border-radius: 12px;
  padding: 12px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
  z-index: 1000;
  min-width: 180px;
  animation: slideIn 0.3s ease;

  .menu-title {
    font-size: 13px;
    font-weight: 600;
    color: #333;
    margin-bottom: 8px;
    padding: 0 8px;
  }

  .menu-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.3s ease;
    font-size: 13px;
    color: #666;

    svg {
      width: 18px;
      height: 18px;
      stroke: currentColor;
    }

    &:hover {
      background: #f0f7ff;
      color: #1890ff;
    }

    &.cancel {
      color: #999;

      &:hover {
        background: #fff1f0;
        color: #ff4d4f;
      }
    }
  }

  .menu-divider {
    height: 1px;
    background: #f0f0f0;
    margin: 8px 0;
  }
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 全局工具栏 */
.global-toolbar {
  position: fixed;
  bottom: 30px;
  right: 30px;
  z-index: 100;
  display: flex;
  flex-direction: column;
  gap: 16px;
  align-items: flex-end;

  .toolbar-item {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 12px 20px;
    background: white;
    border-radius: 24px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
    transition: all 0.3s ease;

    &:hover {
      box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
      transform: translateY(-2px);
    }

    .mode-switch {
      display: flex;
      align-items: center;
      gap: 12px;
      cursor: pointer;

      .mode-label {
        font-size: 14px;
        font-weight: 500;
        color: #333;
        white-space: nowrap;
      }
    }

    .help-icon {
      font-size: 16px;
      color: #999;
      cursor: help;
      transition: color 0.3s ease;

      &:hover {
        color: #1890ff;
      }
    }
  }

  .toolbar-divider {
    width: 80%;
    height: 1px;
    background: #e8e8e8;
    margin: 4px 0;
  }

  .toolbar-btn {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 12px 20px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border: none;
    border-radius: 24px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4);
    transition: all 0.3s ease;

    svg {
      width: 20px;
      height: 20px;
    }

    &:hover {
      transform: translateY(-3px) scale(1.05);
      box-shadow: 0 12px 28px rgba(102, 126, 234, 0.5);
    }

    &:active {
      transform: translateY(-1px) scale(1.02);
    }
  }
}

/* 属性面板 */
.property-panel {
  position: fixed;
  top: 20px;
  right: 20px;
  width: 300px;
  background: var(--fill-base);
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
  z-index: 100;
  animation: slideInRight 0.3s ease;

  .panel-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20px;
    border-bottom: 1px solid var(--fill-dark);

    span {
      font-size: 16px;
      font-weight: 600;
      color: var(--text-primary);
    }

    .close-btn {
      width: 28px;
      height: 28px;
      border: none;
      background: var(--fill-dark);
      border-radius: 50%;
      font-size: 20px;
      color: var(--text-placeholder);
      cursor: pointer;
      transition: all 0.3s ease;

      &:hover {
        background: var(--error-color);
        color: white;
      }
    }
  }

  .panel-content {
    padding: 20px;

    .form-item {
      margin-bottom: 16px;

      label {
        display: block;
        font-size: 13px;
        font-weight: 500;
        color: var(--text-placeholder);
        margin-bottom: 8px;
      }

      input[type='text'],
      input[type='number'] {
        width: 100%;
        padding: 10px 12px;
        border: 1px solid var(--fill-dark);
        border-radius: 8px;
        font-size: 13px;
        transition: all 0.3s ease;

        &:focus {
          outline: none;
          border-color: var(--primary-color);
          box-shadow: 0 0 0 3px rgba(24, 144, 255, 0.1);
        }

        &:disabled {
          background: var(--fill-dark);
          color: #999;
        }
      }

      .switch {
        position: relative;
        display: inline-block;
        width: 48px;
        height: 24px;

        input {
          opacity: 0;
          width: 0;
          height: 0;
        }

        .slider {
          position: absolute;
          cursor: pointer;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: var(--fill-dark);
          border-radius: 24px;
          transition: 0.4s;

          &:before {
            position: absolute;
            content: '';
            height: 18px;
            width: 18px;
            left: 3px;
            bottom: 3px;
            background-color: white;
            border-radius: 50%;
            transition: 0.4s;
          }
        }

        input:checked + .slider {
          background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
        }

        input:checked + .slider:before {
          transform: translateX(24px);
        }
      }
    }

    .form-actions {
      margin-top: 24px;

      .btn-danger {
        width: 100%;
        padding: 10px;
        background: linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%);
        color: white;
        border: none;
        border-radius: 8px;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s ease;

        &:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(255, 107, 107, 0.4);
        }
      }
    }
  }
}

@keyframes slideInRight {
  from {
    opacity: 0;
    transform: translateX(20px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}
</style>
