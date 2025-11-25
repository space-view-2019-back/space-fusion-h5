<template>
  <div
    :class="[
      'node',
      `node-${node.type}`,
      {
        completed: node.completed,
        dragging: isDragging,
        selected: isSelected,
        disabled: isSequentialMode && (isDisabled || !node.completed),
      },
    ]"
    :style="{
      left: `${node.x}px`,
      top: `${node.y}px`,
    }"
    @mousedown.stop="$emit('mousedown', $event)"
    @click="$emit('click')"
    @mouseenter="$emit('mouseenter')"
    @mouseleave="$emit('mouseleave')"
  >
    <!-- 开始节点 -->
    <div v-if="node.type === 'start'" class="node-content start-node">
      <div class="node-icon-wrapper">
        <svg class="node-icon" viewBox="0 0 24 24" fill="none">
          <circle
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            stroke-width="2"
          />
          <path
            d="M9 12l3 3 6-6"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </div>
      <div class="node-label">{{ node.label }}</div>
    </div>

    <!-- 结束节点 -->
    <div v-else-if="node.type === 'end'" class="node-content end-node">
      <div class="node-icon-wrapper">
        <svg class="node-icon" viewBox="0 0 24 24" fill="none">
          <circle
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            stroke-width="2"
          />
          <circle cx="12" cy="12" r="3" fill="currentColor" />
        </svg>
      </div>
      <div class="node-label">{{ node.label }}</div>
    </div>

    <!-- 流程节点 -->
    <div v-else class="node-content process-node">
      <div class="node-header">
        <span class="node-id-badge">{{ node.code || '-' }}</span>
      </div>
      <div class="node-title">{{ node.label }}</div>
      <!-- <div v-if="node.subLabel" class="node-subtitle">{{ node.subLabel }}</div> -->
      <span
        class="node-form-count"
        v-if="node.processPlanNodeJoinList.length > 0"
      >
        <svg viewBox="0 0 24 24" fill="none">
          <path
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        {{ node.processPlanNodeJoinList.length }}
      </span>
      <!-- 完成状态标记 -->
      <div v-if="node.completed" class="completed-badge">
        <svg viewBox="0 0 24 24" fill="none">
          <path
            d="M5 13l4 4L19 7"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </div>
    </div>

    <!-- 节点操作菜单 -->
    <div v-if="showActions && node.type !== 'end'" class="node-actions">
      <button
        class="action-btn add-btn"
        @click.stop="$emit('add-node', index)"
        title="添加后续节点"
        v-if="showType === 'process'"
      >
        <svg viewBox="0 0 24 24" fill="none">
          <path
            d="M12 5v14m-7-7h14"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
          />
        </svg>
      </button>
    </div>

    <div
      v-if="showActions && node.type !== 'start' && node.type !== 'end'"
      class="node-actions delete-actions"
    >
      <button
        class="action-btn delete-btn"
        @click.stop="$emit('delete-node')"
        title="删除节点"
        v-if="showType === 'process'"
      >
        <svg viewBox="0 0 24 24" fill="none">
          <path
            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>
    </div>

    <!-- 连接点 -->
    <!-- <div
      v-if="node.type !== 'end'"
      class="connection-point output"
      @mousedown.stop="$emit('connection-start', $event)"
      title="从这里开始连接"
    ></div>
    <div
      v-if="node.type !== 'start'"
      class="connection-point input"
      @mouseup.stop="$emit('connection-end', $event)"
      title="连接到这里"
    ></div> -->
  </div>
</template>

<script setup lang="ts">
import type { Node } from './types'

interface Props {
  /** 节点数据对象，包含节点的所有信息（id、类型、标签、位置等） */
  node: Node
  /** 是否正在被拖拽中，拖拽时会显示放大效果和阴影 */
  isDragging?: boolean
  /** 是否被选中，选中时会显示蓝色边框 */
  isSelected?: boolean
  /** 是否显示操作按钮（添加/删除），通常在鼠标悬停时显示 */
  showActions?: boolean
  /** 是否被禁用（置灰），在连续完成模式下，前置节点未完成时会被禁用 */
  isDisabled?: boolean
  /** 是否为连续完成模式，用于判断节点是否应该显示禁用状态 */
  isSequentialMode?: boolean
  /** 节点索引 */
  index: number
  /** 是否为流程策划，用于判断节点是否应该显示删除按钮 */
  showType: 'process' | 'info'
}

const props = withDefaults(defineProps<Props>(), {
  showType: 'process',
})

defineEmits<{
  (e: 'mousedown', event: MouseEvent): void
  (e: 'click'): void
  (e: 'mouseenter'): void
  (e: 'mouseleave'): void
  (e: 'add-node', index: number): void
  (e: 'delete-node'): void
  (e: 'connection-start', event: MouseEvent): void
  (e: 'connection-end', event: MouseEvent): void
}>()
</script>

<style scoped lang="scss">
.node {
  position: absolute;
  cursor: move;
  transition:
    box-shadow 0.3s ease,
    transform 0.3s ease;
  will-change: transform;
  user-select: none;
  z-index: 10; // 确保节点始终在连接线上方

  &.dragging {
    z-index: 1000;
    cursor: grabbing;
    transform: scale(1.05);

    .node-content {
      box-shadow: 0 12px 40px rgba(0, 0, 0, 0.25);
    }
  }

  &.selected .node-content {
    box-shadow: 0 0 0 3px rgba(24, 144, 255, 0.5);
  }

  /* 禁用状态（连续模式下前置节点未完成） */
  &.disabled {
    cursor: not-allowed;
    opacity: 0.5;

    .node-content {
      background: var(--fill-light);
      position: relative;

      /* 添加禁用图标叠加层 */
      &::before {
        content: '🔒';
        position: absolute;
        top: 8px;
        right: 8px;
        font-size: 16px;
        opacity: 0.6;
        z-index: 10;
      }

      /* 禁用悬停效果 */
      &:hover {
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        transform: none;
      }
    }

    /* 流程节点的特殊样式 */
    .process-node {
      background: linear-gradient(
        135deg,
        rgba(217, 217, 217, 0.3) 0%,
        rgba(245, 245, 245, 0.5) 100%
      );

      .node-title {
        color: var(--text-placeholder);
      }

      .node-subtitle {
        color: var(--text-placeholder);
      }
    }
  }
}

