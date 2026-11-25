<template>
  <el-dialog
    title="数据详情"
    v-model="visible"
    width="1200px"
    top="8vh"
    append-to-body
    destroy-on-close
    @close="onClose"
    class="data-detail-dialog"
  >
    <div class="detail-container" v-if="taskData">
      <!-- 顶部概览区域 -->
      <div class="overview-section">
        <div class="header-row">
          <div class="title-info">
            <span class="data-name">
              {{ taskData.name }}
            </span>
            <el-tag
              class="status-tag"
              :style="{
                color: getHandleStatusColor(taskData.status),
                borderColor: getHandleStatusColor(taskData.status),
                backgroundColor: 'transparent',
              }"
              effect="plain"
            >
              {{ getHandleStatusLabel(taskData.status) }}
            </el-tag>
          </div>
          <div class="type-info">
            <span class="label">数据类型：</span>
            <span class="value">
              {{ dataTypeMap.get(taskData.type) || taskData.type }}
            </span>
          </div>
        </div>

        {{ console.log('taskData', taskData) }}

        <div class="info-grid">
          <div class="info-item">
            <span class="label">数据大小</span>
            <span class="value">{{ convertFileSize(taskData.size) }}</span>
          </div>
          <div class="info-item">
            <span class="label">数据位置</span>
            <span class="value">{{ getFilePathLabel(taskData.pathType) }}</span>
          </div>
          <div class="info-item">
            <span class="label">入库时间</span>
            <span class="value">{{ taskData.insertTime }}</span>
          </div>
          <div class="info-item">
            <span class="label">最近处理时间</span>
            <span class="value">{{ taskData.updateTime }}</span>
          </div>
          <div class="info-item">
            <span class="label">文件存活状态</span>
            <span class="value">
              {{ taskData.isDeleted ? '已删除' : '存在' }}
            </span>
          </div>
          <div class="info-item">
            <span class="label">处理状态描述</span>
            <span class="value" :title="taskData.statusDesc">
              {{ taskData.statusDesc || '无' }}
            </span>
          </div>
        </div>

        <div class="info-row full-width" v-if="taskData.path">
          <span class="label">数据路径</span>
          <span class="value">{{ taskData.path }}</span>
        </div>

        <!-- 任务信息卡片 -->
        <div class="condition-card" v-if="taskInfo.task">
          <div class="card-title">任务信息</div>
          <div class="info-grid no-bg">
            <div class="info-item">
              <span class="label">任务类型</span>
              <span class="value">
                {{ getTaskTypeLabel(taskData.taskType) }}
              </span>
            </div>
            <div class="info-item">
              <span class="label">任务代号</span>
              <span class="value">{{ taskInfo.task.code }}</span>
            </div>
            <div class="info-item">
              <span class="label">地面站</span>
              <span class="value">
                {{ (taskInfo.station && taskInfo.station.name) || '-' }}
              </span>
            </div>
            <div class="info-item">
              <span class="label">预计开始时间</span>
              <span class="value">{{ taskInfo.task.scheduledStartTime }}</span>
            </div>
            <div class="info-item">
              <span class="label">预计结束时间</span>
              <span class="value">{{ taskInfo.task.scheduledEndTime }}</span>
            </div>
            <div class="info-item">
              <span class="label">实际开始时间</span>
              <span class="value">
                {{ taskInfo.task.actualStartTime || '-' }}
              </span>
            </div>
            <div class="info-item">
              <span class="label">实际结束时间</span>
              <span class="value">
                {{ taskInfo.task.actualEndTime || '-' }}
              </span>
            </div>
            <div class="info-item full-width" v-if="taskInfo.task.description">
              <span class="label">任务描述</span>
              <span class="value">{{ taskInfo.task.description }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- <div class="table-section">
        <div class="section-header">
          <div class="title-wrapper">
            <span class="title-text">处理记录</span>
            <span class="count-badge" v-if="handleLogTable.data">
              {{ handleLogTable.data.length }}
            </span>
          </div>
        </div>

        <div class="table-wrapper">
          <vxe-table
            height="100%"
            :data="handleLogTable.data"
            show-overflow="tooltip"
            :row-config="{ height: 160, isHover: true }"
            :loading="handleLogTable.loading"
            border
            size="medium"
            align="center"
          >
            <vxe-column title="序号" type="seq" width="60" />
            <vxe-column title="处理类型" width="120">
              <template #default="{ row }">
                <el-tag effect="plain">
                  {{ getHandleConfigName(row.handleConfig) }}
                </el-tag>
              </template>
            </vxe-column>
            <vxe-column title="处理配置" width="100">
              <template #default="{ row }">
                <el-button
                  link
                  type="primary"
                  @click="openHandleConfigDisplayDialog(row.handleConfig)"
                >
                  查看配置
                </el-button>
              </template>
            </vxe-column>
            <vxe-column title="处理状态" align="left" min-width="500">
              <template #default="{ row }">
                <div class="steps-container">
                  <el-steps :active="0" align-center>
                    <el-step
                      v-for="(config, index) in row.childrenData"
                      :key="index"
                      :status="config.status"
                      :title="config.title"
                    >
                      <template #description>
                        <div
                          class="step-desc"
                          v-html="getStepDescription(config)"
                        ></div>
                      </template>
                    </el-step>
                  </el-steps>
                </div>
              </template>
            </vxe-column>
            <vxe-column title="处理人员" width="120">
              <template #default="{ row }">
                {{ row.operateUser }}
              </template>
            </vxe-column>
          </vxe-table>
        </div>
      </div> -->
    </div>

    <HandleConfigDisplayDialog ref="handleConfigDisplayDialogRef" />
  </el-dialog>
</template>

<script setup lang="ts">
import { onBeforeUnmount, reactive, ref } from 'vue'

import {
  ElButton,
  ElDialog,
  ElMessage,
  ElStep,
  ElSteps,
  ElTag,
} from 'element-plus'

import TaskDataModel from '@/api/sat-basic/TaskDataModel'

import {
  getFilePathLabel,
  getHandleStatusColor,
  getHandleStatusLabel,
  getTaskTypeLabel,
} from '../constants'
import HandleConfigDisplayDialog from './HandleConfigDisplayDialog.vue'

const visible = ref(false)
const taskData = ref<any>(null)
const taskInfo = reactive<any>({
  task: null,
  station: null,
})
const handleLogTable = reactive<{
  data: any[]
  loading: boolean
}>({
  data: [],
  loading: false,
})
const dataTypeMap = ref<Map<number, string>>(new Map())

const handleConfigDisplayDialogRef = ref<any>(null)
let pollTimer: any = null

const convertFileSize = (size: number) => {
  if (!size) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  let index = 0
  while (size >= 1024 && index < units.length - 1) {
    size /= 1024
    index++
  }

  if (typeof size !== 'number') {
    return '-'
  }

  return size.toFixed(2) + ' ' + units[index]
}

const open = async (data: any, map: Map<number, string>) => {
  taskData.value = data
  dataTypeMap.value = map
  taskInfo.task =
    taskData.value.telemetryPlan || taskData.value.dataTransmissionTask
  if (taskInfo.task) {
    taskInfo.station = taskInfo.task.receiveStation || taskInfo.task.station
  }
  handleLogTable.data = []
  visible.value = true
  // await getHistoryLog()
  startPolling()
}

const getHistoryLog = async () => {
  if (!taskData.value) return
  try {
    const res = await TaskDataModel.getHistoryLog(taskData.value.id)
    if (res.status) {
      handleLogTable.data = Array.isArray(res.info) ? res.info : []
    }
  } catch (e) {
    console.error(e)
  }
}

const startPolling = () => {
  stopPolling()
  pollTimer = setInterval(async () => {
    if (visible.value) {
      // await getHistoryLog()
    } else {
      stopPolling()
    }
  }, 5000)
}

const stopPolling = () => {
  if (pollTimer) {
    clearInterval(pollTimer)
    pollTimer = null
  }
}

const onClose = () => {
  stopPolling()
}

onBeforeUnmount(() => {
  stopPolling()
})

const openHandleConfigDisplayDialog = (handleConfig: string) => {
  if (!handleConfig) {
    ElMessage.error('对应任务数据处理配置不存在！')
    return
  }
  try {
    const config = JSON.parse(handleConfig)
    if (!config.options) {
      ElMessage.error('对应任务数据处理配置异常！')
      return
    }
    handleConfigDisplayDialogRef.value?.open(config.options)
  } catch (e) {
    console.error(e)
    ElMessage.error('配置解析失败')
  }
}

const getHandleConfigName = (jsonStr: string) => {
  try {
    return JSON.parse(jsonStr).name
  } catch (e) {
    return ''
  }
}

const getStepDescription = (step: any) => {
  const description = step.description || ''
  if (!step.updateTime) {
    return description
  }
  // Use smaller font for time
  return `<span class="time">${step.updateTime}</span><br/>${description}`
}

defineExpose({
  open,
})
</script>

<style scoped lang="scss">
.detail-container {
  height: 55vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  gap: 20px;

  .overview-section {
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 4px;

    .header-row {
      display: flex;
      justify-content: space-between;
      align-items: center;

      .title-info {
        display: flex;
        align-items: center;
        gap: 12px;

        .data-name {
          font-size: 20px;
          font-weight: 600;
          color: var(--el-text-color-primary);
        }

        .status-tag {
          padding: 0 12px;
          height: 24px;
          line-height: 24px;
        }
      }

      .type-info {
        font-size: 14px;

        .label {
          color: var(--el-text-color-secondary);
        }
        .value {
          color: var(--el-text-color-primary);
          font-weight: 500;
        }
      }
    }

    .info-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
      padding: 16px;
      background-color: var(--el-fill-color-lighter);
      border-radius: 8px;

      &.no-bg {
        background-color: transparent;
        padding: 0;
      }

      .info-item {
        display: flex;
        flex-direction: column;
        gap: 6px;

        &.full-width {
          grid-column: 1 / -1;
        }

        .label {
          font-size: 12px;
          color: var(--el-text-color-secondary);
        }
        .value {
          font-size: 14px;
          color: var(--el-text-color-primary);
          font-weight: 500;
          font-family:
            ui-monospace, 'SFMono-Regular', Menlo, Monaco, Consolas, monospace;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
      }
    }

    .info-row {
      display: flex;
      gap: 12px;
      font-size: 14px;
      padding: 0 8px;
      align-items: center;

      .label {
        color: var(--el-text-color-secondary);
        white-space: nowrap;
      }
      .value {
        color: var(--el-text-color-regular);
      }
    }

    .condition-card {
      border: 1px solid var(--el-border-color-lighter);
      border-radius: 8px;
      padding: 12px 16px;

      .card-title {
        font-size: 13px;
        font-weight: 600;
        color: var(--el-text-color-regular);
        margin-bottom: 12px;
      }
    }
  }

  .table-section {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;

    .section-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;

      .title-wrapper {
        display: flex;
        align-items: center;
        gap: 8px;

        .title-text {
          font-size: 16px;
          font-weight: 600;
          color: var(--el-text-color-primary);
        }

        .count-badge {
          background-color: var(--el-fill-color-darker);
          color: var(--el-text-color-secondary);
          padding: 2px 8px;
          border-radius: 10px;
          font-size: 12px;
        }
      }
    }

    .table-wrapper {
      flex: 1;
      overflow: hidden;
      border-radius: 8px;
      border: 1px solid var(--el-border-color-lighter);
    }
  }
}

