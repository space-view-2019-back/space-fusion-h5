<template>
  <div class="telemetry-plan-table-container" ref="tableContainer">
    <vxe-table
      :data="tableData"
      :height="tableHeight"
      show-overflow
      :row-config="{ isHover: true, useKey: true, keyField: 'id' }"
      :scroll-y="{ enabled: true, gt: 20 }"
      :scroll-x="{ enabled: true }"
      align="center"
      border="none"
      :row-class-name="({ row }: any) => markPassingTask({ row })"
    >
      <vxe-column type="seq" title="序号" width="55" />

      <vxe-column title="圈次类型" width="100">
        <template #default="{ row }">
          <Button type="warning" v-if="row.mergeDetail" size="small">
            合并圈次
          </Button>
          <Button type="warning" v-if="row.uploadFlag" size="small">
            数据上注
          </Button>
          <Button v-if="!row.mergeDetail && !row.uploadFlag" size="small">
            普通圈次
          </Button>
        </template>
      </vxe-column>

      <vxe-column field="code" title="任务代号" width="150" />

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
            :percentage="getProgressPercentage(row, app.systemTime)"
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
      <vxe-column title="指令数量" field="insCount" width="80">
        <template #default="{ row }">
          <Button
            :type="row.insCount > 0 ? 'primary' : 'default'"
            link
            class="cursor-auto!"
          >
            {{ row.insCount }}
          </Button>
        </template>
      </vxe-column>

      <vxe-column title="圈次详情" width="140">
        <template #default="{ row }">
          <div
            class="flex items-center justify-center"
            v-if="row.errorLog || row.dutyLog"
          >
            <span>异常</span>
            <el-badge
              v-if="row.errorLog"
              :value="
                row.errorLog ? Object.keys(JSON.parse(row.errorLog)).length : 0
              "
              class="h-[13px] w-[13px]"
            />
            <span v-else class="ml-[2px]">-</span>
            <span>日志</span>
            <el-badge
              type="success"
              v-if="row.dutyLog"
              :value="row.dutyLog ? 1 : 0"
              class="h-[13px] w-[13px]"
            />
            <span v-else class="ml-[2px]">-</span>
          </div>

          <span v-else>-</span>
        </template>
      </vxe-column>

      <vxe-column title="操作" width="320" fixed="right" align="center">
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            <Button
              type="primary"
              link
              @click="handleManualEndPlan(row)"
              v-auth="['圈次出境', route, app.satellite?.id]"
              :loading="manualEndPlanLoadingIds.has(row.id)"
            >
              圈次出境
            </Button>
            <Button
              v-if="row.actualStartTime && !row.actualEndTime"
              type="danger"
              link
              @click="handleStop(row)"
              :loading="stopLoadingIds.has(row.id)"
              v-auth="['手动出境', route]"
            >
              停止
            </Button>
            <Button type="primary" link @click="showDetailDialog(row)">
              查看详情
            </Button>
            <Button
              type="primary"
              link
              @click="editTelemetryPlan(row)"
              v-auth="['编辑测控任务', route, app.satellite?.id]"
              class="!ml-[5px]"
            >
              管理
            </Button>
            <Button
              type="primary"
              link
              @click="showLogDialog(row)"
              class="ml-[5px]!"
              v-auth="['测控任务日志', route, app.satellite?.id]"
            >
              日志
            </Button>
            <!-- v-auth="['删除测控任务', route, app.satellite?.id]" -->
            <Button
              type="danger"
              link
              @click="emit('delete', row)"
              class="ml-[5px]!"
            >
              删除
            </Button>
          </div>
        </template>
      </vxe-column>
    </vxe-table>
  </div>
  <DetailDialog ref="detailDialog" />
  <LogDetailDialog
    ref="logDetailDialog"
    @success="handleSuccess"
    type="telemetryPlan"
  />
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'
import { useTaskManageStore } from '@satManager/store/modules/taskManage'
import { useElementSize } from '@vueuse/core'
import dayjs from 'dayjs'

import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage, ElMessageBox } from 'element-plus'

import { Button, Tag, Tooltip } from '@monorepo/ui'

import {
  AlnesOrbitCalcApi,
  alnesOrbitCtlApi,
  orbitApi,
  tcpServiceApi,
} from '@/utils/generatedRequest'
import { useProgressPercentage } from '@/utils/globalFunction'

import DetailDialog from './DetailDialog.vue'
import LogDetailDialog from './LogDetailDialog.vue'

const taskManageStore = useTaskManageStore()

const route = useRoute()

const app = useAppStore()

let timer2: number | null = null
const getSystemTime = async () => {
  await app.getSystemTime()
  taskManageStore.setSystemTime(app.systemTime)
}

let tableUpdateTimer: number | null = null
onMounted(() => {
  timer2 && clearInterval(timer2)
  getSystemTime()
  timer2 = setInterval(() => {
    getSystemTime()
  }, 1000)

  tableUpdateTimer && clearInterval(tableUpdateTimer)
  tableUpdateTimer = setInterval(() => {
    emit('success')
  }, 5000)
})

const props = defineProps<{
  tableData: any[]
  loading: boolean
  pageSize?: number
  total?: number
  currentPage?: number
}>()

const emit = defineEmits([
  'detail',
  'edit',
  'delete',
  'page-change',
  'success',
  'refresh',
])

// 标明正过境圈次
const markPassingTask = ({ row }: any): string | undefined => {
  if (row.actualStartTime && !row.actualEndTime) {
    return 'passing-task'
  }
  return undefined
}

const tableContainer = ref<HTMLElement | null>(null)
const detailDialog = ref()
const logDetailDialog = ref()
const { height } = useElementSize(tableContainer)

