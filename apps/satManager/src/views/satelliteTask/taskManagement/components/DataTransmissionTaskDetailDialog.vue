<template>
  <Dialog
    v-model:visible="visible"
    title="任务详情"
    width="85%"
    :before-close="handleClose"
    :show-footer="false"
    class="detail-dialog"
    top="5vh"
  >
    <div
      v-if="task"
      class="detail-content"
      v-loading="isLoading"
      element-loading-text="加载中..."
    >
      <!-- 数传任务详情 -->
      <div class="info-container">
        <div class="info-table">
          <div class="section-title">数传任务详情</div>
          <!-- 任务基本信息 -->
          <div class="table-row">
            <span class="row-label">任务代号</span>
            <span
              class="row-value"
              :class="{ primary: task.code, empty: !task.code }"
            >
              {{ task.code || '暂无' }}
            </span>
            <span class="row-label">所属卫星</span>
            <span class="row-value" :class="{ empty: !task.satellite?.cnName }">
              {{ task.satellite?.cnName || '暂无' }}
            </span>
            <span class="row-label">任务圈号</span>
            <span class="row-value" :class="{ empty: !task.periodNum }">
              {{ task.periodNum || '暂无' }}
            </span>
            <span class="row-label">码率</span>
            <span class="row-value" :class="{ empty: !task.codeRate }">
              {{ task.codeRate ? task.codeRate + 'bps' : '暂无' }}
            </span>
          </div>
          <div class="table-row">
            <span class="row-label">计划开始时间</span>
            <span
              class="row-value"
              :class="{ empty: !task.scheduledStartTime }"
            >
              {{ task.scheduledStartTime || '暂无' }}
            </span>
            <span class="row-label">计划结束时间</span>
            <span class="row-value" :class="{ empty: !task.scheduledEndTime }">
              {{ task.scheduledEndTime || '暂无' }}
            </span>
            <span class="row-label">计划时长</span>
            <span class="row-value" :class="{ empty: !task.scheduledDuration }">
              {{
                task.scheduledDuration ? task.scheduledDuration + '秒' : '暂无'
              }}
            </span>
            <span class="row-label">实际开始时间</span>
            <span class="row-value" :class="{ empty: !task.actualStartTime }">
              {{ task.actualStartTime || '无' }}
            </span>
          </div>
          <div class="table-row">
            <span class="row-label">实际结束时间</span>
            <span class="row-value" :class="{ empty: !task.actualEndTime }">
              {{ task.actualEndTime || '无' }}
            </span>
            <span class="row-label">实际时长</span>
            <span class="row-value" :class="{ empty: !task.actualDuration }">
              {{ task.actualDuration ? task.actualDuration + '秒' : '暂无' }}
            </span>
            <span class="row-label">最低仰角</span>
            <span class="row-value" v-if="task.minElevation">
              {{ task.minElevation }}°
            </span>
            <span class="row-value" v-else>暂无</span>
            <span class="row-label">最高仰角</span>
            <span class="row-value" v-if="task.maxElevation">
              {{ task.maxElevation }}°
            </span>
            <span class="row-value" v-else>暂无</span>
          </div>
        </div>
      </div>

      <!-- 数传数据详情 -->
      <div class="info-container">
        <div class="info-table">
          <div class="section-title">数传数据详情</div>
          <!-- 文件路径信息 -->
          <template v-if="task.datFilePath">
            <div class="table-row">
              <span class="row-label">文件名</span>
              <span
                class="row-value file-name"
                :class="{ primary: task.datFilePath }"
              >
                {{
                  task.datFilePath.substr(task.datFilePath.lastIndexOf('/') + 1)
                }}
              </span>
              <span class="row-label"></span>
              <span class="row-value"></span>
            </div>
            <div class="file-path-row table-row">
              <span class="row-label">数传文件路径</span>
              <span class="row-value file-path">
                {{ task.datFilePath }}
              </span>
            </div>
          </template>
          <!-- 数传数据信息 -->
          <div class="table-row">
            <span class="row-label">文件大小</span>
            <span
              class="row-value"
              :class="{ primary: task.datFileSize, empty: !task.datFileSize }"
            >
              {{
                task.datFileSize
                  ? formatFileSize(task.datFileSize / 1024 / 1024)
                  : '暂无'
              }}
            </span>
            <span class="row-label">预计文件大小</span>
            <span
              class="row-value"
              :class="{ empty: getScheduledFileSize(task) === '未知' }"
            >
              {{ getScheduledFileSize(task) }}
            </span>
            <span class="row-label">接收率</span>
            <span
              class="row-value"
              :class="{
                primary: getAcceptanceRate(task) !== '暂无',
                empty: getAcceptanceRate(task) === '暂无',
              }"
            >
              {{ getAcceptanceRate(task) }}
            </span>
            <span class="row-label">处理情况</span>
            <span class="row-value">
              <el-tag
                :type="getParseFlagType(task.datFileParseFlag)"
                size="small"
              >
                {{ getParseFlagText(task.datFileParseFlag) }}
              </el-tag>
            </span>
          </div>
          <div class="table-row">
            <span class="row-label">数据质量</span>
            <span
              class="row-value"
              :class="{ empty: task.datFileQuality === undefined }"
            >
              {{
                task.datFileQuality !== undefined ? task.datFileQuality : '暂无'
              }}
            </span>
            <span class="row-label">接收站</span>
            <span class="row-value" :class="{ empty: !task.receiveStation }">
              {{ task.receiveStation || '暂无' }}
            </span>
            <span class="row-label">帧起始地址</span>
            <span
              class="row-value"
              :class="{ empty: !task.datFileFrameStartAddress }"
            >
              {{ task.datFileFrameStartAddress || '暂无' }}
            </span>
            <span class="row-label">帧结束地址</span>
            <span
              class="row-value"
              :class="{ empty: !task.datFileFrameEndAddress }"
            >
              {{ task.datFileFrameEndAddress || '暂无' }}
            </span>
          </div>
          <div class="table-row">
            <span class="row-label">总帧数量</span>
            <span
              class="row-value"
              :class="{ empty: !task.datFileQualityDetail }"
            >
              {{
                task.datFileQualityDetail
                  ? JSON.parse(task.datFileQualityDetail).totalCount
                  : '暂无'
              }}
            </span>
            <span class="row-label">正确帧数量</span>
            <span
              class="row-value"
              :class="{
                success: task.datFileQualityDetail,
                empty: !task.datFileQualityDetail,
              }"
            >
              {{
                task.datFileQualityDetail
                  ? JSON.parse(task.datFileQualityDetail).rightCount
                  : '暂无'
              }}
            </span>
            <span class="row-label">错误帧数量</span>
            <span
              class="row-value"
              :class="{
                error: task.datFileQualityDetail,
                empty: !task.datFileQualityDetail,
              }"
            >
              {{
                task.datFileQualityDetail
                  ? JSON.parse(task.datFileQualityDetail).errorCount
                  : '暂无'
              }}
            </span>
            <span class="row-label">正确率</span>
            <span
              class="row-value"
              :class="{
                primary:
                  task.datFileQualityDetail &&
                  getDatFileQualityDetail(task.datFileQualityDetail) !== '暂无',
                success:
                  task.datFileQualityDetail &&
                  getDatFileQualityDetail(task.datFileQualityDetail) !== '暂无',
                empty:
                  !task.datFileQualityDetail ||
                  getDatFileQualityDetail(task.datFileQualityDetail) === '暂无',
              }"
            >
              {{
                task.datFileQualityDetail
                  ? getDatFileQualityDetail(task.datFileQualityDetail)
                  : '暂无'
              }}
            </span>
          </div>
        </div>

        <!-- 图表区域 -->
        <div
          v-if="visible && task.datFileQualityDetail"
          class="chart-container"
        >
          <QualityChart
            class="quality-chart"
            :right-count="
              Number(JSON.parse(task.datFileQualityDetail).rightCount)
            "
            :error-count="
              Number(JSON.parse(task.datFileQualityDetail).errorCount)
            "
          />
        </div>
      </div>

      <!-- 地面站详情 -->
      <template v-if="task.station">
        <div class="info-container">
          <div class="info-table">
            <div class="section-title">地面站详情</div>
            <div class="table-row">
              <span class="row-label">地面站名称</span>
              <span class="row-value">{{ task.station.name }}</span>
              <span class="row-label">运营商</span>
              <span class="row-value">
                <el-tag type="info" size="small">
                  {{ task.provider?.name || '暂无' }}
                </el-tag>
              </span>
              <span class="row-label">负责人</span>
              <span class="row-value" :class="{ empty: !task.station.manager }">
                {{ task.station.manager || '暂无' }}
              </span>
              <span class="row-label">负责人电话</span>
              <span
                class="row-value"
                :class="{ empty: !task.station.managerMobile }"
              >
                {{ task.station.managerMobile || '暂无' }}
              </span>
            </div>
            <div class="table-row">
              <span class="row-label">经度</span>
              <span class="row-value">{{ task.station.longitude }}°</span>
              <span class="row-label">纬度</span>
              <span class="row-value">{{ task.station.latitude }}°</span>
              <span class="row-label">高程</span>
              <span class="row-value">{{ task.station.altitude }}m</span>
              <span class="row-label">天线口径</span>
              <span class="row-value">{{ task.station.antennaAperture }}°</span>
            </div>
          </div>
        </div>
      </template>

      <!-- 测控圈次详情 -->
      <template v-if="task.telemetryPlan">
        <div class="info-container">
          <div class="info-table">
            <div class="section-title">测控圈次详情</div>
            <div class="table-row">
              <span class="row-label">圈次代号</span>
              <span
                class="row-value"
                :class="{
                  primary: task.telemetryPlan.code,
                  empty: !task.telemetryPlan.code,
                }"
              >
                {{ task.telemetryPlan.code || '暂无' }}
              </span>
              <span class="row-label">最高仰角</span>
              <span class="row-value" v-if="task.telemetryPlan.maxElevation">
                {{ task.telemetryPlan.maxElevation }}°
              </span>
              <span class="row-value" v-else>暂无</span>
              <span class="row-label">最低仰角</span>
              <span class="row-value" v-if="task.telemetryPlan.minElevation">
                {{ task.telemetryPlan.minElevation }}°
              </span>
              <span class="row-value" v-else>暂无</span>
              <span class="row-label">值班人员</span>
              <span class="row-value">
                {{ task.telemetryPlan.caretakerUserName || '未设定' }}
              </span>
            </div>
            <div class="table-row">
              <span class="row-label">预计开始时间</span>
              <span class="row-value">
                {{ task.telemetryPlan.scheduledStartTime }}
              </span>
              <span class="row-label">预计结束时间</span>
              <span class="row-value">
                {{ task.telemetryPlan.scheduledEndTime }}
              </span>
              <span class="row-label">实际开始时间</span>
              <span
                class="row-value"
                :class="{ empty: !task.telemetryPlan.actualStartTime }"
              >
                {{ task.telemetryPlan.actualStartTime || '无' }}
              </span>
              <span class="row-label">实际结束时间</span>
              <span
                class="row-value"
                :class="{ empty: !task.telemetryPlan.actualEndTime }"
              >
                {{ task.telemetryPlan.actualEndTime || '无' }}
              </span>
            </div>
          </div>
        </div>
      </template>

      <!-- 任务描述和值班日志 -->
      <div v-if="task.description || task.dutyLog" class="text-info">
        <div v-if="task.description" class="text-item">
          <span class="text-label">任务描述</span>
          <div class="text-content">{{ task.description }}</div>
        </div>
        <div v-if="task.dutyLog" class="text-item">
          <span class="text-label">值班日志</span>
          <div class="text-content">{{ task.dutyLog }}</div>
        </div>
      </div>

      <!-- 任务指令 -->
      <div v-if="task.planInstructions?.length" class="instruction-table">
        <div class="table-title">任务指令</div>
        <vxe-table
          :data="task.planInstructions"
          stripe
          empty-text="暂无数据"
          size="small"
          :border="true"
          show-overflow="tooltip"
        >
          <vxe-column type="seq" title="序号" width="60" align="center" />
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

      <!-- 虚拟信道质量图表 -->
      <!-- <div v-if="virtualChannelQuality" class="channel-section">
        <div class="section-title">虚拟信道质量分析</div>
        <div
          v-for="fileName in Object.keys(virtualChannelQuality)"
          :key="fileName"
          class="channel-group"
        >
          <div class="channel-title">{{ fileName }}</div>
          <div
            v-for="channelName in Object.keys(virtualChannelQuality[fileName])"
            :key="channelName"
            class="channel-chart"
          >
            <ChannelQualityChart
              :channel-name="channelName"
              :chart-data="virtualChannelQuality[fileName][channelName]"
            />
          </div>
        </div>
      </div> -->
    </div>
  </Dialog>
