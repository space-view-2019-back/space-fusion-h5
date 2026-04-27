<template>
  <div class="frame-chart-container">
    <div class="chart-header">
      <span class="chart-title">遥测帧计数柱状图</span>
      <div class="chart-header-actions">
        <span class="action-label">图表长度</span>
        <Input
          v-model="telemetryQualityFrame"
          class="quality-frame-input"
          placeholder="请输入"
          clearable
          size="small"
          @blur="applyTelemetryQualityFrame"
        />
      </div>
    </div>
    <div ref="chartContainerRef" class="chart-wrapper"></div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount } from 'vue'

import { Input } from '@monorepo/ui'

import { useFrameChart } from '../hooks/useChart'

defineOptions({
  name: 'FrameChart',
})

const {
  chartContainerRef,
  telemetryQualityFrame,
  applyTelemetryQualityFrame,
  disposeChart,
} = useFrameChart()

// 不在 onMounted 时初始化图表，等数据准备好后由 updateChartData 触发
// 图表初始化会在父组件 watch 触发 updateChartData 时进行

// 组件卸载时清理
onBeforeUnmount(() => {
  disposeChart()
})
</script>

<style scoped lang="scss">
.frame-chart-container {
  margin-top: 10px;
  height: calc(100% - 10px);
  display: flex;
  flex-direction: column;
  border-radius: 8px;
  border: 1px solid var(--border-dark);
  background: var(--fill-dark);
  overflow: hidden;

  .chart-header {
    height: 40px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 16px;
    border-bottom: 1px solid var(--border-dark);
    background: var(--tb-bg-page);

    .chart-title {
      font-size: 14px;
      font-weight: 500;
      color: var(--text-primary);
    }

    .chart-header-actions {
      display: flex;
      align-items: center;
      gap: 8px;

      .action-label {
        font-size: 12px;
        color: var(--text-regular);
      }

      .quality-frame-input {
        width: 140px;
      }
    }
  }

  .chart-wrapper {
    flex: 1;
    min-height: 100px;
    height: 0; // 关键：配合 flex: 1 正确计算高度
  }
}
</style>
