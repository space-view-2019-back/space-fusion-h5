<template>
  <Drawer
    v-model:modelValue="visible"
    title="统计总结"
    size="70%"
    direction="rtl"
    @close="handleClose"
  >
    <div class="p-4">
      <!-- 培训基本信息标题 -->
      <div class="mb-6 flex items-center justify-between">
        <h2 class="text-lg font-bold text-(--text-primary)">
          {{ trainingData.name || '培训流程测试' }}
        </h2>
        <Button size="small" type="primary" @click="handleDownload">
          <svg-icon icon-class="下载" size="12" />
          <span class="ml-1">下载</span>
        </Button>
      </div>

      <!-- 基本信息区域 -->
      <div class="mb-6 grid grid-cols-4 gap-4 rounded-lg bg-(--fill-light) p-4">
        <div class="flex items-center gap-4">
          <div class="text-sm text-(--text-primary)">培训分类</div>
          <div class="text-sm font-medium">
            {{ trainingData.categoryName || '其他' }}
          </div>
        </div>
        <div class="flex items-center gap-4">
          <div class="text-sm text-(--text-primary)">发布人</div>
          <div class="text-sm font-medium">
            {{ trainingData.publisherName || '王欢' }}
          </div>
        </div>
        <div class="flex items-center gap-4">
          <div class="text-sm text-(--text-primary)">项目类型</div>
          <div class="text-sm font-medium">
            {{ trainingData.projectType || '普通培训' }}
          </div>
        </div>
        <div class="flex items-center gap-4">
          <div class="text-sm text-(--text-primary)">培训时长</div>
          <div class="text-sm font-medium">
            {{ trainingData.duration || '证书' }}
          </div>
        </div>
        <div class="flex items-center gap-4">
          <div class="text-sm text-(--text-primary)">培训状态</div>
          <div class="text-sm font-medium">
            <Tag
              :type="trainingData.status === 1 ? 'success' : 'warning'"
              size="small"
            >
              {{ trainingData.status === 1 ? '进行中' : '已结束' }}
            </Tag>
          </div>
        </div>
        <div class="flex items-center gap-4">
          <div class="text-sm text-(--text-primary)">积分</div>
          <div class="text-sm font-medium">
            {{ trainingData.points || '1' }}
          </div>
        </div>
        <div class="flex items-center gap-4">
          <div class="text-sm text-(--text-primary)">学分</div>
          <div class="text-sm font-medium">
            {{ trainingData.credits || '0.0' }}
          </div>
        </div>
      </div>

      <!-- 统计区域 -->
      <div class="mb-6">
        <h3 class="mb-4 flex items-center gap-2">
          <div class="h-[16px] w-[2px] bg-(--success-color)"></div>
          <span class="text-base font-bold text-(--text-primary)">统计</span>
        </h3>

        <!-- 图表和图例 -->
        <div class="mb-6 flex items-center justify-center">
          <div class="flex items-center gap-8">
            <!-- 饼图 -->
            <div class="relative">
              <div ref="chartContainer" class="h-[300px] w-[300px]"></div>
              <div class="absolute inset-0 flex items-center justify-center">
                <div class="text-center">
                  <div class="text-sm text-[--text-secondary]">总培训人数</div>
                  <div class="text-2xl font-bold text-[--text-primary]">
                    {{ totalPeople }}人
                  </div>
                </div>
              </div>
            </div>

            <!-- 图例 -->
            <div class="space-y-3">
              <div class="flex items-center gap-2">
                <div class="h-3 w-3 rounded-full bg-[#5CB85C]"></div>
                <span class="text-sm text-[--text-secondary]">已完成</span>
                <span class="text-sm font-medium">
                  {{ statisticsData.completed }}人({{ completedPercent }}%)
                </span>
              </div>
              <div class="flex items-center gap-2">
                <div class="h-3 w-3 rounded-full bg-[#5BC0DE]"></div>
                <span class="text-sm text-[--text-secondary]">进行中</span>
                <span class="text-sm font-medium">
                  {{ statisticsData.inProgress }}人({{ inProgressPercent }}%)
                </span>
              </div>
              <div class="flex items-center gap-2">
                <div class="h-3 w-3 rounded-full bg-[#F0AD4E]"></div>
                <span class="text-sm text-[--text-secondary]">未参加</span>
                <span class="text-sm font-medium">
                  {{ statisticsData.notJoined }}人({{ notJoinedPercent }}%)
                </span>
              </div>
              <div class="flex items-center gap-2">
                <div class="h-3 w-3 rounded-full bg-[#D9534F]"></div>
                <span class="text-sm text-[--text-secondary]">未完成</span>
                <span class="text-sm font-medium">
                  {{ statisticsData.notCompleted }}人({{
                    notCompletedPercent
                  }}%)
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- 统计数据 -->
        <div class="grid grid-cols-5 gap-4 text-center">
          <div class="space-y-2">
            <div class="text-2xl font-bold text-[--text-primary]">
              {{ statisticsData.joined }}
            </div>
            <div class="text-sm text-[--text-secondary]">已参加</div>
          </div>
          <div class="space-y-2">
            <div class="text-2xl font-bold text-[--text-primary]">
              {{ statisticsData.completed }}
            </div>
            <div class="text-sm text-[--text-secondary]">已完成</div>
          </div>
          <div class="space-y-2">
            <div class="text-2xl font-bold text-[--text-primary]">
              {{ participationRate }}
            </div>
            <div class="text-sm text-[--text-secondary]">参与率</div>
          </div>
          <div class="space-y-2">
            <div class="text-2xl font-bold text-[--text-primary]">
              {{ completionRate }}
            </div>
            <div class="text-sm text-[--text-secondary]">完成率</div>
          </div>
          <div class="space-y-2">
            <div class="text-2xl font-bold text-[--text-primary]">
              {{ participantCompletionRate }}
            </div>
            <div class="text-sm text-[--text-secondary]">参加者完成率</div>
          </div>
        </div>
      </div>

      <!-- 培训内容表格 -->
      <div>
        <h3 class="mb-4 flex items-center gap-2">
          <div class="h-[16px] w-[2px] bg-(--success-color)"></div>
          <span class="text-base font-bold text-(--text-primary)">
            培训内容
          </span>
        </h3>
        <vxe-table
          :data="trainingContentData"
          :height="300"
          :scroll-y="{ enabled: true, gt: 100 }"
          align="center"
          :row-config="{ isHover: true }"
          show-overflow
          border="none"
        >
          <vxe-column type="seq" width="80" title="序号" />
          <vxe-column field="name" title="名称" />
          <vxe-column field="type" title="选修/必修" width="120">
            <template #default="{ row }">
              <Tag
                :type="row.type === 'required' ? 'danger' : 'primary'"
                size="small"
              >
                {{ row.type === 'required' ? '必修' : '选修' }}
              </Tag>
            </template>
          </vxe-column>
          <vxe-column field="contentType" title="类型" width="100">
            <template #default="{ row }">
              <Tag type="info" size="small">
                {{ row.contentType || '课程' }}
              </Tag>
            </template>
          </vxe-column>
          <vxe-column field="participantCount" title="参与人数" width="120">
            <template #default="{ row }">
              {{ row.participantCount || 0 }}/{{ row.totalCount || 0 }}人
            </template>
          </vxe-column>
          <vxe-column field="participationRate" title="参与率" width="100">
            <template #default="{ row }">
              {{ row.participationRate || '0%' }}
            </template>
          </vxe-column>
          <vxe-column field="completionRate" title="完成率" width="100">
            <template #default="{ row }">
              {{ row.completionRate || '0%(0人)' }}
            </template>
          </vxe-column>
        </vxe-table>
      </div>
    </div>
  </Drawer>
