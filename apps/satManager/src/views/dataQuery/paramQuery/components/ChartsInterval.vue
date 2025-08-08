<template>
  <div class="curve-charts mt-[10px] flex h-[calc(100%-10px)]" ref="ChartRef">
    <div
      class="param-name-list mr-[8px] h-full w-[200px] overflow-y-auto rounded-[12px] border border-(--form-border) p-[8px]"
    >
      <!-- 参数名列表 -->
      <!-- 参数名搜索 -->
      <div class="search mb-[8px]">
        <Input
          v-model="search"
          placeholder="输入参数名"
          class="!h-[26px] rounded-none"
          size="small"
        />
      </div>

      <div class="h-[calc(100%-40px)] overflow-y-auto">
        <div
          class="h-[25px] w-full overflow-hidden text-ellipsis whitespace-nowrap"
          v-for="item in searchList"
          :key="item.v"
          @mouseover="Bus.$emit('exceed-tooltip', { e: $event, text: item.l })"
          @mouseleave="Bus.$emit('exceed-tooltip-leave')"
        >
          <Button class="w-full" text size="small" @click="handleClick(item)">
            <div
              class="truncate-text w-[160px] overflow-hidden text-ellipsis whitespace-nowrap"
            >
              {{ item.l }}
            </div>
          </Button>
        </div>
      </div>
    </div>

    <!-- 虚拟滚动容器 -->
    <div class="h-full flex-1 overflow-auto" ref="scrollElement">
      <div
        :style="{
          height: `${virtualizer.getTotalSize()}px`,
          width: '100%',
          position: 'relative',
        }"
      >
        <!-- 虚拟项目渲染 -->
        <div
          v-for="virtualRow in virtualizer.getVirtualItems()"
          :key="virtualRow.index"
          :style="{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: `${virtualRow.size}px`,
            transform: `translateY(${virtualRow.start}px)`,
          }"
        >
          <!-- 每行渲染两个图表 -->
          <div class="flex h-full gap-2 p-1">
            <Chart
              v-if="chartRows[virtualRow.index][0]"
              class="chart-component flex-1"
              :groupName="chartRows[virtualRow.index][0].l"
              :height="chartRowHeight"
              :key="chartRows[virtualRow.index][0].v"
              :id="chartRows[virtualRow.index][0].v"
              :interval="getInterval(chartRows[virtualRow.index][0].v)"
              :notBetween="getNotBetween(chartRows[virtualRow.index][0].v)"
              showType="interval"
            />
            <Chart
              v-if="chartRows[virtualRow.index][1] && chartList.length > 1"
              class="chart-component flex-1"
              :groupName="chartRows[virtualRow.index][1].l"
              :height="chartRowHeight"
              :key="chartRows[virtualRow.index][1].v"
              :id="chartRows[virtualRow.index][1].v"
              :interval="getInterval(chartRows[virtualRow.index][1].v)"
              :notBetween="getNotBetween(chartRows[virtualRow.index][1].v)"
              showType="interval"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useVirtualizer } from '@tanstack/vue-virtual'
import { useElementSize } from '@vueuse/core'
import { debounce } from 'lodash-es'

import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'

import { ElMessage } from 'element-plus'

import { Button, Input } from '@monorepo/ui'

import { getWatchRuleByParam } from '@/api/data-query'
import { queryHistoryTelemetryApi } from '@/api/sat-telemetry/TelemetryFrameModel'
import { useParamQueryStore } from '@/store'
import { useAppStore } from '@/store/modules/app'
import { formatByDefault } from '@/utils/dateUtils'
import Bus from '@/utils/eventbus'

import Chart from './Chart.vue'

// 查询参数（如时间范围等）
const query = ref()
// 加载状态
const loading = ref(false)

// 全局 store 实例
const PQStore = useParamQueryStore()
const app = useAppStore()

// 曲线图表容器的 DOM 引用
const ChartRef = ref()
const scrollElement = ref()

// 动态获取容器高度
const { height } = useElementSize(ChartRef)

// 每行图表高度（包含间距）
const chartRowHeight = 300

// 参数名搜索
const search = ref('')
const searchList = computed(() => {
  // 忽略大小写
  return chartList.value.filter((i: any) =>
    i.l.toLowerCase().includes(search.value.toLowerCase())
  )
})

// 图表列表
const watchRuleIds = ref<string[]>([])
const chartList = computed(() => {
  const dataAll = PQStore.tableData.find((i) => i.value == '全部')
  return (
    dataAll?.tableData.filter((i: any) => watchRuleIds.value.includes(i.v)) ||
    []
  )
})

// 将图表按每行两个进行分组
const chartRows = computed(() => {
  const rows = []
  for (let i = 0; i < chartList.value.length; i += 2) {
    rows.push([
      chartList.value[i],
      chartList.value[i + 1] || null, // 如果是奇数个，第二个为null
    ])
  }
  return rows
})

