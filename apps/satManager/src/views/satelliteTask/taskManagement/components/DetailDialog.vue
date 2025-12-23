<template>
  <Dialog
    v-model:visible="visible"
    :title="`圈次详情 - ${plan?.code || ''}`"
    :fullscreen="true"
    :before-close="handleClose"
    :show-footer="false"
    class="task-management-detail-dialog"
  >
    <div v-if="plan" class="detail-content">
      <!-- 左侧：任务信息 -->
      <div class="left-panel">
        <!-- 任务基本信息 -->
        <div class="info-card task-info-card">
          <div class="card-header">
            <h3 class="card-title">
              <i class="el-icon-info"></i>
              任务信息
            </h3>
          </div>
          <div class="compact-grid">
            <div class="info-row">
              <span class="label">任务代号</span>
              <span class="value">{{ plan.code || '-' }}</span>
            </div>
            <div class="info-row">
              <span class="label">卫星名称</span>
              <span class="value">{{ plan.satelliteName || '-' }}</span>
            </div>
            <div class="info-row">
              <span class="label">任务圈号</span>
              <span class="value">{{ plan.code || '-' }}</span>
            </div>
            <div class="info-row">
              <span class="label">圈次类型</span>
              <span class="value">
                <el-tag type="warning" v-if="plan.mergeDetail" size="small">
                  合并圈次
                </el-tag>
                <el-tag type="warning" v-if="plan.uploadFlag" size="small">
                  数据上注
                </el-tag>
                <el-tag
                  v-if="!plan.mergeDetail && !plan.uploadFlag"
                  size="small"
                >
                  普通圈次
                </el-tag>
              </span>
            </div>
            <div class="info-row">
              <span class="label">计划开始时间</span>
              <span class="value">{{ plan.scheduledStartTime || '-' }}</span>
            </div>
            <div class="info-row">
              <span class="label">计划结束时间</span>
              <span class="value">{{ plan.scheduledEndTime || '-' }}</span>
            </div>
            <div class="info-row">
              <span class="label">实际开始时间</span>
              <span class="value">{{ plan.actualStartTime || '-' }}</span>
            </div>
            <div class="info-row">
              <span class="label">实际结束时间</span>
              <span class="value">{{ plan.actualEndTime || '-' }}</span>
            </div>
            <div class="info-row">
              <span class="label">遥测接收地面站</span>
              <span class="value">{{ plan.receiveStation?.name || '-' }}</span>
            </div>
            <div class="info-row">
              <span class="label">指令发送地面站</span>
              <span class="value">{{ plan.sendStation?.name || '-' }}</span>
            </div>
            <div class="info-row">
              <span class="label">值班人员</span>
              <span class="value">
                {{ plan.caretakerUser?.nickname || '-' }}
                ({{ plan.caretakerUser?.mobile || '-' }})
              </span>
            </div>
          </div>
        </div>

        <!-- 合并圈次详情 -->
        <div class="info-card merge-info-card" v-if="plan.mergeDetail">
          <div class="card-header">
            <h3 class="card-title">
              <i class="el-icon-connection"></i>
              合并圈次详情
            </h3>
          </div>
          <div class="merge-details">
            <div
              v-for="(item, index) in parseMergeDetail(plan.mergeDetail)"
              :key="index"
              class="merge-item"
            >
              <div class="merge-item-header">
                <span>圈次 {{ index + 1 }}</span>
              </div>
              <div class="merge-item-content">
                <div class="info-row">
                  <span class="label">任务代号</span>
                  <span class="value">{{ item.code || '-' }}</span>
                </div>
                <div class="info-row">
                  <span class="label">计划开始时间</span>
                  <span class="value">
                    {{ item.scheduledStartTime || '-' }}
                  </span>
                </div>
                <div class="info-row">
                  <span class="label">计划结束时间</span>
                  <span class="value">{{ item.scheduledEndTime || '-' }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 异常和日志 -->
        <div class="info-card status-card">
          <div class="card-header">
            <h3 class="card-title">
              <i class="el-icon-warning"></i>
              状态信息
            </h3>
          </div>
          <div class="status-content">
            <div class="status-section">
              <div class="status-label">分系统异常</div>
              <div class="alert-container">
                <el-alert
                  v-if="!plan.errorLog"
                  title="暂无分系统异常"
                  type="info"
                  :closable="false"
                  size="small"
                />
                <template v-else>
                  <el-alert
                    v-for="(item, index) in errorLogList"
                    :key="index"
                    class="error-alert-item"
                    type="error"
                    :title="`${item.type}分系统`"
                    :description="`${item.description}`"
                    :closable="false"
                    size="small"
                  />
                </template>
              </div>
            </div>
            <div class="status-section">
              <div class="status-label">值班日志</div>
              <div class="alert-container">
                <el-alert
                  v-if="!plan.dutyLog"
                  title="暂无值班日志"
                  type="info"
                  :closable="false"
                  size="small"
                />
                <el-alert
                  v-else
                  type="success"
                  :title="plan.dutyLog"
                  :closable="false"
                  size="small"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧：遥测帧和指令 -->
      <div class="right-panel">
        <div class="charts-container">
          <!-- 遥测帧详情和图表 -->
          <div class="info-card frame-card">
            <div class="card-header">
              <h3 class="card-title">
                <i class="el-icon-data-line"></i>
                遥测帧详情
              </h3>
            </div>
            <div class="frame-content">
              <div class="frame-stats">
                <div class="stat-item">
                  <div class="stat-label">总帧数</div>
                  <div class="stat-value primary">
                    {{ frameQuality.summary?.totalCount || 0 }}
                  </div>
                </div>
                <div class="stat-item">
                  <div class="stat-label">正确帧</div>
                  <div class="stat-value success">
                    {{ frameQuality.summary?.rightCount || 0 }}
                  </div>
                </div>
                <div class="stat-item">
                  <div class="stat-label">异常帧</div>
                  <div class="stat-value error">
                    {{ frameQuality.summary?.errorCount || 0 }}
                  </div>
                </div>
                <div class="stat-item">
                  <div class="stat-label">帧质量</div>
                  <div class="stat-value quality">
                    {{
                      frameQuality.summary?.totalCount
                        ? (
                            (frameQuality.summary.rightCount /
                              frameQuality.summary.totalCount) *
                            100
                          ).toFixed(2)
                        : 0
                    }}%
                  </div>
                </div>
              </div>
              <RealTimeFrame
                v-if="visible && plan && satellite"
                class="frame-quality-chart"
                :plan="plan"
                :satellite-id="String(satellite.id)"
              />
            </div>
          </div>

          <!-- 指令详情 -->
          <div class="info-card instruction-card">
            <div class="card-header">
              <h3 class="card-title">
                <i class="el-icon-document"></i>
                指令详情
              </h3>
              <Button
                size="small"
                @click="instructionPickerVisible = true"
                class="add-button"
                v-if="!plan.actualEndTime && !plan.actualStartTime"
              >
                新增圈次指令
              </Button>
              <Button size="small" disabled v-else>
                {{
                  plan.actualEndTime
                    ? '圈次（已结束）'
                    : plan.actualStartTime
                      ? '圈次（已开始）'
                      : ''
                }}
              </Button>
            </div>
            <PlanInstructionTable
              :data="insList"
              @refresh-data="getPlanInstructions"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- 指令选择对话框 -->
    <Dialog
      v-model:visible="instructionPickerVisible"
      title="新增圈次指令"
      top="5vh"
      append-to-body
      width="80%"
      class="instruction-picker-dialog"
    >
      <div class="instruction-picker-content h-full">
        <InstructionPicker
          v-if="satellite"
          ref="instructionPickerRef"
          :satellite-id="String(satellite.id)"
          :is-show-ins-content="true"
          @on-ins-selected="onInsSelected"
          @on-batch-ins-selected="onBatchInsSelected"
        />
      </div>

      <template #footer>
        <Button size="small" @click="instructionPickerVisible = false">
          取消
        </Button>
        <Button type="primary" size="small" @click="handleAddInstruction">
          确认添加
        </Button>
      </template>
    </Dialog>
  </Dialog>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'

import { computed, onBeforeUnmount, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { Button, Dialog } from '@monorepo/ui'

import { queryFrameQualityData2 } from '@/api/sat-telemetry/TelemetryFrameModel'
import { telemetryPlanApi } from '@/utils/generatedRequest'

import InstructionPicker from './InstructionPicker.vue'
import PlanInstructionTable from './PlanInstructionTable.vue'
import RealTimeFrame from './RealTimeFrame.vue'

const app = useAppStore()

const visible = ref(false)
const plan = ref<any>(null)
const frameQuality = ref<{
  summary: {
    totalCount: number
    rightCount: number
    errorCount: number
  }
  detail: any[]
}>({
  summary: {
    totalCount: 0,
    rightCount: 0,
    errorCount: 0,
  },
  detail: [],
})
const insList = ref<any[]>([])
const instructionPickerVisible = ref(false)
const instructionPickerRef = ref<any>(null)

const satellite = computed(() => app.satellite)

const showDialog = (planData: any) => {
  plan.value = planData
  visible.value = true
  if (planData) {
    getFrameQuality()
    getPlanInstructions()
  }
}

const handleClose = () => {
  visible.value = false
}

const parseErrorLog = (
  errorLog: string
): Record<string, { type: string; description: string }> => {
  try {
    return JSON.parse(errorLog)
  } catch (e) {
    return {}
  }
}

const errorLogList = computed(() => {
  if (!plan.value?.errorLog) {
    return []
  }
  return Object.values(parseErrorLog(plan.value.errorLog)) as Array<{
    type: string
    description: string
  }>
})

const parseMergeDetail = (mergeDetail: string) => {
  try {
    return JSON.parse(mergeDetail)
  } catch (e) {
    return []
  }
}

/**
 * 获取遥测帧质量
 */
const getFrameQuality = async () => {
  if (!plan.value?.id || !satellite.value?.id) {
    return
  }
  try {
    const response = await queryFrameQualityData2(
      String(satellite.value.id),
      String(plan.value.id)
    )
    // queryFrameQualityDataRES 直接返回数据，需要计算统计信息
    const data = response.data
    if (data) {
      const rightCountList = data.rightCountList || []
      const wrongCountList = data.wrongCountList || []
      const emptyCountList = data.emptyCountList || []

      const totalCount =
        rightCountList.reduce((a: number, b: number) => a + b, 0) +
        wrongCountList.reduce((a: number, b: number) => a + b, 0) +
        emptyCountList.reduce((a: number, b: number) => a + b, 0)
      const rightCount = rightCountList.reduce(
        (a: number, b: number) => a + b,
        0
      )
      const errorCount = wrongCountList.reduce(
        (a: number, b: number) => a + b,
        0
      )

      frameQuality.value.summary = {
        totalCount,
        rightCount,
        errorCount,
      }
    }
  } catch (error) {
    console.error('获取遥测帧质量失败:', error)
  }
}

/**
 * 获取圈次指令列表
 */
const getPlanInstructions = async () => {
  if (!plan.value?.id || !satellite.value?.id) {
    return
  }
  try {
    const response =
      await telemetryPlanApi.telemetryPlanControllerGetTelemetryPlanIns({
        satelliteId: String(satellite.value.id),
        dataId: String(plan.value.id),
      })
    if (response.data?.status && response.data?.info) {
      insList.value = replaceSpaceAndWrap(response.data.info)
    }
  } catch (error) {
    console.error('获取圈次指令失败:', error)
  }
}

/**
 * 替换指令内容中的空格和换行
 */
const replaceSpaceAndWrap = (arr: any[]) => {
  return arr.map((item) => {
    if (item.content) {
      item.content = item.content.replace(/[ ]|[\r\n]/g, '')
    }
    return item
  })
}

/**
 * 指令选择回调
 */
const onInsSelected = async (ins: any) => {
  if (!plan.value?.id) {
    return
  }
  const planIns = {
    instructionType: ins.type,
    content: ins.content,
    instructionId: ins.id,
    description: ins.name,
    taskType: 1,
    telemetryPlanId: plan.value.id,
    satelliteId: satellite.value?.id,
  }

  console.log(planIns, 'planIns')

  await savePlanIns(planIns, ins.name)
}

const handleAddInstruction = async () => {
  if (!plan.value?.id) {
    return
  }
  const currentIns = instructionPickerRef.value?.getCurrentEvent()
  if (currentIns) {
    await onInsSelected(currentIns)
  }
}

/**
 * 批量指令选择回调
 */
const onBatchInsSelected = async (insArr: any[]) => {
  if (!plan.value?.id || !satellite.value?.id) {
    return
  }
  try {
    const batchIns = {
      satelliteId: String(satellite.value.id),
      telemetryPlanId: String(plan.value.id),
      instructionList: insArr,
    }
    const response =
      await telemetryPlanApi.telemetryPlanControllerBatchSavePlanIns(batchIns)
    if (response.data?.status) {
      ElMessage.success('批量添加成功!')
      if (instructionPickerRef.value?.resultFeedback) {
        instructionPickerRef.value.resultFeedback(true)
      }
      instructionPickerVisible.value = false
      await getPlanInstructions()
    } else {
      if (instructionPickerRef.value?.resultFeedback) {
        instructionPickerRef.value.resultFeedback(false)
      }
    }
  } catch (error) {
    console.error('批量添加指令失败:', error)
    if (instructionPickerRef.value?.resultFeedback) {
      instructionPickerRef.value.resultFeedback(false)
    }
  }
}

/**
 * 新增圈次指令
 */
const savePlanIns = async (ins: any, description: string) => {
  if (!plan.value?.id) {
    return
  }
  try {
    const response =
      await telemetryPlanApi.telemetryPlanControllerSaveOrUpdatePlanIns(ins)
    if (response.data?.status) {
      ElMessage.success(`${description}指令添加成功!`)

      instructionPickerRef.value?.cancelCurrentRow()

      await getPlanInstructions()
    }
  } catch (error) {
    console.error('添加圈次指令失败:', error)
  }
}

defineExpose({
  showDialog,
})
</script>

<style lang="scss" scoped>
:deep(.task-management-detail-dialog) {
  .el-dialog__footer {
    display: none;
  }
}

.el-dialog__body {
  height: 100%;
}

:deep(.el-dialog__header) {
  margin: 0;
  .el-dialog__title {
    color: var(--text-white);
    font-size: 18px;
    font-weight: 600;
  }

  .el-dialog__headerbtn {
    .el-dialog__close {
      color: var(--text-white);
      font-size: 20px;
      opacity: 1;
      transition: opacity 0.3s ease;

      &:hover {
        opacity: 0.8;
      }
    }
  }
}

:deep(.el-dialog__body) {
  height: calc(100vh - 80px);
  padding: 10px;
  overflow: hidden;
  background: var(--bg-page);
  display: flex;
  flex-direction: column;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
}

.detail-content {
  display: grid;
  grid-template-columns: 350px 1fr;
  gap: 10px;
  align-items: start;
  height: 100%;
  overflow: hidden;

  // 通用卡片样式
  .info-card {
    background: var(--fill-base);
    border-radius: 8px;
    padding: 16px;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
    transition: all 0.2s ease;
    border: 1px solid var(--border-lighter);

    &:hover {
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
      padding-bottom: 12px;
      border-bottom: 1px solid var(--border-lighter);

      .card-title {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 15px;
        font-weight: 600;
        color: var(--text-primary);
        margin: 0;

        i {
          font-size: 16px;
          color: var(--el-color-primary);
        }
      }

      .add-button {
        border-radius: 4px;
        padding: 6px 12px;
        font-weight: 500;
        font-size: 12px;
      }
    }
  }

  // 左右面板
  .left-panel {
    display: flex;
    flex-direction: column;
    gap: 16px;
    overflow-y: auto;
    max-height: 100%;
  }

  .right-panel {
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow: hidden;

    .charts-container {
      display: flex;
      flex-direction: column;
      gap: 10px;
      height: 100%;
      padding-right: 10px;
      padding-bottom: 10px;
      overflow: hidden;
    }
  }

  // 任务信息卡片
  .task-info-card {
    .compact-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 0;

      .info-row {
        display: grid;
        grid-template-columns: 120px 1fr;
        padding: 10px 12px;
        border-bottom: 1px solid var(--border-lighter);
        align-items: center;
        transition: background-color 0.2s ease;

        &:last-child {
          border-bottom: none;
        }

        &:hover {
          background-color: var(--fill-light);
        }

        .label {
          font-size: 13px;
          color: var(--text-placeholder);
          font-weight: 500;
          white-space: nowrap;
        }

        .value {
          font-size: 14px;
          color: var(--text-primary);
          font-weight: 500;
          word-break: break-all;
          text-align: right;

          :deep(.el-tag) {
            margin-left: 4px;
          }
        }
      }
    }
  }

  // 遥测帧卡片
  .frame-card {
    display: flex;
    flex-direction: column;
    height: 50%;
    overflow: hidden;
    flex-shrink: 0;

    .frame-content {
      display: flex;
      flex-direction: column;
      gap: 12px;
      flex: 1;
      min-height: 0;
    }

    .frame-stats {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 6px;
      flex-shrink: 0;
      padding: 8px;
      background: var(--fill-light);
      border-radius: 6px;
      border: 1px solid var(--border-lighter);

      .stat-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 6px 10px;
        background: var(--fill-base);
        border-radius: 4px;
        transition: all 0.3s ease;

        &:hover {
          background: var(--fill-darker);
          transform: translateX(2px);
        }

        .stat-label {
          font-size: 12px;
          color: var(--text-placeholder);
          font-weight: 500;
          white-space: nowrap;
        }

        .stat-value {
          font-size: 16px;
          font-weight: 700;
          line-height: 1.2;
          margin-left: 8px;

          &.primary {
            color: var(--el-color-primary);
          }

          &.success {
            color: var(--success-color);
          }

          &.error {
            color: var(--error-color);
          }

          &.quality {
            color: var(--warning-color);
          }
        }
      }
    }

    .frame-quality-chart {
      width: 100%;
      flex: 1;
      min-height: 0;
      border-radius: 8px;
      overflow: hidden;
    }
  }

  // 指令详情卡片
  .instruction-card {
    display: flex;
    flex-direction: column;
    height: 50%;
    overflow: hidden;
    flex-shrink: 0;
    min-height: 0;

    :deep(.vxe-table) {
      border-radius: 6px;
      overflow: hidden;
      border: 1px solid var(--border-lighter);
      height: 100% !important;
      min-height: 0;
    }
  }

  // 状态信息卡片
  .status-card {
    .status-content {
      display: flex;
      flex-direction: column;
      gap: 16px;

      .status-section {
        .status-label {
          font-size: 13px;
          color: var(--text-placeholder);
          font-weight: 600;
          margin-bottom: 8px;
        }

        .alert-container {
          display: flex;
          flex-direction: column;
          gap: 8px;

          .error-alert-item {
            border-radius: 6px;
            border-left: 3px solid var(--error-color);
          }
        }
      }
    }
  }

  // 合并圈次详情
  .merge-info-card {
    .merge-details {
      display: flex;
      flex-direction: column;
      gap: 12px;

      .merge-item {
        padding: 12px;
        background: var(--fill-light);
        border-radius: 8px;
        border: 1px solid var(--border-lighter);
        transition: all 0.3s ease;

        &:hover {
          border-color: var(--el-color-primary);
          box-shadow: 0 2px 8px rgba(12, 140, 233, 0.1);
        }

        .merge-item-header {
          font-size: 14px;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 10px;
          padding-bottom: 8px;
          border-bottom: 1px solid var(--border-lighter);
        }

        .merge-item-content {
          display: grid;
          grid-template-columns: 1fr;
          gap: 0;

          .info-row {
            display: grid;
            grid-template-columns: 100px 1fr;
            padding: 6px 0;
            border-bottom: 1px solid var(--border-lighter);
            align-items: center;

            &:last-child {
              border-bottom: none;
            }

            .label {
              font-size: 12px;
              color: var(--text-placeholder);
            }

            .value {
              font-size: 13px;
              color: var(--text-primary);
              text-align: right;
            }
          }
        }
      }
    }
  }
}

// 响应式设计
@media (max-width: 1400px) {
  .detail-content {
    grid-template-columns: 1fr;

    .right-panel .charts-container {
      grid-template-columns: 1fr;
      height: auto;
    }
  }

  .frame-card .frame-stats {
    grid-template-columns: repeat(2, 1fr) !important;
  }
}

@media (max-width: 768px) {
  :deep(.el-dialog) {
    width: 95% !important;
    margin: 5vh auto;
  }

  .detail-content {
    .frame-card .frame-stats {
      grid-template-columns: 1fr !important;
    }

    .task-info-card .compact-grid .info-row {
      grid-template-columns: 1fr;
      gap: 4px;

      .value {
        text-align: left;
      }
    }
  }
}

// 滚动条样式
:deep(.el-dialog__body) {
  &::-webkit-scrollbar {
    width: 8px;
  }

  &::-webkit-scrollbar-track {
    background: var(--fill-light);
    border-radius: 4px;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--border-dark);
    border-radius: 4px;

    &:hover {
      background: var(--text-placeholder);
    }
  }
}
</style>

<style lang="scss">
.instruction-picker-dialog {
  .el-dialog__body {
    height: 75vh;
  }
}
</style>
