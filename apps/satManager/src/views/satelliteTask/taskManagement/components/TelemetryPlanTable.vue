<template>
  <div class="telemetry-plan-table-container" ref="tableContainer">
    <vxe-table
      :data="tableData"
      :loading="loading"
      :height="height"
      show-overflow
      :row-config="{ isHover: true }"
      :scroll-x="{ enabled: true }"
      :scroll-y="{ enabled: true }"
      align="center"
      border="none"
      :row-class-name="({ row }: any) => markPassingTask({ row })"
      style="min-width: 1400px"
    >
      <vxe-column type="seq" title="序号" width="55" />

      <vxe-column title="圈次类型" width="80">
        <template #default="{ row }">
          <Tag type="warning" v-if="row.mergeDetail">合并圈次</Tag>
          <Tag type="warning" v-if="row.uploadFlag">数据上注</Tag>
          <Tag v-if="!row.mergeDetail && !row.uploadFlag">普通圈次</Tag>
        </template>
      </vxe-column>

      <vxe-column field="code" title="任务代号" width="140" />

      <vxe-column field="satelliteName" title="所属卫星" width="110" />

      <vxe-column title="任务圈号" width="80">
        <template #default="{ row }">
          <span v-if="!row.periodNum" style="color: grey">-</span>
          {{ row.periodNum }}
        </template>
      </vxe-column>

      <vxe-column
        field="receiveStation.name"
        title="遥测接收地面站"
        width="120"
      />

      <vxe-column field="sendStation.name" title="指令发送地面站" width="120" />

      <vxe-column
        field="scheduledStartTime"
        title="计划开始时间"
        min-width="135"
      />

      <vxe-column
        field="scheduledEndTime"
        title="计划结束时间"
        min-width="135"
      />

      <vxe-column title="圈次进度" width="90">
        <template #default="{ row }">
          <el-progress
            :text-inside="true"
            :stroke-width="21"
            :percentage="getProgressPercentage(row)"
            :color="percentageColors"
            class="plan-progress"
          />
        </template>
      </vxe-column>

      <vxe-column title="实际开始时间" min-width="135">
        <template #default="{ row }">
          <span v-if="row.actualStartTime">{{ row.actualStartTime }}</span>
          <span v-else style="color: gray">无</span>
        </template>
      </vxe-column>

      <vxe-column title="实际结束时间" min-width="135">
        <template #default="{ row }">
          <span v-if="row.actualEndTime">{{ row.actualEndTime }}</span>
          <span v-else style="color: gray">无</span>
        </template>
      </vxe-column>

      <vxe-column title="值班人员" width="80">
        <template #default="{ row }">
          <Tooltip
            v-if="row.caretakerUser"
            :content="'手机号:' + (row.caretakerUser.mobile || '-')"
            placement="bottom"
          >
            <Tag>{{ row.caretakerUser.nickname }}</Tag>
          </Tooltip>
          <span v-else style="color: gray">暂未设定</span>
        </template>
      </vxe-column>

      <vxe-column title="圈次详情" width="140">
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            <span>异常</span>
            <el-badge
              :value="
                row.errorLog ? Object.keys(JSON.parse(row.errorLog)).length : 0
              "
              class="h-[13px] w-[13px]"
            />
            <span>日志</span>
            <el-badge
              type="success"
              :value="row.dutyLog ? 1 : 0"
              class="h-[13px] w-[13px]"
            />
          </div>
        </template>
      </vxe-column>

      <vxe-column title="操作" width="210" fixed="right" align="center">
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            <Button type="primary" link @click="showDetailDialog(row)">
              查看详情
            </Button>
            <Button type="primary" link @click="editTelemetryPlan(row)">
              管理
            </Button>
            <Button type="primary" link @click="showLogDialog(row)">
              日志
            </Button>
            <Button type="danger" link @click="emit('delete', row)">
              删除
            </Button>
          </div>
        </template>
      </vxe-column>
    </vxe-table>
  </div>
  <DetailDialog ref="detailDialog" />
  <LogDetailDialog ref="logDetailDialog" @success="handleSuccess" />
</template>

<script setup lang="ts">
import { useElementSize } from '@vueuse/core'

import { computed, onBeforeUnmount, ref } from 'vue'

import { Button, Tag, Tooltip } from '@monorepo/ui'

import objectUtil from '@/utils/objectUtil'

import DetailDialog from './DetailDialog.vue'
import LogDetailDialog from './LogDetailDialog.vue'
import TableExpandBlock from './TableExpandBlock.vue'