</template>

<script setup lang="ts">
import { ref } from 'vue'

import { Dialog } from '@monorepo/ui'

import { dataTransmissionTaskApi } from '@/utils/generatedRequest'

import ChannelQualityChart from './ChannelQualityChart.vue'
import QualityChart from './QualityChart.vue'

const visible = ref(false)
const isLoading = ref(false)
const task = ref<any>(null)
const virtualChannelQuality = ref<any>(null)
const second = ref(0) // 校正秒值

/**
 * 格式化文件大小（自动选择单位：MB、GB、TB）
 */
const formatFileSize = (sizeInMB: number) => {
  // 转换为 TB
  if (sizeInMB >= 1024 * 1024) {
    const sizeInTB = sizeInMB / (1024 * 1024)
    return `${sizeInTB.toFixed(3)}TB`
  }

  // 转换为 GB
  if (sizeInMB >= 1024) {
    const sizeInGB = sizeInMB / 1024
    return `${sizeInGB.toFixed(2)}GB`
  }

  // 保持 MB
  return `${sizeInMB.toFixed(2)}MB`
}

/**
 * 计算预计文件大小
 */
const getScheduledFileSize = (task: any) => {
  if (task.scheduledDuration && task.codeRate) {
    const sizeInMB = task.scheduledDuration * task.codeRate * 0.125
    return formatFileSize(sizeInMB)
  }
  return '未知'
}