.steps-container {
  padding: 10px 0;
  width: 100%;
  overflow: hidden;
}

:deep(.el-steps) {
  overflow-y: hidden;
  overflow-x: auto;
  padding-bottom: 8px;

  &::-webkit-scrollbar {
    height: 6px;
  }

  &::-webkit-scrollbar-thumb {
    background-color: #dcdfe6;
    border-radius: 3px;

    &:hover {
      background-color: #c0c4cc;
    }
  }

  &::-webkit-scrollbar-track {
    background-color: transparent;
  }

  .el-step {
    min-width: 220px;

    .el-step__title {
      font-size: 14px;
      font-weight: 500;
      margin-bottom: 4px;
    }

    .el-step__description {
      font-size: 12px;
      line-height: 1.5;
      color: #606266;
      padding-right: 10px;

      .step-desc {
        display: inline-block;
        width: 100%;
        word-break: break-all;

        :deep(.time) {
          color: #909399;
          font-size: 12px;
          margin-bottom: 2px;
          display: inline-block;
        }
      }
    }
  }
}
</style>

<style lang="scss">
.data-detail-dialog {
  border-radius: 12px;
  overflow: hidden;

  .el-dialog__header {
    margin-right: 0;
    border-bottom: 1px solid var(--el-border-color-lighter);

    .el-dialog__title {
      font-weight: 600;
    }
  }

  .el-dialog__body {
    padding: 12px;
    background-color: var(--el-bg-color);
  }
}
</style>
