<template>
  <div
    class="chart telemetry-frame h-full rounded-[4px] border border-(--border-dark) pb-0"
    :class="{
      'p-0!': onlyShowChart,
    }"
    id="telemetry-frame"
    ref="telemetryFrameRef"
  >
    <div :style="{ height: chartHeight }" class="transition-all duration-300">
      <div
        v-if="!onlyShowChart"
        class="telemetry-frame-info mb-[4px] flex justify-between"
      >
        <div class="flex-1">
          <div class="flex items-center gap-[4px]">
            <Tag
              labelClassName="text-[10px]"
              class="plan min-w-[130px]"
              :class="{ 'cursor-pointer': isPlanSelect }"
              size="small"
              effect="light"
              @click="showPlanSelectDialog"
            >
              {{ data?.telemetryPlan?.code || '未匹配到圈次' }}
            </Tag>
          </div>
        </div>

        <div class="flex-1 text-center">
          <Cascader
            v-if="isStationSelect"
            :model-value="data?.telemetryPlan?.sendStationId"
            :options="stationOptions"
            :props="{ label: 'name', value: 'id', children: 'stationList' }"
            @change="onStationChange"
            :show-all-levels="false"
            size="small"
            v-auth="['地面站切换', route, app.satellite?.id]"
          >
            <template #default="{ node, data }">
              <span>{{ data.name }}</span>
              <span v-if="data.info" class="ml-[5px] text-[#ff8f00]">
                {{ data.info }}
              </span>
            </template>
          </Cascader>
        </div>

        <div class="flex-1 text-right">
          <Tag
            labelClassName="text-[10px]"
            class="plan"
            size="small"
            :type="isInTransit ? 'success' : 'info'"
            effect="light"
          >
            {{ timeDesc || '未过境' }}
          </Tag>

          <!-- 展开收起按钮 -->
          <button
            v-if="showCollapseBtn"
            @click="toggleChartPanel"
            class="collapse-btn ml-[10px] rounded border px-2 py-1 text-[10px]"
            :title="showChartPanel ? '折叠图表' : '展开图表'"
          >
            <svg-icon
              icon-class="expand"
              size="12px"
              :color="themeColors.iconColor"
            />
          </button>
        </div>
      </div>

      <div
        class="header mt-[4px] flex items-center justify-between"
        v-if="data?.telemetryPlan && !onlyShowChart"
      >
        <div class="time time-start text-xxs">
          {{ data.telemetryPlan.scheduledStartTime }}
        </div>

        <!-- 进度条 -->
        <div v-if="!onlyShowChart" class="progress-panel">
          <Progress
            class="progress-bar"
            :percentage="getPercentage"
            :format="formatPercentage"
            :color="percentageColors"
          >
            <div class="text-xs">{{ getPercentage }}%</div>
          </Progress>
        </div>

        <div class="time time-end text-xxs">
          {{ data.telemetryPlan.scheduledEndTime }}
        </div>
      </div>

      <!-- 图表面板 - 可折叠 -->
      <div
        v-show="showChartPanel"
        class="chart-panel relative"
        :class="{
          'h-[calc(100%-60px)]': showChartPanel && !onlyShowChart,
          'h-full': showChartPanel && onlyShowChart,
          'h-0': !showChartPanel,
        }"
      >
        <div id="chart" :class="chartClassName"></div>
        <div
          @click="downloadChart(data)"
          class="down-img absolute top-[9px] right-[10px] flex items-center justify-center"
        >
          <svg-icon
            class="top-1 scale-75"
            icon-class="down"
            size="11px"
            :color="themeColors.iconColor"
          />
        </div>
      </div>
    </div>

    <PlanSelectDialog
      v-model="isPlanSelectDialogVisible"
      :satellite-id="app.satellite?.id"
      @plan-selected="handlePlanSelected"
      v-auth="['圈次切换', route, app.satellite?.id]"
    />

    <!-- 标记点提示弹窗 -->
    <Teleport to="body">
      <div
        v-if="markPointTooltip.visible"
        class="mark-point-tooltip"
        :style="{
          left: markPointTooltip.x + 'px',
          top: markPointTooltip.y + 'px',
        }"
        @click.stop
      >
        <div class="tooltip-content">
          <div class="tooltip-title">{{ markPointTooltip.data?.typeName }}</div>
          <div class="tooltip-time">{{ markPointTooltip.data?.time }}</div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script lang="ts" setup>
