<template>
  <Dialog
    v-model:visible="visible"
    :title="`圈次详情 - ${plan?.code || ''}`"
    width="85%"
    :before-close="handleClose"
    :show-footer="false"
    class="telemetry-plan-detail-dialog"
    top="2vh"
  >
    <div
      v-if="telemetryPlan?.id"
      class="detail-content"
      v-loading="isLoading"
      element-loading-text="加载中..."
    >
      <!-- 圈次基本信息 -->
      <div class="info-container">
        <div class="info-table">
          <div class="section-title">圈次基本信息</div>
          <div class="table-row">
            <span class="row-label">圈次代号</span>
            <span
              class="row-value"
              :class="{
                primary: telemetryPlan?.code,
                empty: !telemetryPlan?.code,
              }"
            >
              {{ telemetryPlan?.code || '暂无' }}
            </span>
            <span class="row-label">所属卫星</span>
            <span
              class="row-value"
              :class="{ empty: !telemetryPlan.satelliteId }"
            >
              {{
                app.satelliteIdNameMap[telemetryPlan.satelliteId]?.cnName ||
                '暂无'
              }}
            </span>
            <span class="row-label">任务圈号</span>
            <span
              class="row-value"
              :class="{ empty: !telemetryPlan.periodNum }"
            >
              {{ telemetryPlan.periodNum || '暂无' }}
            </span>
            <span class="row-label">圈次类型</span>
            <span class="row-value">
              <el-tag
                type="warning"
                v-if="telemetryPlan.mergeDetail"
                size="small"
              >
                合并圈次
              </el-tag>
              <el-tag
                type="warning"
                v-if="telemetryPlan.uploadFlag"
                size="small"
              >
                数据上注
              </el-tag>
              <el-tag
                v-if="!telemetryPlan.mergeDetail && !telemetryPlan.uploadFlag"
                size="small"
              >
                普通圈次
              </el-tag>
            </span>
          </div>
          <div class="table-row">
            <span class="row-label">计划开始时间</span>
            <span
              class="row-value"
              :class="{ empty: !telemetryPlan.scheduledStartTime }"
            >
              {{ telemetryPlan.scheduledStartTime || '暂无' }}
            </span>
            <span class="row-label">计划结束时间</span>
            <span
              class="row-value"
              :class="{ empty: !telemetryPlan.scheduledEndTime }"
            >
              {{ telemetryPlan.scheduledEndTime || '暂无' }}
            </span>
            <span class="row-label">实际开始时间</span>
            <span
              class="row-value"
              :class="{ empty: !telemetryPlan.actualStartTime }"
            >
              {{ telemetryPlan.actualStartTime || '无' }}
            </span>
            <span class="row-label">实际结束时间</span>
            <span
              class="row-value"
              :class="{ empty: !telemetryPlan.actualEndTime }"
            >
              {{ telemetryPlan.actualEndTime || '无' }}
            </span>
          </div>
          <div class="table-row">
            <span class="row-label">遥测接收地面站</span>
            <span
              class="row-value"
              :class="{ empty: !telemetryPlan.receiveStationId }"
            >
              {{
                taskManageStore.stationIdMap[telemetryPlan.receiveStationId]
                  ?.name || telemetryPlan.receiveStationId
              }}
            </span>
            <span class="row-label">指令发送地面站</span>
            <span
              class="row-value"
              :class="{ empty: !telemetryPlan.sendStationId }"
            >
              {{
                taskManageStore.stationIdMap[telemetryPlan.sendStationId]
                  ?.name || telemetryPlan.receiveStationId
              }}
            </span>
            <span class="row-label">最高仰角</span>
            <span class="row-value">
              {{
                telemetryPlan.maxElevation
                  ? telemetryPlan.maxElevation + '°'
                  : '暂无'
              }}
            </span>
            <span class="row-label">最低仰角</span>
            <span class="row-value">
              {{
                telemetryPlan.minElevation
                  ? telemetryPlan.minElevation + '°'
                  : '暂无'
              }}
            </span>
          </div>
          <div class="table-row">
            <span class="row-label">值班人员</span>
            <span
              class="row-value"
              :class="{ empty: !telemetryPlan.caretakerUserId }"
            >
              {{ telemetryPlan.caretakerUserId || '未设定' }}
            </span>
            <span class="row-label"></span>
            <span class="row-value"></span>
            <span class="row-label"></span>
            <span class="row-value"></span>
          </div>
        </div>
      </div>

      <!-- 合并圈次详情 -->
      <template v-if="plan.mergeDetail">
        <div class="info-container">
          <div class="info-table">
            <div class="section-title">合并圈次详情</div>
            <template
              v-for="(item, index) in parseMergeDetail(plan.mergeDetail)"
              :key="index"
            >
              <div class="table-row">
                <span class="row-label">圈次 {{ index + 1 }} - 任务代号</span>
                <span class="row-value" :class="{ empty: !item.code }">
                  {{ item.code || '暂无' }}
                </span>
                <span class="row-label">计划开始时间</span>
                <span
                  class="row-value"
                  :class="{ empty: !item.scheduledStartTime }"
                >
                  {{ item.scheduledStartTime || '暂无' }}
                </span>
                <span class="row-label">计划结束时间</span>
                <span
                  class="row-value"
                  :class="{ empty: !item.scheduledEndTime }"
                >
                  {{ item.scheduledEndTime || '暂无' }}
                </span>
                <span class="row-label"></span>
                <span class="row-value"></span>
              </div>
            </template>
          </div>
        </div>
      </template>

      <!-- 任务描述和值班日志 -->
      <div v-if="plan.description || plan.dutyLog" class="text-info">
        <div v-if="plan.description" class="text-item">
          <span class="text-label">任务描述</span>
          <div class="text-content">{{ plan.description }}</div>
        </div>
        <div v-if="plan.dutyLog" class="text-item">
          <span class="text-label">值班日志</span>
          <div class="text-content">{{ plan.dutyLog }}</div>
        </div>
      </div>

      <!-- 任务指令 -->
      <div v-if="instructionList?.length" class="instruction-table">
        <div class="table-title">任务指令</div>
        <vxe-table
          :data="instructionList"
          empty-text="暂无数据"
          size="small"
          :border="true"
          show-overflow="tooltip"
        >
          <vxe-column type="seq" title="序号" width="80" align="center" />
          <vxe-column
            field="description"
            title="指令名称"
            align="left"
            min-width="180"
          />
          <vxe-column
            field="content"
            title="指令内容"
            align="left"
            min-width="300"
          />
        </vxe-table>
      </div>
    </div>

    <div v-else>
      <Empty />
    </div>
  </Dialog>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'
