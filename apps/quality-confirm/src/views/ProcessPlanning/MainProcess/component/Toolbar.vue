<template>
  <div class="toolbar">
    <!-- 基本属性工具组 -->

    <div class="tool-group quality-config">
      <div class="group-title">质量确认</div>
      <div class="config-card">
        <div class="config-header">
          <div class="config-label">
            <span class="label-text">连续完成模式</span>
            <Switch
              v-model="isSequentialMode"
              :active-value="true"
              :inactive-value="false"
              @change="handleSequentialModeChange"
            />
          </div>
          <el-tooltip
            content="开启后，节点必须按顺序完成，上节点未完成则下节点无法完成"
            placement="left"
            effect="dark"
          >
            <el-icon class="help-icon">
              <QuestionFilled />
            </el-icon>
          </el-tooltip>
        </div>
      </div>
    </div>

    <div class="tool-group">
      <!-- <div class="group-title">基本属性</div>
      <div
        class="tool-item"
        draggable="true"
        @dragstart="handleDragStart($event, 'start')"
      >
        <div class="icon start-icon"></div>
        <span>开始</span>
      </div> -->
      <!-- <div
        class="tool-item"
        draggable="true"
        @dragstart="handleDragStart($event, 'end')"
      >
        <div class="icon end-icon"></div>
        <span>结束</span>
      </div>
      <div
        class="tool-item"
        draggable="true"
        @dragstart="handleDragStart($event, 'process')"
      >
        <div class="icon process-icon"></div>
        <span>流程节点</span>
      </div> -->
    </div>

    <!-- 通用模板工具组 -->
    <!-- <div class="tool-group">
      <div class="group-title">通用模板</div>
      <div
        class="tool-item"
        draggable="true"
        @dragstart="handleDragStart($event, 'common')"
      >
        <div class="icon common-icon">通</div>
        <span>通用空图</span>
      </div>
    </div> -->
  </div>
</template>

<script setup lang="ts">
import { QuestionFilled } from '@element-plus/icons-vue'
import eventbus from '@quality/utils/eventbus'

import { ref } from 'vue'

import { Switch } from '@monorepo/ui'

const isSequentialMode = ref(false)

/**
 * 处理工具栏节点拖拽开始
 */
const handleDragStart = (event: DragEvent, nodeType: string) => {
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'copy'
    event.dataTransfer.setData('nodeType', nodeType)
  }
}

const handleSequentialModeChange = (value: string | number | boolean) => {
  console.log(value, 'value')
  eventbus.$emit('sequentialModeChange', value)
}
</script>

<style scoped lang="scss">
.toolbar {
  width: 200px;
  background: linear-gradient(
    135deg,
    var(--fill-light) 0%,
    var(--fill-dark) 100%
  );
  padding: 20px 10px;
  overflow-y: auto;
  box-shadow: 2px 0 10px rgba(0, 0, 0, 0.1);
}

.tool-group {
  margin-bottom: 24px;
}

.group-title {
  color: var(--text-primary);
  font-size: 12px;
  font-weight: 600;
  margin-bottom: 12px;
  padding: 0 8px;
  letter-spacing: 0.5px;
  text-transform: uppercase;
}

.tool-item {
  display: flex;
  align-items: center;
  padding: 10px 12px;
  margin-bottom: 8px;
  background: var(--fill-light);
  border-radius: 8px;
  cursor: grab;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  backdrop-filter: blur(10px);

  &:hover {
    background: var(--fill-dark);
    transform: translateX(4px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }

  &:active {
    cursor: grabbing;
    transform: translateX(2px) scale(0.98);
  }

  .icon {
    width: 28px;
    height: 28px;
    border-radius: 6px;
    margin-right: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
    font-weight: bold;
    color: var(--text-primary);
    flex-shrink: 0;
  }

  .start-icon {
    background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
  }

  .end-icon {
    background: linear-gradient(135deg, #eb3349 0%, #f45c43 100%);
  }

  .process-icon {
    background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  }

  .common-icon {
    background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
  }

  span {
    color: var(--text-primary);
    font-size: 13px;
    font-weight: 500;
  }
}

// 质量确认配置样式
.quality-config {
  .config-card {
    background: var(--fill-light);
    border-radius: 12px;
    padding: 4px 12px;
    transition: all 0.3s ease;
  }

  .config-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .config-label {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: 1;

    .label-icon {
      font-size: 18px;
      line-height: 1;
    }

    .label-text {
      color: var(--text-primary);
      font-size: 12px;
      font-weight: 600;
      letter-spacing: 0.3px;
    }
  }

  .help-icon {
    color: var(--text-placeholder);
    font-size: 18px;
    cursor: help;
    transition: all 0.2s ease;

    &:hover {
      color: #667eea;
      transform: scale(1.1);
    }
  }

  .config-content {
    display: flex;
    justify-content: center;
    padding: 8px 0;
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
</style>