</template>

<script setup lang="ts">
import * as echarts from 'echarts'

import { computed, nextTick, onMounted, ref, watch } from 'vue'

import { SvgIcon } from '@monorepo/svgIcon'
import { Button, Drawer, Tag } from '@monorepo/ui'

interface TrainingData {
  id?: string
  name?: string
  categoryName?: string
  publisherName?: string
  projectType?: string
  duration?: string
  status?: number
  points?: string
  credits?: string
}

interface StatisticsData {
  completed: number
  inProgress: number
  notJoined: number
  notCompleted: number
  joined: number
}

interface TrainingContentItem {
  name: string
  type: 'required' | 'optional'
  contentType: string
  participantCount: number
  totalCount: number
  participationRate: string
  completionRate: string
}

// Props
interface Props {
  modelValue: boolean
  data?: TrainingData
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  data: () => ({}),
})

// Emits
const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
}>()

// 响应式数据
const visible = ref(props.modelValue)
const chartContainer = ref<HTMLDivElement>()
let chartInstance: echarts.ECharts | null = null

// 培训基本信息
const trainingData = ref<TrainingData>({
  name: '培训流程测试',
  categoryName: '其他',
  publisherName: '王欢',
  projectType: '普通培训',
  duration: '证书',
  status: 1,
  points: '1',
  credits: '0.0',
})

// 统计数据
const statisticsData = ref<StatisticsData>({
  completed: 0,
  inProgress: 0,
  notJoined: 0,
  notCompleted: 0,
  joined: 0,
})