import { useTaskManageStore } from '@satManager/store/modules/taskManage'

import { computed, ref } from 'vue'

import { Dialog, Empty } from '@monorepo/ui'


import { imagingTaskApi, telemetryPlanApi } from '@/utils/generatedRequest'

const app = useAppStore()

const taskManageStore = useTaskManageStore()

const visible = ref(false)
const isLoading = ref(false)
const plan = ref<any>(null)
const instructionList = ref<any[]>([])

const satellite = computed(() => app.satellite)

/**
 * 解析合并圈次详情
 */
const parseMergeDetail = (mergeDetail: string) => {
  try {
    return JSON.parse(mergeDetail)
  } catch (e) {
    return []
  }
}

/**
 * 获取圈次指令列表
 */
const getPlanInstructions = async () => {
  if (!plan.value?.id || !satellite.value?.id) {
    instructionList.value = []
    return
  }
  try {
    const response =
      await telemetryPlanApi.telemetryPlanControllerGetTelemetryPlanIns({
        satelliteId: String(satellite.value.id),
        dataId: String(plan.value.id),
      })
    if (response.data?.status && response.data?.info) {
      instructionList.value = replaceSpaceAndWrap(response.data.info)
    } else {
      instructionList.value = []
    }
  } catch (error) {
    console.error('获取圈次指令失败:', error)
    instructionList.value = []
  }
}

/**
 * 获取成像任务指令列表
 */
const telemetryPlan = ref<any>({
  code: '', // 圈次代号
  receiveStationId: '', // 遥测接收地面站ID
  sendStationId: '', // 指令发送地面站ID
  scheduledStartTime: ' ', // 计划开始时间
  scheduledEndTime: '', // 计划结束时间
  actualStartTime: '', // 实际开始时间
  actualEndTime: '', // 实际结束时间
  maxElevation: '', // 最高仰角
  minElevation: '', // 最低仰角
  caretakerUserId: '', // 值班人员ID
  updateTime: ' ', // 更新时间
  satelliteId: '', // 卫星ID
  isAutoAdd: false,
  isTest: false, // 是否测试
  status: 1, // 状态
  planType: '', // 圈次类型
  errorLog: '', // 错误日志
  uploadFlag: false, // 是否上传
  periodNum: '', // 任务圈号
  hasError: false, // 是否错误
  taskType: '', // 任务类型
})
const getImagingTaskInstructions = async () => {
  if (!plan.value?.id || !satellite.value?.id) {
    instructionList.value = []
    return
  }
  try {
    const response = await imagingTaskApi.imagingTaskControllerShowDetail(
      String(plan.value.id)
    )
    if (response.data?.status && response.data?.info) {
      // @ts-ignore
      instructionList.value = response.data.info.insList

      // @ts-ignore
      telemetryPlan.value = response.data.info.telemetryPlan
    } else {
      instructionList.value = []
      telemetryPlan.value = {}
    }
  } catch (error) {
    console.error('获取成像任务指令失败:', error)
    instructionList.value = []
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
 * 显示对话框
 */
const showDialog = async (planData: any) => {
  plan.value = planData
  visible.value = true
  isLoading.value = true
  if (planData) {
    await getPlanInstructions()
    await getImagingTaskInstructions()
  }
  isLoading.value = false
}

const handleClose = () => {
  visible.value = false
}

defineExpose({
  showDialog,
})
</script>

<style lang="scss" scoped>
:deep(.el-dialog) {
  margin-top: 2vh !important;
}

:deep(.el-dialog__body) {
  max-height: 92vh;
  padding: 16px 20px;
  overflow-y: auto;
  background: var(--bg-page);
}

.detail-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 100%;
}

/* 信息容器 - 主表格和图表并排 */
.info-container {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 16px;
  align-items: start;
  margin-bottom: 0;

  @media (max-width: 1400px) {
    grid-template-columns: 1fr;
  }
}

/* 统一的信息表格 - 所有信息集中在一个表格 */
.info-table {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--border-dark);
  border-radius: 4px;
  overflow: hidden;
  background: var(--bg-page);
}