import { useAppStore, useThemeStore } from '@common/store'
import PlanSelectDialog from '@satManager/components/PlanSelectDialog.vue'
import { useElementSize } from '@vueuse/core'

import { computed, onMounted, ref } from 'vue'

import { useRoute } from 'vue-router'

import { SvgIcon } from '@monorepo/svgIcon'
import { Cascader, Progress, Tag } from '@monorepo/ui'
import { getRandomId } from '@monorepo/utils'

import { useChartPanelControl } from './hooks/useChartPanelControl'
import { useTelemetryChart } from './hooks/useTelemetryChart'
import { useTelemetryInteraction } from './hooks/useTelemetryInteraction'
import { useTelemetryStatus } from './hooks/useTelemetryStatus'

const route = useRoute()

// Props 类型定义
type ChartDataType = {
  timeList: string[]
  rightList: number[]
  emptyList: number[]
  tags?: Array<{
    idx: number
    types: string[]
  }>
}

type TelemetryPlanType = {
  code?: string
  scheduledStartTime?: string
  scheduledEndTime?: string
  actualStartTime?: string
  actualEndTime?: string
  sendStationId?: string
}

type PropsType = {
  onlyShowChart?: boolean
  // 组件数据
  data?: {
    chartData?: ChartDataType
    telemetryPlan?: TelemetryPlanType
  }
  // 可选择地面站
  isStationSelect?: boolean
  stationOptions?: any[] // 地面站列表
  stationId?: string | number // 新地面站ID
  // 可选择圈次
  isPlanSelect?: boolean
  // 表格宽度（用于计算图表宽度）
  tableWidth?: number
  // 容器宽度（用于响应式）
  containerWidth?: number
  // 默认图表面板显示状态
  defaultShowChartPanel?: boolean
  // 是否展示展开收起按钮
  showCollapseBtn?: boolean
  // 展开高度
  expandHeight?: number
  // Y轴max系数：容器高度为178px时 Y轴max 即该值；值越小柱子越高（默认6）
  yAxisMaxFactor?: number
  // 背景颜色
  backgroundColor?: string
  // 展示秒级过境倒计时（离过境/离出境/已过境 xx分xx秒）
  showTransitCountdown?: boolean
}

const props = withDefaults(defineProps<PropsType>(), {
  onlyShowChart: false,
  tableWidth: 0,
  containerWidth: 0,
  isPlanSelect: false,
  stationOptions: () => [],
  stationId: '',
  stationInfo: '',
  defaultShowChartPanel: false,
  showCollapseBtn: false,
  expandHeight: 0,
  yAxisMaxFactor: 6,
  backgroundColor: '',
  showTransitCountdown: false,
})

const emit = defineEmits<{
  'plan-selected': any
  'station-selected': any
}>()

const chartClassName = `chart-container-${getRandomId()}`

const themeStore = useThemeStore()
const app = useAppStore()
const telemetryFrameRef = ref<HTMLElement>()
const { height: telemetryFrameHeight } = useElementSize(telemetryFrameRef)
const chartHeight = computed(() => {
  if (showChartPanel.value) {
    return (props.expandHeight || telemetryFrameHeight.value) + 'px'
  }

  return '58px'
})

// 主题颜色配置
const themeColors = computed(() => {
  const isDark = themeStore.theme === 'dark'

  return {
    backgroundColor: props.backgroundColor || (isDark ? '#0e0f11' : '#f5f7fa'),
    textColor: isDark ? '#ffffff' : '#333333',
    legendTextColor: isDark ? '#e7eff9' : '#333333',
    iconColor: isDark ? '#8e8e8e' : '#666666',
    tooltipBg: isDark ? 'rgba(0,0,0,0.8)' : 'rgba(255,255,255,0.95)',
    downloadBg: isDark ? '#3d3c40' : '#f5f5f5',
    dataZoomBg: isDark ? '#242424' : '#f0f0f0',
    normalFrameColor: '#5bb1a6',
    errorFrameColor: '#f56c6c',
    abnormalFrameColor: '#e0b83e',
    splitLineColor: isDark ? '#6e7079' : '#6e7079',
  }
})