const props = defineProps<{
  tableData: any[]
  loading: boolean
  pageSize?: number
  total?: number
  currentPage?: number
}>()

const emit = defineEmits(['detail', 'edit', 'delete', 'page-change', 'success'])

const tableContainer = ref<HTMLElement | null>(null)
const detailDialog = ref()
const logDetailDialog = ref()
const { height } = useElementSize(tableContainer)

// 分页相关
const pageSize = computed(() => props.pageSize || 50)
const total = computed(() => props.total || 0)
const currentPage = computed(() => props.currentPage || 1)

// 标明正过境圈次
const markPassingTask = ({ row }: any): string | undefined => {
  if (row.actualStartTime && !row.actualEndTime) {
    return 'passing-task'
  }
  return undefined
}

// 状态相关
const getStatusType = (status: number) => {
  switch (status) {
    case 0:
      return 'info'
    case 1:
      return 'warning'
    case 2:
      return 'success'
    case 3:
      return 'danger'
    default:
      return 'info'
  }
}

const getStatusText = (status: number) => {
  switch (status) {
    case 0:
      return '未开始'
    case 1:
      return '执行中'
    case 2:
      return '已完成'
    case 3:
      return '已取消'
    default:
      return '未知'
  }
}

// 事件处理
const showDetailDialog = (row: any) => {
  detailDialog.value.showDialog(row)
}

const editTelemetryPlan = (row: any) => {
  console.log(row, 'row')

  emit('edit', row)
}

const logDialog = ref<any>(null)
const showLogDialog = (row: any) => {
  logDetailDialog.value.showDialog(row)
}

const handleSuccess = () => {
  emit('success')
}

let timer: number | null = null
const useProgressPercentage = (): any => {
  const currentTime = ref<Date | null>(null)
  // 计算两个时间点之间的时间间隔（毫秒）
  const getDuration = (startTime: string, endTime: string | Date): number => {
    const start = new Date(startTime).getTime()
    const end =
      typeof endTime === 'string'
        ? new Date(endTime).getTime()
        : endTime.getTime()
    return end - start
  }

  // 定期获取当前时间
  const startTimer = () => {
    currentTime.value = new Date()
    timer = window.setInterval(() => {
      currentTime.value = new Date()
    }, 1000)
  }

  // 计算进度百分比
  const getProgressPercentage = (row: any): number => {
    let plan = row

    if (row.mergeDetail) {
      plan = JSON.parse(row.mergeDetail)
      if (Array.isArray(plan)) {
        plan = plan[0]
      }
    }

    if (!currentTime.value) {
      startTimer()
    }

    const { scheduledStartTime, scheduledEndTime } = plan

    // 获取当前时间与预计开始时间的时间间隔
    const currentAndStartDuration = getDuration(
      scheduledStartTime,
      currentTime.value as Date
    )
    if (currentAndStartDuration < 0) {
      // 尚未过境
      return 0
    }

    if (getDuration(scheduledEndTime, currentTime.value as Date) > 0) {
      // 已出境
      return 100
    }

    let percentage = Number(
      (
        (currentAndStartDuration /
          getDuration(scheduledStartTime, scheduledEndTime)) *
        100
      ).toFixed(2)
    )

    // 过境中
    return percentage
  }

  const percentageColors = [
    {
      color: '#5cb87a',
      percentage: 60,
    },
    {
      color: '#e6a23c',
      percentage: 80,
    },
    {
      color: '#f56c6c',
      percentage: 100,
    },
  ]

  return {
    getProgressPercentage,
    percentageColors,
  }
}

const { getProgressPercentage, percentageColors } = useProgressPercentage()

onBeforeUnmount(() => {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
})
</script>

<style lang="scss" scoped>
.telemetry-plan-table-container {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: calc(100% - 30px);

  :deep(.vxe-cell) {
    font-size: var(--text-12);
  }

  .vxe-table {
    width: 100%;
    height: 100%;

    // 确保表格宽度超过容器，从而触发水平滚动条
    min-width: max-content;

    .vxe-body--row {
      .vxe-body--column {
        padding: 0 !important;
      }
    }
  }

  /* 标明正过境圈次 */
  .passing-task {
    $borderWidth: 1px;
    $borderColor: orange;
    $animationDuration: 2s;

    .vxe-body--column {
      border: none;
      background: #ffb9a9 !important;
      animation: pulse;
      -webkit-animation-duration: $animationDuration;
      animation-duration: $animationDuration;
      -webkit-animation-iteration-count: infinite;
      animation-iteration-count: infinite;
    }
  }

  .pagination-container {
    padding-top: 10px;
  }
}
</style>