/* 分组标题 */
.section-title {
  padding: 7px 8px;
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
  background: var(--fill-dark);
  border-bottom: 1px solid var(--border-dark);
  margin: 0;
  position: relative;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 4px;
    background: var(--bg-page);
  }
}

.table-row {
  display: grid;
  grid-template-columns: 100px 1fr 100px 1fr 100px 1fr 100px 1fr;
  min-height: 38px;
  border-bottom: 1px solid var(--border-dark);
  align-items: center;
  transition: background-color 0.15s ease;

  &:last-child {
    border-bottom: none;
  }

  &:hover {
    background: var(--fill-light);
  }

  .row-label {
    padding: 10px 10px;
    font-size: 13px;
    color: var(--text-regular);
    font-weight: 500;
    background: var(--fill-dark);
    border-right: 1px solid var(--border-dark);
    text-align: right;
    white-space: nowrap;

    &:empty {
      background: transparent;
      border-right: none;
    }
  }

  .row-value {
    padding: 10px 10px;
    font-size: 13px;
    color: var(--text-primary);
    word-break: break-all;
    line-height: 1.5;
    border-right: 1px solid var(--border-dark);

    &:last-child {
      border-right: none;
    }

    &:empty {
      background: transparent;
      border-right: none;
    }

    &.primary {
      color: var(--el-color-primary);
      font-weight: 600;
    }

    &.success {
      color: var(--success-color);
      font-weight: 600;
    }

    &.error {
      color: var(--error-color);
      font-weight: 600;
    }

    &.empty {
      color: var(--text-placeholder);
      font-style: italic;
    }
  }
}

/* 文本信息 */
.text-info {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 12px;
  background: var(--fill-base);
  border: 1px solid var(--border-dark);
  border-radius: 4px;

  .text-item {
    display: flex;
    flex-direction: column;
    gap: 8px;

    .text-label {
      font-size: 13px;
      font-weight: 600;
      color: var(--text-regular);
    }

    .text-content {
      font-size: 13px;
      color: var(--text-primary);
      line-height: 1.6;
      padding: 10px 12px;
      background: var(--fill-light);
      border-radius: 4px;
      border: 1px solid var(--border-dark);
      word-break: break-all;
    }
  }
}

/* 任务指令表格 */
.instruction-table {
  padding: 12px;
  background: var(--fill-base);
  border: 1px solid var(--border-dark);
  border-radius: 4px;

  .table-title {
    font-size: 14px;
    font-weight: 600;
    color: var(--text-primary);
    margin-bottom: 12px;
  }

  :deep(.vxe-table) {
    font-size: 13px;
    border: 1px solid var(--border-dark);
    border-radius: 4px;
    overflow: hidden;

    .vxe-header--column {
      background: var(--fill-light);
      font-weight: 600;
      color: var(--text-primary);
      padding: 10px 12px;
      font-size: 13px;
      border-bottom: 1px solid var(--border-dark);
    }

    .vxe-body--row {
      transition: background-color 0.15s ease;

      &:hover {
        background: var(--fill-light);
      }

      .vxe-body--column {
        padding: 10px 12px;
        font-size: 13px;
        color: var(--text-primary);
      }
    }
  }
}

/* 滚动条样式 */
:deep(.el-dialog__body) {
  &::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }

  &::-webkit-scrollbar-track {
    background: var(--fill-light);
    border-radius: 4px;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--border-dark);
    border-radius: 4px;
    transition: background 0.2s ease;

    &:hover {
      background: var(--text-placeholder);
    }
  }
}
</style>