// 培训内容数据
const trainingContentData = ref<TrainingContentItem[]>([
  {
    name: '应急知识、自救互救和避险逃生技能培训',
    type: 'required',
    contentType: '课程',
    participantCount: 0,
    totalCount: 0,
    participationRate: '0%',
    completionRate: '0%(0人)',
  },
  {
    name: '第23个《职业病防治法》宣传周活动（2025年）',
    type: 'required',
    contentType: '课程',
    participantCount: 0,
    totalCount: 0,
    participationRate: '0%',
    completionRate: '0%(0人)',
  },
  {
    name: '2025年全国安全生产月暨找身边安全隐患...',
    type: 'required',
    contentType: '课程',
    participantCount: 0,
    totalCount: 0,
    participationRate: '0%',
    completionRate: '0%(0人)',
  },
])

// 计算属性
const totalPeople = computed(() => {
  return (
    statisticsData.value.completed +
    statisticsData.value.inProgress +
    statisticsData.value.notJoined +
    statisticsData.value.notCompleted
  )
})

const completedPercent = computed(() => {
  return totalPeople.value > 0
    ? Math.round((statisticsData.value.completed / totalPeople.value) * 100)
    : 0
})

const inProgressPercent = computed(() => {
  return totalPeople.value > 0
    ? Math.round((statisticsData.value.inProgress / totalPeople.value) * 100)
    : 0
})

const notJoinedPercent = computed(() => {
  return totalPeople.value > 0
    ? Math.round((statisticsData.value.notJoined / totalPeople.value) * 100)
    : 0
})

const notCompletedPercent = computed(() => {
  return totalPeople.value > 0
    ? Math.round((statisticsData.value.notCompleted / totalPeople.value) * 100)
    : 0
})

const participationRate = computed(() => {
  return totalPeople.value > 0
    ? `${Math.round((statisticsData.value.joined / totalPeople.value) * 100)}%`
    : '-'
})

const completionRate = computed(() => {
  return totalPeople.value > 0
    ? `${Math.round((statisticsData.value.completed / totalPeople.value) * 100)}%`
    : '0%'
})

const participantCompletionRate = computed(() => {
  return statisticsData.value.joined > 0
    ? `${Math.round((statisticsData.value.completed / statisticsData.value.joined) * 100)}%`
    : '0%'
})

// 监听 modelValue 变化
watch(
  () => props.modelValue,
  (newValue) => {
    visible.value = newValue
    if (newValue) {
      nextTick(() => {
        initChart()
      })
    }
  }
)

watch(
  () => visible.value,
  (newValue) => {
    emit('update:modelValue', newValue)
  }
)

// 初始化图表
const initChart = () => {
  if (!chartContainer.value) return

  if (chartInstance) {
    chartInstance.dispose()
  }

  chartInstance = echarts.init(chartContainer.value)

  const option = {
    color: ['#5CB85C', '#5BC0DE', '#F0AD4E', '#D9534F'],
    series: [
      {
        name: '培训统计',
        type: 'pie',
        radius: ['60%', '90%'],
        avoidLabelOverlap: false,
        silent: true,
        label: {
          show: false,
        },
        emphasis: {
          disabled: true,
        },
        data: [
          { value: statisticsData.value.completed, name: '已完成' },
          { value: statisticsData.value.inProgress, name: '进行中' },
          { value: statisticsData.value.notJoined, name: '未参加' },
          { value: statisticsData.value.notCompleted, name: '未完成' },
        ],
      },
    ],
  }

  chartInstance.setOption(option)
}

// 事件处理
const handleClose = () => {
  visible.value = false
}

const handleDownload = () => {
  console.log('下载统计报告')
  // 这里可以添加下载逻辑
}

// 组件挂载
onMounted(() => {
  if (props.data) {
    trainingData.value = { ...trainingData.value, ...props.data }
  }
})

// 定义对外暴露的方法
defineExpose({
  updateData: (data: TrainingData) => {
    trainingData.value = { ...trainingData.value, ...data }
  },
  updateStatistics: (data: StatisticsData) => {
    statisticsData.value = data
    if (chartInstance) {
      initChart()
    }
  },
})
</script>

<style scoped lang="scss">
:deep(.el-drawer__header) {
  margin-bottom: 0;
  padding: 20px;
  border-bottom: 1px solid var(--el-border-color-lighter);
}

:deep(.el-drawer__body) {
  padding: 0;
}

:deep(.vxe-table) {
  background-color: var(--fill-dark);

  .vxe-header--column {
    background-color: var(--info-color);
  }

  .vxe-table--header-inner-wrapper {
    background-color: var(--fill-dark);
  }

  .vxe-table--body-inner-wrapper {
    background-color: var(--fill-dark);
  }
}
</style>