.node-content {
  background: white;
  border-radius: 12px;
  padding: 20px 10px 10px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  overflow: hidden;

  &:hover {
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
    transform: translateY(-2px);
  }
}

/* 开始节点样式 */
.start-node {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 14px 20px;
  background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
  color: white;
  width: 100px;
  height: 100px;
  box-sizing: border-box;

  .node-icon-wrapper {
    width: 40px;
    height: 40px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(255, 255, 255, 0.2);
    border-radius: 50%;
  }

  .node-icon {
    width: 24px;
    height: 24px;
  }

  .node-label {
    font-size: 14px;
    font-weight: 600;
    text-align: center;
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    word-break: break-all;
    max-width: 100%;
  }
}

/* 结束节点样式 */
.end-node {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 14px 20px;
  background: linear-gradient(135deg, #eb3349 0%, #f45c43 100%);
  color: white;
  width: 100px;
  height: 100px;
  box-sizing: border-box;

  .node-icon-wrapper {
    width: 40px;
    height: 40px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(255, 255, 255, 0.2);
    border-radius: 50%;
  }

  .node-icon {
    width: 24px;
    height: 24px;
  }

  .node-label {
    font-size: 14px;
    font-weight: 600;
    text-align: center;
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    word-break: break-all;
    max-width: 100%;
  }
}

/* 流程节点样式 */
.process-node {
  position: relative;
  width: 120px;
  height: 100px;
  box-sizing: border-box;
  border: 2px solid #e8f4ff;
  background: linear-gradient(
    135deg,
    var(--text-white) 0%,
    var(--text-white) 100%
  );
  display: flex;
  flex-direction: column;

  .node-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 6px;
    flex-shrink: 0;
  }

  .node-id-badge {
    display: inline-block;
    padding: 2px 8px;
    background: linear-gradient(135deg, #4facfe 0%, #00b8c2 100%);
    color: white;
    font-size: 11px;
    font-weight: 600;
    border-radius: 10px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 100px;
  }

  .node-title {
    font-size: 12px;
    font-weight: 600;
    color: #333;
    margin-bottom: 4px;
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    display: -moz-box;
    -moz-line-clamp: 2;
    -moz-box-orient: vertical;
    display: box;
    line-clamp: 2;
    box-orient: vertical;
    word-break: break-all;
    line-height: 1.3;
    flex: 1;
    min-height: 0;
  }

  .node-subtitle {
    font-size: 11px;
    color: #999;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    line-height: 1.3;
    flex-shrink: 0;
  }

  .completed-badge {
    position: absolute;
    top: -8px;
    right: -8px;
    width: 24px;
    height: 24px;
    background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 2px 8px rgba(17, 153, 142, 0.4);
    flex-shrink: 0;

    svg {
      width: 14px;
      height: 14px;
      stroke: white;
    }
  }

  .node-form-count {
    position: absolute;
    top: 0;
    left: 0;
    display: flex;
    align-items: center;
    gap: 2px;
    padding: 0 6px;
    background: linear-gradient(135deg, #4b9e75d0 0%, #6d6d6d80 100%);
    color: white;
    font-size: 10px;
    font-weight: 500;
    border-radius: 8px;
    transition: all 0.3s ease;
    flex-shrink: 0;
    z-index: 5;
    opacity: 0.95;

    &:hover {
      opacity: 1;
      transform: scale(1.05);
      box-shadow: 0 2px 8px rgba(102, 126, 234, 0.4);
    }

    svg {
      width: 10px;
      height: 10px;
      flex-shrink: 0;
    }
  }
}

.node.completed .process-node {
  border-color: #b7eb8f;
  background: linear-gradient(135deg, #b7eb8f 0%, var(--success-color) 100%);
}

/* 连接点样式 */
.connection-point {
  position: absolute;
  width: 14px;
  height: 14px;
  background: #1890ff;
  border: 3px solid white;
  border-radius: 50%;
  cursor: crosshair;
  transition: all 0.3s ease;
  z-index: 10;

  &:hover {
    transform: scale(1.3);
    box-shadow: 0 0 0 4px rgba(24, 144, 255, 0.2);
  }

  &.output {
    right: -7px;
    top: 50%;
    transform: translateY(-50%);
  }

  &.input {
    left: -7px;
    top: 50%;
    transform: translateY(-50%);
  }
}

/* 节点操作按钮 */
.node-actions {
  position: absolute;
  top: -12px;
  right: -12px;
  display: flex;
  gap: 6px;
  opacity: 1;
  transition: opacity 0.3s ease;

  &.delete-actions {
    top: -12px;
    right: auto;
    left: -12px;
  }

  .action-btn {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    border: none;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.3s ease;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);

    svg {
      width: 16px;
      height: 16px;
    }

    &.add-btn {
      background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
      color: white;

      &:hover {
        transform: scale(1.15) rotate(90deg);
        box-shadow: 0 4px 12px rgba(79, 172, 254, 0.4);
      }
    }

    &.delete-btn {
      background: linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%);
      color: white;

      &:hover {
        transform: scale(1.15);
        box-shadow: 0 4px 12px rgba(255, 107, 107, 0.4);
      }
    }
  }
}
</style>
