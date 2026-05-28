<template>
  <div class="table-expand-block">
    <div class="expand-content">
      <div v-for="(plan, index) in plans" :key="index" class="plan-item">
        <div class="plan-header">
          <span class="plan-title">{{ plan.code }}圈次详情</span>
        </div>
        <div class="plan-details">
          <div class="detail-row">
            <span class="detail-label">预计开始时间:</span>
            <span class="detail-value">
              {{ plan.scheduledStartTime || '-' }}
            </span>
          </div>
          <div class="detail-row">
            <span class="detail-label">预计结束时间:</span>
            <span class="detail-value">{{ plan.scheduledEndTime || '-' }}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">遥测接收地面站:</span>
            <span class="detail-value">
              {{ plan.receiveStation?.name || '-' }}
            </span>
          </div>
          <div class="detail-row">
            <span class="detail-label">指令发送地面站:</span>
            <span class="detail-value">
              {{ plan.sendStation?.name || '-' }}
            </span>
          </div>
          <div class="detail-row progress-row">
            <span class="detail-label">圈次进度:</span>
            <div class="progress-container">
              {{ getProgressPercentage(plan) }}
              <el-progress
                :text-inside="true"
                :stroke-width="21"
                :percentage="getProgressPercentage(plan)"
                :color="percentageColors"
                class="plan-progress"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

const props = defineProps<{
  plans: any[]
}>()

const currentTime = ref<Date | null>(null)
let timer: number | null = null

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

// 定期获取当前时间
const startTimer = () => {
  timer = window.setInterval(() => {
    currentTime.value = new Date()
  }, 1000)
}

const stopTimer = () => {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
}

// 计算进度百分比
const getProgressPercentage = (plan: any): number => {
  if (!currentTime.value) {
    return 0
  }

  const { scheduledStartTime, scheduledEndTime } = plan

  // 获取当前时间与预计开始时间的时间间隔
  const currentAndStartDuration = getDuration(
    scheduledStartTime,
    currentTime.value
  )
  if (currentAndStartDuration < 0) {
    // 尚未过境
    return 0
  }

  if (getDuration(scheduledEndTime, currentTime.value) > 0) {
    // 已出境
    return 100
  }

  // 过境中
  return Number(
    (
      (currentAndStartDuration /
        getDuration(scheduledStartTime, scheduledEndTime)) *
      100
    ).toFixed(2)
  )
}

// 计算两个时间点之间的时间间隔（毫秒）
const getDuration = (startTime: string, endTime: string | Date): number => {
  const start = new Date(startTime).getTime()
  const end =
    typeof endTime === 'string'
      ? new Date(endTime).getTime()
      : endTime.getTime()
  return end - start
}

onMounted(() => {
  currentTime.value = new Date()
  startTimer()
})

onUnmounted(() => {
  stopTimer()
})
</script>

<style rel="stylesheet/scss" lang="scss">
.table-expand-block {
  padding: 16px;
  background-color: #f9f9f9;

  .expand-content {
    .plan-item {
      margin-bottom: 16px;

      &:last-child {
        margin-bottom: 0;
      }

      .plan-header {
        margin-bottom: 12px;

        .plan-title {
          font-weight: bold;
          font-size: 14px;
          color: #333;
        }
      }

      .plan-details {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 12px;

        .detail-row {
          display: flex;
          align-items: center;

          .detail-label {
            font-weight: 500;
            color: #666;
            margin-right: 8px;
            white-space: nowrap;
          }

          .detail-value {
            color: #333;
            word-break: break-all;
          }

          &.progress-row {
            grid-column: span 2;
            align-items: flex-start;

            .progress-container {
              flex: 1;

              .plan-progress {
                margin-left: 10px;
                height: 30px;
                width: 100%;
              }
            }
          }
        }
      }
    }
  }
}
</style>