// 遥测图表 Hooks
const {
  updateChart,
  downloadChart,
  setDataHeight,
  initChart,
  chart,
  markPointTooltip,
  hideMarkPointTooltip,
} = useTelemetryChart(props, themeColors, telemetryFrameRef, chartClassName)

// 遥测状态 Hooks
const { percentageColors, getPercentage, timeDesc, isInTransit } =
  useTelemetryStatus(props, app)

// 图表面板控制 Hooks
const { showChartPanel, toggleChartPanel } = useChartPanelControl(
  initChart,
  chart,
  props.defaultShowChartPanel || false,
  chartClassName
)

// 遥测交互 Hooks
const {
  isPlanSelectDialogVisible,
  showPlanSelectDialog,
  handlePlanSelected,
  onStationChange,
} = useTelemetryInteraction(props, emit)

const formatPercentage = (percentage: number) => {
  return `${percentage}%`
}

onMounted(() => {
  updateChart()
  setDataHeight()
})
</script>

<style scoped lang="scss">
.chart {
  padding: 12px 12px 0;
  border: 1px solid var(--border-dark);
  transition: height 0.3s ease;

  background-color: var(--fill-base);

  .header {
    height: 22px;

    .status {
      min-width: 70px;
    }
  }

  // 折叠按钮样式
  .collapse-btn {
    background-color: var(--fill-base);
    border-color: var(--form-border);
    color: v-bind('themeColors.textColor');
    transition: all 0.3s ease;
    cursor: pointer;

    &:hover {
      background-color: var(--primary-color);
      border-color: var(--border-dark);
      color: #ced0d7;
    }
  }

  .progress-panel {
    padding: 8px 16px;
    flex: 1;

    .progress-bar {
      width: 100%;
    }
  }

  .chart-panel {
    transition: height 0.3s ease;
    overflow: hidden;

    // 使用属性选择器匹配所有以 chart-container 开头的类名
    [class^='chart-container'] {
      width: 100%;
      height: 100%;
      min-height: 0;
    }
  }

  .down-img {
    width: 28px;
    height: 16px;
    margin-left: 8px;
    line-height: 16px;
    text-align: center;
    cursor: pointer;
    background-color: v-bind('themeColors.downloadBg');
    border-radius: 24px;

    &:hover {
      :deep(use) {
        fill: v-bind('themeColors.textColor') !important;
      }
    }
  }
}

.telemetry-frame-info {
  :deep(.p-button) {
    border-radius: 4px !important;

    &.plan {
      background: #323137 !important;
      border-color: #323137 !important;
    }

    &.admit {
      padding-right: 0 !important;
      padding-left: 0 !important;
    }
  }
}

// 标记点提示弹窗样式
.mark-point-tooltip {
  position: fixed;
  z-index: 9999;
  pointer-events: auto;
  transform: translate(-50%, -100%) translateY(-10px);
  animation: fadeIn 0.15s ease-in-out;

  .tooltip-content {
    min-width: 200px;
    padding: 10px;
    background: v-bind('themeColors.tooltipBg');
    border: 1px solid rgba(0, 0, 0, 0.3);
    border-radius: 4px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
    backdrop-filter: blur(10px);
    color: v-bind('themeColors.textColor');
    font-size: 12px;
  }

  .tooltip-title {
    margin-bottom: 4px;
    font-size: 13px;
    font-weight: normal;
  }

  .tooltip-time {
    font-size: 12px;
    opacity: 0.9;
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translate(-50%, -100%) translateY(-15px);
  }
  to {
    opacity: 1;
    transform: translate(-50%, -100%) translateY(-10px);
  }
}
</style>