// 虚拟滚动器
const virtualizer = useVirtualizer({
  get count() {
    return chartRows.value.length
  },
  getScrollElement: () => scrollElement.value,
  estimateSize: () => chartRowHeight + 8, // 高度 + 间距
  overscan: 2, // 预渲染2行
})

// 点击参数名时滚动到对应图表
const handleClick = (item: any) => {
  // 找到该图表所在的行索引
  const chartIndex = chartList.value.findIndex((i: any) => i.v === item.v)
  const rowIndex = Math.floor(chartIndex / 2)

  // 滚动到对应行
  virtualizer.value.scrollToIndex(rowIndex, {
    align: 'start',
    // 立即滚动
    behavior: 'auto',
  })

  // 添加图表闪烁动画
  setTimeout(() => {
    const chart = document.getElementById(item.v)
    if (chart) {
      chart.classList.add('blinking-container')
    }
    setTimeout(() => {
      if (chart) {
        chart.classList.remove('blinking-container')
      }
    }, 3000)
  }, 100)
}

const watchRule = ref<{ [key: string]: any }>({})
const getInterval = (v: string) => {
  if (!watchRule.value[v]) {
    return []
  }

  const isBetween = watchRule.value[v].find((i: any) => i.ruleType == 'between')

  if (isBetween) {
    return isBetween.values
  }

  return []
}

const getNotBetween = (v: string) => {
  if (!watchRule.value[v]) {
    return []
  }

  const isNotBetween = watchRule.value[v].find(
    (i: any) => i.ruleType == 'notBetween'
  )

  if (isNotBetween) {
    return isNotBetween.values
  }

  return []
}

/**
 * 获取曲线图表数据
 */

const getChartData = async () => {
  if (!query.value) {
    return
  }

  loading.value = true
  try {
    // 查找"全部"分组，批量获取所有参数 ID
    const paramAll = PQStore.tableData.find((i) => i.value == '全部')

    if (paramAll) {
      const ids = paramAll.tableData.map((i: { v: string }) => i.v)

      if (!ids.length) {
        return
      }

      // 根据参数ID获取正确的阈值范围
      const watchRuleRes = await getWatchRuleByParam({
        satelliteId: app.satellite?.id || '',
        paramIds: ids,
      })
      watchRule.value = watchRuleRes.info as { [key: string]: any }

      watchRuleIds.value = Object.keys(watchRule.value)

      if (!watchRuleIds.value.length) {
        ElMessage.warning('参数暂无区间范围')
        return
      }

      const start = new Date(query.value.time[0])
      const end = new Date(query.value.time[1])

      // 发起历史遥测数据查询
      const res = await queryHistoryTelemetryApi({
        satelliteId: app.satellite?.id || '',
        paramIds: watchRuleIds.value,
        paramTypes: [1, 2],
        timeType: 2,
        searchTimeRange: [formatByDefault(start), formatByDefault(end)],
      })

      // 处理响应数据
      PQStore.tableData.forEach((item) => {
        item.tableData.forEach((i: any) => {
          if (res.info[i.v]) {
            i.data = res.info[i.v]
          }
        })
      })

      // 重置图表
      Bus.$emit('refresh')
    }
  } catch (error) {
    console.log('🚀 ~ getChartData ~ error:', error)
  } finally {
    loading.value = false
  }
}

// 组件挂载时监听事件
onMounted(() => {
  const debouncedGetData = debounce(getChartData, 100)
  Bus.$on('queryHistoryTelemetryChartInterval', (search: any) => {
    query.value = search
    debouncedGetData()
  })
})

onBeforeUnmount(() => {
  Bus.$off('queryHistoryTelemetryChartInterval')
})
</script>

<style scoped lang="scss">
.chart-component {
  min-height: 280px;
  border-radius: 8px;
  border: 1px solid var(--border-color-light);
}

.param-name-list {
  :deep(.el-button) {
    width: 100%;
    justify-content: flex-start;

    span {
      width: 100%;
      text-align: left;
    }
  }
}
</style>
<style lang="scss">
/* 闪烁动画 */
.blinking-container {
  &::after {
    content: ' ';
    position: absolute;
    top: -1px;
    left: -1px;
    right: -1px;
    bottom: -1px;
    background: transparent;
    border: 3px solid #ff6b6b;
    border-radius: 15px;
    animation: blink-smooth-v1 2s ease-in-out infinite;
    pointer-events: none;
  }
}
@keyframes blink-smooth-v1 {
  0%,
  100% {
    opacity: 0.3;
    border-color: #ff6b6b;
  }
  25% {
    opacity: 0.7;
    border-color: #ffa500;
  }
  50% {
    opacity: 1;
    border-color: #4ecdc4;
  }
  75% {
    opacity: 0.7;
    border-color: #45b7d1;
  }
}
</style>