watch(height, (newVal) => {
  if (!newVal) return
  taskManageStore.setTableHeight(newVal)
})

const tableHeight = computed(() => {
  return taskManageStore.tableHeight
})

// 事件处理
const showDetailDialog = (row: any) => {
  detailDialog.value.showDialog(row)
}

const editTelemetryPlan = (row: any) => {
  emit('edit', row)
}

const showLogDialog = (row: any) => {
  logDetailDialog.value.showDialog(row)
}

const handleSuccess = () => {
  emit('refresh')
}

let timer: number | null = null
// const useProgressPercentage = (): any => {
//   // 计算进度百分比
//   const getProgressPercentage = (row: any): number => {
//     let plan = row

//     if (row.mergeDetail) {
//       plan = JSON.parse(row.mergeDetail)
//       if (Array.isArray(plan)) {
//         plan = plan[0]
//       }
//     }

//     const currentTime = new Date(taskManageStore.systemTime)
//     const {
//       scheduledEndTime,
//       actualEndTime,
//       scheduledStartTime,
//       actualStartTime,
//     } = plan

//     if (!actualStartTime) {
//       return 0
//     }

//     if (actualEndTime) {
//       return 100
//     }

//     if (
//       scheduledEndTime &&
//       dayjs(currentTime).isAfter(dayjs(scheduledEndTime))
//     ) {
//       return 100
//     }

//     if (scheduledEndTime && scheduledStartTime) {
//       const actualStart = dayjs(actualStartTime)
//       const scheduledEnd = dayjs(scheduledEndTime)
//       const current = dayjs(currentTime)

//       const elapsedTime = current.diff(actualStart, 'millisecond')
//       const expectedTime = scheduledEnd.diff(actualStart, 'millisecond')

//       if (expectedTime <= 0) {
//         return 100
//       }

//       const progress = (elapsedTime / expectedTime) * 100
//       return Math.min(progress, 100) > 0
//         ? Number(Math.min(progress, 100).toFixed(2))
//         : 0
//     }

//     return 0
//   }

//   const percentageColors = [
//     {
//       color: '#5cb87a',
//       percentage: 60,
//     },
//     {
//       color: '#e6a23c',
//       percentage: 80,
//     },
//     {
//       color: '#f56c6c',
//       percentage: 100,
//     },
//   ]

//   return {
//     getProgressPercentage,
//     percentageColors,
//   }
// }

const { percentageColors, getProgressPercentage } = useProgressPercentage()

// 圈次出境 loading 状态管理
const manualEndPlanLoadingIds = ref(new Set<string>())

// 手动触发圈次出境
const handleManualEndPlan = async (row: any) => {
  try {
    await ElMessageBox.confirm('确定要手动触发圈次出境吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
    manualEndPlanLoadingIds.value.add(row.id)
    const res = await AlnesOrbitCalcApi.alnesOrbitCalcControllerManualEndPlan({
      satelliteId: app.satellite?.id || '',
      telemetryPlanId: row.id,
    })
    if (res.data?.status) {
      ElMessage.success('圈次出境操作成功')
    }
  } finally {
    manualEndPlanLoadingIds.value.delete(row.id)
  }
}

// 停止接收 loading 状态管理
const stopLoadingIds = ref(new Set<string>())

// 手动停止接收（圈次出境）
const handleStop = async (row: any) => {
  try {
    await ElMessageBox.confirm('确定要停止当前接收吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
    stopLoadingIds.value.add(row.id)
    const res = await tcpServiceApi.tcpServiceControllerManualReceiveEndPlan({
      satelliteId: row.satelliteId || app.satellite?.id || '',
    })
    if (res.data?.status) {
      ElMessage.success('停止操作成功')
      emit('success')
    }
  } finally {
    stopLoadingIds.value.delete(row.id)
  }
}

// const { getProgressPercentage, percentageColors } = useProgressPercentage()

onBeforeUnmount(() => {
  timer && clearInterval(timer)
  timer = null
  tableUpdateTimer && clearInterval(tableUpdateTimer)
  tableUpdateTimer = null
  timer2 && clearInterval(timer2)
  timer2 = null
})
</script>

<style lang="scss" scoped>
.telemetry-plan-table-container {
  height: calc(100% - 30px);

  :deep(.vxe-cell) {
    font-size: var(--text-12);
  }

  .vxe-table {
    .vxe-body--row {
      .vxe-body--column {
        padding: 0 !important;
      }
    }
  }

  /* 标明正过境圈次 */
  :deep(.passing-task) {
    $borderWidth: 1px;
    $animationDuration: 2s;

    position: relative;
    isolation: isolate;
    clip-path: inset(0);

    .vxe-body--column {
      border: none;
      background: var(--warning-color-8) !important;
      // 数据接收动画 - 脉冲效果
    }
  }

  // 脉冲动画 - 模拟数据接收的活跃状态
  @keyframes dataReceivePulse {
    0%,
    100% {
      background: var(--warning-color-8) !important;
    }
    50% {
      background: var(--warning-color-7) !important;
    }
  }

  // 流动光波动画 - 使用背景位置动画，不影响布局
  @keyframes dataFlowWave {
    0% {
      background-position: -100% 0;
    }
    100% {
      background-position: 100% 0;
    }
  }

  // 数据点闪烁动画 - 表示数据接收状态
  @keyframes dataPointBlink {
    0%,
    100% {
      opacity: 1;
      transform: translateY(-50%) scale(1);
    }
    50% {
      opacity: 0.5;
      transform: translateY(-50%) scale(1.2);
    }
  }

  .pagination-container {
    padding-top: 10px;
  }
}
</style>