/**
 * 计算接收率（实际文件大小/预计文件大小）
 */
const getAcceptanceRate = (task: any) => {
  if (task.datFileSize && task.scheduledDuration && task.codeRate) {
    const scheduledFileSize =
      (task.scheduledDuration - second.value) * task.codeRate * 0.125
    const fileRate = task.datFileSize / 1024 / 1024 / scheduledFileSize
    const fileRateCorrect = fileRate > 1 ? 1 : fileRate
    return `${(fileRateCorrect * 100).toFixed(2)}%`
  }
  return '暂无'
}

/**
 * 获取正确率详情
 */
const getDatFileQualityDetail = (datFileQualityDetail: string) => {
  try {
    const { totalCount, rightCount } = JSON.parse(datFileQualityDetail)
    if (totalCount && totalCount > 0) {
      return `${((rightCount / totalCount) * 100).toFixed(2)}%`
    }
    return '暂无'
  } catch (e) {
    return '暂无'
  }
}

/**
 * 获取处理情况标签类型
 */
const getParseFlagType = (flag: number) => {
  const typeMap: Record<number, string> = {
    0: 'info',
    1: 'warning',
    2: 'success',
    3: 'danger',
  }
  return typeMap[flag] || 'info'
}

/**
 * 获取处理情况文本
 */
