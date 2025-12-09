<template>
  <Dialog
    v-model:visible="visible"
    title="任务详情"
    width="70%"
    :before-close="handleClose"
    :show-footer="false"
    class="detail-dialog"
    top="2vh"
  >
    <div
      v-if="task"
      class="detail-content"
      v-loading="isLoading"
      element-loading-text="加载中..."
    >
      <!-- 数传任务详情 -->
      <section class="info-section">
        <h3 class="section-title">数传任务详情</h3>
        <div class="info-grid">
          <div class="info-item">
            <span class="info-label">任务代号</span>
            <span class="info-value highlight">{{ task.code || '暂无' }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">所属卫星</span>
            <span class="info-value">{{ task.satellite?.cnName || '暂无' }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">任务圈号</span>
            <span class="info-value">{{ task.periodNum || '暂无' }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">码率</span>
            <span class="info-value">{{ task.codeRate ? task.codeRate + 'bps' : '暂无' }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">计划开始时间</span>
            <span class="info-value">{{ task.scheduledStartTime || '暂无' }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">计划结束时间</span>
            <span class="info-value">{{ task.scheduledEndTime || '暂无' }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">计划时长</span>
            <span class="info-value">{{ task.scheduledDuration ? task.scheduledDuration + '秒' : '暂无' }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">实际开始时间</span>
            <span class="info-value">{{ task.actualStartTime || '无' }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">实际结束时间</span>
            <span class="info-value">{{ task.actualEndTime || '无' }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">实际时长</span>
            <span class="info-value">{{ task.actualDuration ? task.actualDuration + '秒' : '暂无' }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">最低仰角</span>
            <span class="info-value">{{ task.minElevation }}°</span>
          </div>
          <div class="info-item">
            <span class="info-label">最高仰角</span>
            <span class="info-value">{{ task.maxElevation }}°</span>
          </div>
        </div>
        
        <div v-if="task.description" class="text-block">
          <div class="block-label">任务描述</div>
          <div class="block-content">{{ task.description }}</div>
        </div>
        
        <div v-if="task.dutyLog" class="text-block">
          <div class="block-label">值班日志</div>
          <div class="block-content">{{ task.dutyLog }}</div>
        </div>

        <div v-if="task.planInstructions?.length" class="table-block">
          <div class="block-label">任务指令</div>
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
      </section>

      <!-- 数传数据详情 -->
      <section class="info-section">
        <h3 class="section-title">数传数据详情</h3>
        <div class="data-layout">
          <div class="data-content">
            <div v-if="task.datFilePath" class="text-block">
              <div class="block-label">文件名</div>
              <div class="block-content file-name">
                {{ task.datFilePath.substr(task.datFilePath.lastIndexOf('/') + 1) }}
              </div>
            </div>
            
            <div v-if="task.datFilePath" class="text-block">
              <div class="block-label">数传文件路径</div>
              <div class="block-content file-path">{{ task.datFilePath }}</div>
            </div>

            <div class="info-grid">
              <div class="info-item">
                <span class="info-label">文件大小</span>
                <span class="info-value highlight">
                  {{ task.datFileSize ? (task.datFileSize / 1024 / 1024).toFixed(2) + 'MB' : '暂无' }}
                </span>
              </div>
              <div class="info-item">
                <span class="info-label">预计文件大小</span>
                <span class="info-value">{{ getScheduledFileSize(task) }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">接收率</span>
                <span class="info-value highlight">{{ getAcceptanceRate(task) }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">处理情况</span>
                <el-tag :type="getParseFlagType(task.datFileParseFlag)" size="small">
                  {{ getParseFlagText(task.datFileParseFlag) }}
                </el-tag>
              </div>
              <div class="info-item">
                <span class="info-label">数据质量</span>
                <span class="info-value">{{ task.datFileQuality !== undefined ? task.datFileQuality : '暂无' }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">帧起始地址</span>
                <span class="info-value">{{ task.datFileFrameStartAddress || '暂无' }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">帧结束地址</span>
                <span class="info-value">{{ task.datFileFrameEndAddress || '暂无' }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">总帧数量</span>
                <span class="info-value">
                  {{ task.datFileQualityDetail ? JSON.parse(task.datFileQualityDetail).totalCount : '暂无' }}
                </span>
              </div>
              <div class="info-item">
                <span class="info-label">正确帧数量</span>
                <span class="info-value success">
                  {{ task.datFileQualityDetail ? JSON.parse(task.datFileQualityDetail).rightCount : '暂无' }}
                </span>
              </div>
              <div class="info-item">
                <span class="info-label">错误帧数量</span>
                <span class="info-value error">
                  {{ task.datFileQualityDetail ? JSON.parse(task.datFileQualityDetail).errorCount : '暂无' }}
                </span>
              </div>
              <div class="info-item">
                <span class="info-label">正确率</span>
                <span class="info-value highlight success">
                  {{ task.datFileQualityDetail ? getDatFileQualityDetail(task.datFileQualityDetail) : '暂无' }}
                </span>
              </div>
              <div class="info-item">
                <span class="info-label">接收站</span>
                <span class="info-value">{{ task.receiveStation || '暂无' }}</span>
              </div>
            </div>
          </div>
          
          <div v-if="visible && task.datFileQualityDetail" class="chart-block">
            <QualityChart
              class="quality-chart"
              :right-count="Number(JSON.parse(task.datFileQualityDetail).rightCount)"
              :error-count="Number(JSON.parse(task.datFileQualityDetail).errorCount)"
            />
          </div>
        </div>
      </section>

      <!-- 虚拟信道质量图表 -->
      <section v-if="virtualChannelQuality" class="info-section">
        <h3 class="section-title">虚拟信道质量分析</h3>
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
      </section>

      <!-- 卫星信息 -->
      <section v-if="task.satellite" class="info-section">
        <h3 class="section-title">卫星信息</h3>
        <div class="info-grid">
          <div class="info-item">
            <span class="info-label">卫星名称</span>
            <span class="info-value highlight">{{ task.satellite.cnName || task.satellite.name || '暂无' }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">卫星代号</span>
            <span class="info-value">{{ task.satellite.code || '暂无' }}</span>
          </div>
        </div>
      </section>

      <!-- 地面站详情 -->
      <section v-if="task.station" class="info-section">
        <h3 class="section-title">地面站详情</h3>
        <div class="info-grid">
          <div class="info-item">
            <span class="info-label">名称</span>
            <span class="info-value">{{ task.station.name }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">运营商</span>
            <el-tag type="info" size="small">{{ task.provider?.name || '暂无' }}</el-tag>
          </div>
          <div class="info-item">
            <span class="info-label">负责人</span>
            <span class="info-value">{{ task.station.manager || '暂无' }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">负责人电话</span>
            <span class="info-value">{{ task.station.managerMobile || '暂无' }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">经度</span>
            <span class="info-value">{{ task.station.longitude }}°</span>
          </div>
          <div class="info-item">
            <span class="info-label">纬度</span>
            <span class="info-value">{{ task.station.latitude }}°</span>
          </div>
          <div class="info-item">
            <span class="info-label">高程</span>
            <span class="info-value">{{ task.station.altitude }}m</span>
          </div>
          <div class="info-item">
            <span class="info-label">天线口径</span>
            <span class="info-value">{{ task.station.antennaAperture }}°</span>
          </div>
        </div>
      </section>

      <!-- 测控圈次详情 -->
      <section v-if="task.telemetryPlan" class="info-section">
        <h3 class="section-title">测控圈次详情</h3>
        <div class="info-grid">
          <div class="info-item">
            <span class="info-label">圈次代号</span>
            <span class="info-value highlight">{{ task.telemetryPlan.code }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">最高仰角</span>
            <span class="info-value">{{ task.telemetryPlan.maxElevation }}°</span>
          </div>
          <div class="info-item">
            <span class="info-label">最低仰角</span>
            <span class="info-value">{{ task.telemetryPlan.minElevation }}°</span>
          </div>
          <div class="info-item">
            <span class="info-label">值班人员</span>
            <span class="info-value">{{ task.telemetryPlan.caretakerUserName || '未设定' }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">预计开始时间</span>
            <span class="info-value">{{ task.telemetryPlan.scheduledStartTime }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">预计结束时间</span>
            <span class="info-value">{{ task.telemetryPlan.scheduledEndTime }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">实际开始时间</span>
            <span class="info-value">{{ task.telemetryPlan.actualStartTime || '无' }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">实际结束时间</span>
            <span class="info-value">{{ task.telemetryPlan.actualEndTime || '无' }}</span>
          </div>
        </div>
      </section>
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
 * 计算预计文件大小
 */
const getScheduledFileSize = (task: any) => {
  if (task.scheduledDuration && task.codeRate) {
    return (
      (task.scheduledDuration * task.codeRate * 0.125).toLocaleString() + 'MB'
    )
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
  margin-top: 5vh !important;
}

:deep(.el-dialog__body) {
  max-height: 85vh;
  padding: 8px;
  overflow-y: auto;
  background: var(--bg-page);
}

.detail-content {
  max-width: 100%;
  margin: 0;
}

/* 信息区块 */
.info-section {
  background: var(--fill-base);
  border-radius: 4px;
  padding: 8px;
  margin-bottom: 6px;
  border: 1px solid var(--border-dark);

  .section-title {
    margin: 0 0 6px 0;
    font-size: 13px;
    font-weight: 600;
    color: var(--text-primary);
    padding-bottom: 4px;
    border-bottom: 1px solid var(--border-dark);
  }
}

/* 信息网格布局 */
.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1px;
  margin-bottom: 6px;
  background: var(--border-dark);
  border: 1px solid var(--border-dark);
  border-radius: 3px;
  overflow: hidden;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }

  .info-item {
    display: flex;
    flex-direction: row;
    align-items: center;
    padding: 4px 8px;
    background: var(--fill-base);
    gap: 8px;
    min-height: 28px;

    &:nth-child(odd) {
      background: var(--fill-light);
    }

    .info-label {
      flex-shrink: 0;
      font-size: 12px;
      color: var(--text-placeholder);
      font-weight: 500;
      width: 90px;
      text-align: right;
    }

    .info-value {
      flex: 1;
      font-size: 12px;
      color: var(--text-primary);
      font-weight: 400;
      word-break: break-all;

      &.highlight {
        color: var(--el-color-primary);
        font-weight: 600;
      }

      &.success {
        color: var(--success-color);
      }

      &.error {
        color: var(--error-color);
      }
    }
  }
}

/* 文本块 */
.text-block {
  margin-bottom: 6px;

  .block-label {
    font-size: 12px;
    font-weight: 600;
    color: var(--text-regular);
    margin-bottom: 4px;
  }

  .block-content {
    font-size: 12px;
    color: var(--text-primary);
    line-height: 1.4;
    padding: 4px 8px;
    background: var(--fill-light);
    border-radius: 3px;
    border: 1px solid var(--border-dark);

    &.file-name {
      font-weight: 500;
      color: var(--el-color-primary);
    }

    &.file-path {
      font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
      font-size: 11px;
      color: var(--text-regular);
      word-break: break-all;
    }
  }
}

/* 表格块 */
.table-block {
  margin-bottom: 6px;

  .block-label {
    font-size: 12px;
    font-weight: 600;
    color: var(--text-regular);
    margin-bottom: 4px;
  }

  :deep(.vxe-table) {
    font-size: 12px;
  }

  :deep(.vxe-table) {
    border: 1px solid var(--border-dark);
    border-radius: 4px;
    overflow: hidden;

    .vxe-header--column {
      background: var(--fill-light);
      font-weight: 600;
      color: var(--text-regular);
      padding: 4px 8px;
      font-size: 12px;
    }

    .vxe-body--row {
      padding: 2px 0;

      &:hover {
        background: var(--vxe-body-row);
      }

      .vxe-body--column {
        padding: 4px 8px;
        font-size: 12px;
      }
    }
  }
}

/* 数据布局 */
.data-layout {
  display: flex;
  gap: 8px;
  align-items: flex-start;

  @media (max-width: 1200px) {
    flex-direction: column;
  }

  .data-content {
    flex: 1;
    min-width: 0;
  }

  .chart-block {
    flex-shrink: 0;
    width: 250px;
    padding: 6px;
    background: var(--fill-light);
    border-radius: 4px;
    border: 1px solid var(--border-dark);

    @media (max-width: 1200px) {
      width: 100%;
    }

    .quality-chart {
      width: 100%;
      height: 180px;
    }
  }
}

/* 虚拟信道质量 */
.channel-group {
  margin-bottom: 6px;

  &:last-child {
    margin-bottom: 0;
  }

  .channel-title {
    font-size: 12px;
    font-weight: 600;
    color: var(--text-primary);
    margin-bottom: 6px;
    padding: 4px 8px;
    background: var(--fill-light);
    border-left: 2px solid var(--el-color-primary);
    border-radius: 3px;
  }

  .channel-chart {
    margin-bottom: 6px;
    padding: 6px;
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

    &:hover {
      background: var(--text-placeholder);
    }
  }
}
</style>
