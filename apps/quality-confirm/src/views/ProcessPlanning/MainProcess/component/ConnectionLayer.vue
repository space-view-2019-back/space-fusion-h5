<template>
  <svg class="connection-layer">
    <!-- 绘制所有连接线 -->
    <path
      v-for="connection in connections"
      :key="`${connection.from}-${connection.to}`"
      :d="getConnectionPath(connection)"
      :class="[
        'connection-line',
        {
          active: isSourceNodeCompleted(connection),
          inactive: !isSourceNodeCompleted(connection),
          selected: isSelected(connection),
        },
      ]"
      :marker-end="
        isSourceNodeCompleted(connection)
          ? 'url(#arrowhead)'
          : 'url(#arrowhead-inactive)'
      "
      @click="handleLineClick($event, connection)"
    />

    <!-- 临时连接线（正在拖拽时） -->
    <path
      v-if="showTempLine"
      :d="tempConnectionPath"
      class="connection-line temp-connection"
      marker-end="url(#arrowhead-temp)"
    />

    <!-- 定义箭头标记 -->
    <defs>
      <!-- 激活状态的箭头（绿色） -->
      <marker
        id="arrowhead"
        markerWidth="8"
        markerHeight="8"
        refX="7"
        refY="2.5"
        orient="auto"
      >
        <polygon points="0 0, 8 2.5, 0 5" fill="#52c41a" />
      </marker>

      <!-- 未完成状态的箭头（灰色） -->
      <marker
        id="arrowhead-inactive"
        markerWidth="8"
        markerHeight="8"
        refX="7"
        refY="2.5"
        orient="auto"
      >
        <polygon points="0 0, 8 2.5, 0 5" fill="#d9d9d9" />
      </marker>

      <!-- 临时连接线的箭头（蓝色） -->
      <marker
        id="arrowhead-temp"
        markerWidth="8"
        markerHeight="8"
        refX="7"
        refY="2.5"
        orient="auto"
      >
        <polygon points="0 0, 8 2.5, 0 5" fill="#1890ff" />
      </marker>
    </defs>
  </svg>

  <!-- 连接线删除按钮 - 仅当点击连接线时显示 -->
  <!-- <div
    v-if="selectedConnection"
    class="connection-delete-btn"
    :style="getDeleteBtnStyle()"
    @click.stop="$emit('delete-connection')"
    @mousedown.stop
  >
    <el-icon :size="14" color="#fff">
      <CircleClose />
    </el-icon>
  </div> -->
</template>

<script setup lang="ts">
import { CircleClose } from '@element-plus/icons-vue'

import type { Connection, Node } from './types'

interface Props {
  /** 所有连接线的数组 */
  connections: Connection[]
  /** 所有节点的数组，用于查询节点状态以确定连接线样式 */
  nodes: Node[]
  /** 是否显示临时连接线（正在拖拽创建连接时） */
  showTempLine?: boolean
  /** 临时连接线的SVG路径字符串 */
  tempConnectionPath?: string
  /** 当前选中的连接线对象 */
  selectedConnection?: Connection | null
  /** 获取连接线路径的函数，用于绘制SVG路径 */
  getConnectionPath: (connection: Connection) => string
  /** 获取连接线中点坐标的函数，用于定位删除按钮 */
  getConnectionMidpoint: (
    connection: Connection
  ) => { x: number; y: number } | null
  /** 是否为连续完成模式，影响连接线的激活状态判断逻辑 */
  isSequentialMode?: boolean
  /** 判断节点是否可以被完成的函数（当前未使用） */
  canNodeBeCompleted: (node: Node) => boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'line-click', event: MouseEvent, connection: Connection): void
  (e: 'delete-connection'): void
}>()

const isSelected = (connection: Connection) => {
  return (
    props.selectedConnection?.from === connection.from &&
    props.selectedConnection?.to === connection.to
  )
}

/**
 * 检查连接线是否应该显示为完成状态（绿色实线）
 * 在连续完成模式下：
 * - 起始节点必须已完成
 * - 目标节点必须已完成
 * 在独立完成模式下：
 * - 起始节点已完成即可
 */
const isSourceNodeCompleted = (connection: Connection) => {
  const sourceNode = props.nodes.find((node) => node.onlyId === connection.from)
  const targetNode = props.nodes.find((node) => node.onlyId === connection.to)

  if (!sourceNode || !targetNode) {
    return false
  }

  // 独立完成模式：只要起始节点完成就显示绿色
  if (!props.isSequentialMode) {
    return sourceNode.completed
  }

  // 连续完成模式：起始和目标节点都必须完成
  return (
    sourceNode.completed &&
    targetNode.completed &&
    props.canNodeBeCompleted(targetNode)
  )
}

const handleLineClick = (event: MouseEvent, connection: Connection) => {
  emit('line-click', event, connection)
}

const getDeleteBtnStyle = () => {
  if (!props.selectedConnection) return {}

  const midpoint = props.getConnectionMidpoint(props.selectedConnection)
  if (!midpoint) return {}

  return {
    left: `${midpoint.x - 14}px`,
    top: `${midpoint.y - 14}px`,
  }
}
</script>

<style scoped lang="scss">
.connection-layer {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 1;
}

/* 连接线样式 */
.connection-line {
  fill: none;
  stroke: #52c41a;
  stroke-width: 2.5;
  stroke-linecap: square;
  stroke-linejoin: miter;
  transition: all 0.2s ease;
  pointer-events: stroke;
  stroke-opacity: 0.9;
  // cursor: pointer;

  /* 激活状态（已完成节点的连接线） */
  &.active {
    stroke: #52c41a;
    animation: flowAnimation 2s linear infinite;
  }

  /* 未完成状态（起始节点未完成的连接线） */
  &.inactive {
    stroke: #d9d9d9;
    stroke-dasharray: 6 4;
    stroke-opacity: 0.6;
    animation: none; /* 移除动画 */

    &:hover {
      stroke: #bfbfbf;
      stroke-width: 3;
      stroke-opacity: 0.8;
    }
  }

  &.selected {
    stroke: #1890ff;
    stroke-width: 3;
    stroke-opacity: 1;
  }

  &:hover {
    stroke-width: 3;
    stroke: #73d13d;
    stroke-opacity: 1;
  }

  /* 临时连接线样式 */
  &.temp-connection {
    stroke: #1890ff;
    stroke-width: 2.5;
    stroke-dasharray: 8 4;
    pointer-events: none;
    cursor: default;
    stroke-opacity: 0.7;

    &:hover {
      stroke-width: 2.5;
      stroke: #1890ff;
    }
  }
}

/* 连接线删除按钮样式 */
.connection-delete-btn {
  position: absolute;
  width: 28px;
  height: 28px;
  background: linear-gradient(135deg, #ff4d4f 0%, #ff7875 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 100;
  box-shadow: 0 4px 12px rgba(255, 77, 79, 0.4);
  transition: all 0.3s ease;
  animation: fadeIn 0.3s ease;

  &:hover {
    transform: scale(1.15);
    box-shadow: 0 6px 16px rgba(255, 77, 79, 0.5);
  }

  &:active {
    transform: scale(0.95);
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: scale(0.8);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

/* 流动动画 */
@keyframes flowAnimation {
  0% {
    stroke-dasharray: 10 5;
    stroke-dashoffset: 0;
  }
  100% {
    stroke-dasharray: 10 5;
    stroke-dashoffset: -15;
  }
}
</style>