const getParseFlagText = (flag: number) => {
  const textMap: Record<number, string> = {
    0: '未处理',
    1: '分包中',
    2: '分包成功',
    3: '分包失败',
  }
  return textMap[flag] || '未知'
}

/**
 * 获取虚拟信道连续性质量
 */
const getVirtualChannelQuality = async (taskId: string) => {
  try {
    const response =
      await dataTransmissionTaskApi.dataTransmissionTaskControllerGetVirtualChannelQuality(
        taskId
      )
    if (response.data?.status && response.data?.info) {
      virtualChannelQuality.value = response.data.info
    }
  } catch (error) {
    console.error('获取虚拟信道连续性质量失败:', error)
  }
}

/**
 * 显示对话框
 */
const showDialog = async (taskData: any, secondValue: number = 0) => {
  second.value = secondValue
  task.value = taskData
  virtualChannelQuality.value = null
  isLoading.value = true
  visible.value = true
  if (taskData?.id) {
    await getVirtualChannelQuality(taskData.id)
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
  max-height: 80vh;
  overflow-y: auto;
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

  &.file-path-row {
    grid-template-columns: 100px 1fr;

    .row-value {
      grid-column: 2;
    }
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

    &.file-name {
      font-weight: 500;
      color: var(--el-color-primary);
      font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
    }

    &.file-path {
      font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
      font-size: 12px;
      color: var(--text-regular);
      word-break: break-all;
    }
  }
}

/* 图表容器 */
.chart-container {
  flex-shrink: 0;
  width: 280px;
  padding: 12px;
  background: var(--fill-base);
  border: 1px solid var(--border-dark);
  border-radius: 4px;

  @media (max-width: 1400px) {
    width: 100%;
  }

  .quality-chart {
    width: 100%;
    height: 200px;
  }
}

/* 文件信息 */
.file-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  background: var(--fill-base);
  border: 1px solid var(--border-dark);
  border-radius: 4px;

  .file-item {
    display: grid;
    grid-template-columns: 120px 1fr;
    gap: 12px;
    align-items: center;

    .file-label {
      font-size: 13px;
      color: var(--text-regular);
      font-weight: 500;
      text-align: right;
    }

    .file-value {
      font-size: 13px;
      color: var(--text-primary);
      word-break: break-all;
      padding: 8px 12px;
      background: var(--fill-light);
      border-radius: 4px;
      border: 1px solid var(--border-dark);

      &.file-name {
        font-weight: 500;
        color: var(--el-color-primary);
        font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
      }

      &.file-path {
        font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
        font-size: 12px;
        color: var(--text-regular);
      }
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

/* 虚拟信道质量 */
.channel-section {
  padding: 12px;
  background: var(--fill-base);
  border: 1px solid var(--border-dark);
  border-radius: 4px;

  .section-title {
    font-size: 14px;
    font-weight: 600;
    color: var(--text-primary);
    margin-bottom: 12px;
    padding-bottom: 8px;
    border-bottom: 1px solid var(--border-dark);
  }

  .channel-group {
    margin-bottom: 16px;

    &:last-child {
      margin-bottom: 0;
    }

    .channel-title {
      font-size: 13px;
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 10px;
      padding: 8px 12px;
      background: var(--fill-light);
      border-left: 3px solid var(--el-color-primary);
      border-radius: 4px;
    }

    .channel-chart {
      margin-bottom: 10px;
      padding: 12px;
      background: var(--fill-light);
      border-radius: 4px;
      border: 1px solid var(--border-dark);

      &:last-child {
        margin-bottom: 0;
      }

      :deep(.quality-chart) {
        height: 200px !important;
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
