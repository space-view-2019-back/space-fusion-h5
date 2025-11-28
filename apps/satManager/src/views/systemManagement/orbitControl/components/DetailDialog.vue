<template>
  <Dialog
    title="轨道控制计划详情"
    :visible="visible"
    width="1200px"
    top="8vh"
    :before-close="handleClose"
    custom-class="orbit-control-detail-dialog"
    append-to-body
    destroy-on-close
  >
    <div class="detail-container" v-if="currentPlan">
      <!-- 顶部概览区域 -->
      <div class="overview-section">
        <div class="header-row">
          <div class="sat-info">
            <span class="sat-name">
              {{ OCStore.satelliteIdToNameMap[currentPlan.satelliteId] || '-' }}
            </span>
            <Tag
              class="status-tag"
              :type="
                currentPlan.status === 1
                  ? 'success'
                  : currentPlan.status === 2
                    ? 'danger'
                    : 'warning'
              "
              effect="dark"
            >
              {{
                currentPlan.status === 0
                  ? '规划中'
                  : currentPlan.status === 1
                    ? '规划成功'
                    : '规划失败'
              }}
            </Tag>
          </div>
          <div class="plan-type">
            <span class="label">规划类型：</span>
            <span class="value">
              {{ currentPlan.type === 0 ? '自动规划' : '手动规划' }}
            </span>
          </div>
        </div>

        <div class="info-grid">
          <div class="info-item">
            <span class="label">开始时间</span>
            <span class="value">{{ currentPlan.startTime || '-' }}</span>
          </div>
          <div class="info-item">
            <span class="label">结束时间</span>
            <span class="value">{{ currentPlan.endTime || '-' }}</span>
          </div>
          <div class="info-item">
            <span class="label">创建人</span>
            <span class="value">{{ currentPlan.createBy || '-' }}</span>
          </div>
          <div class="info-item">
            <span class="label">创建时间</span>
            <span class="value">{{ currentPlan.createAt || '-' }}</span>
          </div>
        </div>

        <div class="info-row full-width" v-if="currentPlan.description">
          <span class="label">描述</span>
          <span class="value">{{ currentPlan.description }}</span>
        </div>

        <!-- 规划条件卡片 -->
        <div class="condition-card" v-if="currentPlan.condition">
          <div class="card-title">规划条件</div>
          <div class="condition-grid">
            <div class="cond-item">
              <span class="cond-label">电推工作时长</span>
              <span class="cond-value">
                {{
                  getConditionValue(
                    currentPlan.condition,
                    'electricThrusterDuration'
                  )
                }}
                <span class="unit">s</span>
              </span>
            </div>
            <div class="cond-item">
              <span class="cond-label">轨控圈数</span>
              <span class="cond-value">
                {{
                  getConditionValue(currentPlan.condition, 'controlOrbitCount')
                }}
                <span class="unit">圈</span>
              </span>
            </div>
            <div class="cond-item">
              <span class="cond-label">首控圈号</span>
              <span class="cond-value">
                {{
                  getConditionValue(
                    currentPlan.condition,
                    'firstControlOrbitNumber'
                  )
                }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div class="table-section">
        <div class="section-header">
          <div class="title-wrapper">
            <span class="title-text">规划详情列表</span>
            <span class="count-badge" v-if="currentPlan.planList">
              {{ currentPlan.planList.length }}
            </span>
          </div>
        </div>

        <div class="table-wrapper">
          <vxe-table
            :data="currentPlan.planList || []"
            border
            size="medium"
            height="100%"
            :row-config="{ isHover: true }"
            :column-config="{ resizable: true }"
            align="center"
          >
            <vxe-column type="seq" label="序号" width="60"></vxe-column>
            <vxe-column
              field="electricStartTime"
              title="电推启动时刻"
              min-width="160"
              show-overflow-tooltip
            ></vxe-column>
            <vxe-column
              field="ignitionStartTime"
              title="电推点火开始时刻"
              min-width="160"
              show-overflow-tooltip
            ></vxe-column>
            <vxe-column
              field="ignitionEndTime"
              title="电推点火结束时刻"
              min-width="160"
              show-overflow-tooltip
            ></vxe-column>
            <vxe-column
              field="fileName"
              title="文件名称"
              min-width="150"
              show-overflow-tooltip
            ></vxe-column>
            <vxe-column title="操作" width="100" fixed="right">
              <template #default="{ row }">
                <Button
                  type="primary"
                  link
                  @click="downloadFile(currentPlan.id, row.fileName)"
                >
                  下载
                </Button>
              </template>
            </vxe-column>
          </vxe-table>
        </div>
      </div>
    </div>
  </Dialog>
</template>

<script setup lang="ts">
import OrbitCtlPlanModel from '@satManager/api/sat-space-dynamics/orbitCtlPlanModel'
import { orbitControlStore } from '@satManager/store/modules/orbitControl'

import { ref } from 'vue'

import { ElMessage } from 'element-plus'

import {
  Button,
  Descriptions,
  DescriptionsItem,
  Dialog,
  Tag,
} from '@monorepo/ui'

const OCStore = orbitControlStore()

const props = defineProps({
  visible: {
    type: Boolean,
    default: false,
  },
  currentPlan: {
    type: Object,
    default: () => ({}),
  },
})

const emits = defineEmits(['update:visible', 'close'])

const handleClose = () => {
  emits('update:visible', false)
  emits('close')
}

const getConditionValue = (conditionStr: any, field: string) => {
  try {
    if (!conditionStr) return '-'
    const condition =
      typeof conditionStr === 'object' ? conditionStr : JSON.parse(conditionStr)
    return condition[field] || '-'
  } catch (error) {
    console.error('解析规划条件失败', error)
    return '-'
  }
}

const downloadFile = async (id: string, key?: string) => {
  try {
    const data = {
      dataId: id,
      key: key || id,
    }

    const res = await OrbitCtlPlanModel.downloadOrbitCtlPlanFile(data)
    // 获取文件名
    // @ts-ignore
    const fileName = res.headers['file-name'] || '轨道控制计划.txt'
    const decodedFileName = decodeURIComponent(fileName)

    // 创建下载链接
    const blob = new Blob([res.data])
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', decodedFileName)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)

    ElMessage.success('文件下载成功')
  } catch (error) {
    console.error('下载文件失败', error)
    ElMessage.error('下载文件失败')
  }
}
</script>

<style scoped lang="scss">
.detail-container {
  height: 70vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  gap: 20px;

  .overview-section {
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 4px; // 防止阴影被裁剪

    .header-row {
      display: flex;
      justify-content: space-between;
      align-items: center;

      .sat-info {
        display: flex;
        align-items: center;
        gap: 12px;

        .sat-name {
          font-size: 20px;
          font-weight: 600;
          color: var(--el-text-color-primary);
        }

        .status-tag {
          border: none;
          padding: 0 12px;
          height: 24px;
          line-height: 24px;
        }
      }

      .plan-type {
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

      .info-item {
        display: flex;
        flex-direction: column;
        gap: 6px;

        .label {
          font-size: 12px;
          color: var(--el-text-color-secondary);
        }
        .value {
          font-size: 14px;
          color: var(--el-text-color-primary);
          font-weight: 500;
          font-family: var(--el-font-family-monospace); // 时间数字等宽更好看
        }
      }
    }

    .info-row {
      display: flex;
      gap: 12px;
      font-size: 14px;
      padding: 0 8px;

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

      .condition-grid {
        display: flex;
        gap: 40px;

        .cond-item {
          display: flex;
          align-items: baseline;
          gap: 8px;

          .cond-label {
            font-size: 13px;
            color: var(--el-text-color-secondary);
          }

          .cond-value {
            font-size: 16px;
            font-weight: 600;
            color: var(--el-color-primary);

            .unit {
              font-size: 12px;
              font-weight: normal;
              color: var(--el-text-color-secondary);
              margin-left: 2px;
            }
          }
        }
      }
    }
  }

  .table-section {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    // border-top: 1px solid var(--el-border-color-lighter);
    // padding-top: 16px;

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
</style>

<style lang="scss">
.orbit-control-detail-dialog {
  border-radius: 12px;
  overflow: hidden;

  .el-dialog__header {
    margin-right: 0;
    padding: 20px 24px;
    border-bottom: 1px solid var(--el-border-color-lighter);

    .el-dialog__title {
      font-weight: 600;
    }
  }

  .el-dialog__body {
    padding: 24px;
    background-color: var(--el-bg-color); // 确保背景色
  }
}
</style>
