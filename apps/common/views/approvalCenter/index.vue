<template>
  <div class="approval-center" id="approvalCenter" ref="approvalCenterRef">
    <div class="search-container">
      <div>
        <FormLabel label="所属系统">
          <SelectV2
            v-model="systemId"
            :options="systemOptions"
            style="width: 160px"
            clearable
            size="small"
          />
        </FormLabel>
      </div>
      <div class="btn">
        <Button type="primary" size="small" @click="handleBatch">
          批量审批
        </Button>
      </div>
    </div>
    <div class="table-container">
      <vxe-table
        align="center"
        :data="list"
        :height="height - 30"
        :loading="loading"
        ref="Table"
        show-overflow
        border="none"
        :row-config="{ isHover: true, keyField: 'id' }"
        :scroll-y="{ enabled: true, gt: 0 }"
        :auto-resize="false"
        class="modern-table"
      >
        <vxe-column type="checkbox" width="60" />
        <vxe-column type="seq" width="80" title="序号">
          <template #default="{ $rowIndex }">
            <div class="seq-number">{{ $rowIndex + 1 }}</div>
          </template>
        </vxe-column>

        <vxe-column field="systemName" title="所属系统" width="200">
          <template #default="{ row }">
            <div class="system-name">
              <div class="system-icon"></div>
              <span>{{ row.systemName }}</span>
            </div>
          </template>
        </vxe-column>

        <vxe-column field="title" title="流程名称" min-width="180">
          <template #default="{ row }">
            <div class="process-title">
              <Button type="text" @click="showProcessInfo(row)">
                {{ row.title }}
              </Button>
            </div>
          </template>
        </vxe-column>

        <vxe-column
          field="systemName"
          title="摘要信息"
          min-width="200"
          align="left"
        >
          <template #default="{ row }">
            <div class="summary-content">
              <div
                v-for="(item, index) in row.cardDataDTOS"
                :key="index"
                class="option-item"
              >
                <div class="option-key">{{ item.key }}：</div>
                <div class="option-value">{{ item.value }}</div>
              </div>
            </div>
          </template>
        </vxe-column>

        <vxe-column field="submitUser" title="发起人" width="140">
          <template #default="{ row }">
            <div class="submit-user">
              <div class="avatar-wrapper">
                <img
                  :src="row.submitUser.avatar"
                  alt="用户头像"
                  class="user-avatar"
                />
                <div class="avatar-border"></div>
              </div>
              <div class="user-info">
                <CustomTag :padding="8" class="user-tag">
                  {{ row.submitUser.nickname }}
                </CustomTag>
              </div>
            </div>
          </template>
        </vxe-column>

        <vxe-column field="createAt" title="发起时间" width="200">
          <template #default="{ row }">
            <div class="create-time">
              <i class="time-icon"></i>
              <span>{{ row.createAt }}</span>
            </div>
          </template>
        </vxe-column>

        <vxe-column field="processStatus" title="流程状态" width="120">
          <template #default="{ row }">
            <div class="status-wrapper">
              <CustomTag
                :padding="12"
                :customType="getProcessStatusTag(row.processStatus).type"
                class="status-tag"
              >
                <div class="status-content">
                  <div class="status-dot"></div>
                  <span>{{ getProcessStatusTag(row.processStatus).name }}</span>
                </div>
              </CustomTag>
            </div>
          </template>
        </vxe-column>
      </vxe-table>
    </div>

    <DetailsProcess
      v-if="processId"
      :isPublicManage="true"
      :processId="processId"
      @close="handleClose"
    />

    <!-- 批量审批 -->
    <Dialog
      v-model:visible="batchVisible"
      @cancel="cancelBatchApproval"
      title="批量审批"
      width="85vw"
      top="5vh"
      max-width="800px"
      max-height="90vh"
      :confirm-button-props="{ disabled: batchSelectedItems.length === 0 }"
      @close="handleCloseBatch"
    >
      <div class="batch-approval-container">
        <div v-if="batchSelectedItems.length > 0" class="batch-footer">
          <div class="action-note">
            <i class="warning-icon"></i>
            <span>批量审批操作将对所有选中项目执行相同的审批决定</span>
          </div>
        </div>

        <div class="batch-header">
          <div class="batch-title">
            <i class="batch-icon"></i>
            <span>已选择 {{ batchSelectedItems.length }} 个审批项目</span>
          </div>
          <div class="batch-subtitle">请确认以下项目进行批量审批操作</div>
        </div>

        <div class="batch-content">
          <div v-if="batchSelectedItems.length === 0" class="empty-state">
            <div class="empty-icon"></div>
            <div class="empty-text">暂无选择的审批项目</div>
          </div>

          <div v-else class="batch-items">
            <div
              v-for="(item, index) in batchSelectedItems"
              :key="item.id"
              class="batch-item"
            >
              <div class="item-header">
                <div class="item-number">{{ index + 1 }}</div>
                <div class="item-system">
                  <div class="system-dot"></div>
                  <span>
                    【 {{ (item as any).systemName || '未知系统' }} 】
                    {{ (item as any).title || '未知标题' }}
                  </span>
                </div>
                <button
                  class="remove-btn"
                  @click="removeBatchItem(index)"
                  title="移除此项"
                >
                  <i class="remove-icon"></i>
                </button>
              </div>

              <div class="item-content">
                <div class="item-details">
                  <div class="detail-row">
                    <div class="detail-label">发起人：</div>
                    <div class="detail-value">
                      <img
                        :src="item.submitUser.avatar"
                        :alt="item.submitUser.nickname"
                        class="mini-avatar"
                      />
                      <span>{{ item.submitUser.nickname }}</span>
                    </div>
                  </div>

                  <div class="detail-row">
                    <div class="detail-label">发起时间：</div>
                    <div class="detail-value">{{ item.createAt }}</div>
                  </div>

                  <div class="detail-row">
                    <div class="detail-label">当前状态：</div>
                    <div class="detail-value">
                      <div
                        class="mini-status-tag"
                        :class="getProcessStatusTag(item.processStatus).type"
                      >
                        <div class="mini-status-dot"></div>
                        <span>
                          {{ getProcessStatusTag(item.processStatus).name }}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div
                    v-if="
                      (item as any).cardDataDTOS &&
                      (item as any).cardDataDTOS.length > 0
                    "
                    class="detail-row"
                  >
                    <div class="detail-label">摘要：</div>
                    <div class="detail-value summary-info">
                      <div
                        v-for="(summary, sIndex) in (
                          item as any
                        ).cardDataDTOS.slice(0, 2)"
                        :key="sIndex"
                        class="summary-item"
                      >
                        {{ summary.key }}：{{ summary.value }}
                      </div>
                      <div
                        v-if="(item as any).cardDataDTOS.length > 2"
                        class="summary-more"
                      >
                        +{{ (item as any).cardDataDTOS.length - 2 }} 项更多信息
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 审批决定区域 -->
        <div
          v-if="batchSelectedItems.length > 0"
          class="approval-decision-section"
        >
          <div class="decision-header">
            <h3>审批决定</h3>
          </div>

          <div class="decision-content">
            <div class="decision-options">
              <div class="radio-group">
                <label
                  class="radio-option"
                  :class="{ active: approvalDecision === 'agree' }"
                >
                  <input
                    type="radio"
                    value="agree"
                    v-model="approvalDecision"
                    class="radio-input"
                  />
                  <div class="radio-custom">
                    <div class="radio-dot"></div>
                  </div>
                  <div class="radio-content">
                    <div class="radio-title">同意</div>
                    <div class="radio-desc">批准所有选中的审批项目</div>
                  </div>
                  <i class="option-icon agree-icon"></i>
                </label>

                <label
                  class="radio-option error"
                  :class="{ active: approvalDecision === 'reject' }"
                >
                  <input
                    type="radio"
                    value="reject"
                    v-model="approvalDecision"
                    class="radio-input"
                  />
                  <div class="radio-custom">
                    <div class="radio-dot"></div>
                  </div>
                  <div class="radio-content error">
                    <div class="radio-title">拒绝</div>
                    <div class="radio-desc">拒绝所有选中的审批项目</div>
                  </div>
                  <i class="option-icon reject-icon"></i>
                </label>
              </div>
            </div>

            <div class="comment-section">
              <div class="comment-label">
                <span>审批意见</span>
                <span class="comment-optional">(选填)</span>
              </div>
              <textarea
                v-model="approvalComment"
                class="comment-textarea"
                placeholder="请输入审批意见或备注信息..."
                rows="2"
                maxlength="500"
              ></textarea>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <Button size="small" @click="batchVisible = false">关闭</Button>
          <Button type="primary" size="small" @click="batchConfirm">
            确认
          </Button>
        </div>
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
// 宇航能力建设计划
import { useElementSize } from '@vueuse/core'

import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { Button, Dialog, FormLabel, SelectV2 } from '@monorepo/ui'

import { applyNodeApi } from '../../../oa/src/api/space-cloud-office-platform/documentManage'
import DetailsProcess from '../../../oa/src/views/H5/index.vue'
import CustomTag from '../../../planManage/src/components/CustomTag.vue'
import { getProcessStatusTag } from '../../../planManage/src/hooks'
import { handApplyCenterApi } from '../../api/space-cloud-office-platform/documentManage'
import { Record as RecordRow } from '../../api/space-cloud-office-platform/types/documentManageModel'
import { useUserStore } from '../../store/modules/user'

const userStore = useUserStore()

const tableData = ref<RecordRow[]>([])
const loading = ref(false)
const approvalCenterRef = ref()
const { height } = useElementSize(approvalCenterRef)
const Table = ref()

const props = defineProps({
  showMessage: {
    type: Boolean,
    default: false,
  },
})

const batchVisible = ref(false)
const batchSelectedItems = ref<RecordRow[]>([])
const approvalDecision = ref<'agree' | 'reject'>('agree')
const approvalComment = ref('')

const batchConfirm = () => {
  if (!userStore.userInfo?.userId) {
    return
  }

  // 这里可以添加批量审批的API调用
  const approvalData = {
    decision: approvalDecision.value,
    comment: approvalComment.value,
    items: batchSelectedItems.value,
  }
  console.log('批量审批数据：', approvalData)

  const promises = batchSelectedItems.value.map((item) => {
    return applyNodeApi({
      nodeId: item.nodeId,
      processStatus: approvalDecision.value === 'agree' ? 4 : 3,
      description: approvalComment.value,
      loginId: userStore.userInfo?.userId || '',
    })
  })

  Promise.all(promises).then((res) => {
    if (res.every((item: any) => item.status)) {
      ElMessage.success('批量审批成功')
      getList()
    }
  })

  // 重置表单
  batchVisible.value = false
  batchSelectedItems.value = []
  approvalDecision.value = 'agree'
  approvalComment.value = ''
}

const systemId = ref('')
const systemOptions = ref<{ label: string; value: string }[]>([])

const list = computed(() => {
  if (systemId.value) {
    return tableData.value.filter((item: any) => {
      return item.systemName === systemId.value
    })
  }

  return tableData.value
})

const getList = () => {
  loading.value = true
  // 获取选中
  const $table = Table.value
  if ($table) {
    selectRecords.value = $table.getCheckboxRecords()
  }

  console.log(selectRecords.value, '---selectRecords.value---')

  handApplyCenterApi({})
    .then((res) => {
      tableData.value = res.info.records

      const uniqueSystemNames = [
        ...new Set(res.info.records.map((item: any) => item.systemName)),
      ]
      systemOptions.value = uniqueSystemNames.map((name) => ({
        label: name,
        value: name,
      }))

      if (selectRecords.value.length > 0) {
        nextTick(() => {
          $table.setCheckboxRow(selectRecords.value, true)
        })
      }
    })
    .finally(() => {
      loading.value = false
    })
}

const processId = ref('')
const showProcessInfo = async (row: RecordRow) => {
  if (row.type != 3) {
    ElMessage.warning('功能接入中...')
    return
  }
  processId.value = ''
  setTimeout(() => {
    processId.value = row.id
  }, 1)
}

const handleClose = () => {
  processId.value = ''
  getList()
}

const handleBatch = () => {
  const $table = Table.value
  if ($table) {
    const selectRecords = $table.getCheckboxRecords()
    if (selectRecords.length === 0) {
      // 可以添加提示消息
      ElMessage.warning('请选择要审批的流程')
      return
    }
    batchSelectedItems.value = [...selectRecords]
    batchVisible.value = true
  }
}

// 从批量审批列表中移除项目
const removeBatchItem = (index: number) => {
  batchSelectedItems.value.splice(index, 1)
  if (batchSelectedItems.value.length === 0) {
    batchVisible.value = false
    approvalDecision.value = 'agree'
    approvalComment.value = ''
  }
}

const handleCloseBatch = () => {
  console.log('handleCloseBatch 11111111111111')
}

// 取消批量审批
const cancelBatchApproval = () => {
  batchVisible.value = false
  batchSelectedItems.value = []
  approvalDecision.value = 'agree'
  approvalComment.value = ''
}

let timer: any = null
const selectRecords = ref<RecordRow[]>([])
watch(
  [() => props.showMessage],
  (newVal) => {
    clearInterval(timer)
    console.log('props.showMessage', props.showMessage)

    if (newVal) {
      getList()

      timer = setInterval(() => {
        getList()
      }, 15000)
    }
  },
  {
    immediate: true,
  }
)

onBeforeUnmount(() => {
  clearInterval(timer)
})
</script>

<style scoped lang="scss">
.approval-center {
  height: 100%;

  .search-container {
    display: flex;
    justify-content: space-between;
    height: 30px;

    :deep(.picker-label-text) {
      font-size: 12px;
      font-weight: 400;
    }
  }

  .table-container {
    height: 100%;
    border-radius: 16px;
    overflow: hidden;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08);
    backdrop-filter: blur(10px);
    background: var(--bg-page);
  }

  :deep(.modern-table) {
    .vxe-table--render-wrapper {
      border-radius: 16px !important;
      background: var(--bg-page);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.1);
    }

    .vxe-table--header-wrapper {
      border-radius: 16px 16px 0 0 !important;

      .vxe-header--column {
        background: transparent !important;
        color: var(--text-primary) !important;
        font-weight: 600;
        font-size: 14px;
        text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);

        .vxe-cell {
          border-right: 1px solid rgba(255, 255, 255, 0.2) !important;

          &:last-child {
            border-right: none !important;
          }
        }
      }
    }

    .vxe-table--body-wrapper {
      background: var(--bg-page);

      .vxe-body--row {
        transition: all 0.3s ease;
        border-bottom: 1px solid var(--border-lighter) !important;

        &:hover {
          background: linear-gradient(
            90deg,
            var(--fill-light) 0%,
            rgba(24, 144, 255, 0.05) 100%
          ) !important;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
        }

        &:last-child {
          border-bottom: none !important;
        }

        .vxe-cell {
          padding: 16px 12px !important;
          border-right: 1px solid var(--border-lighter) !important;
          max-height: none !important;
          height: auto !important;

          &:last-child {
            border-right: none !important;
          }
        }
      }
    }

    .vxe-table--body-inner-wrapper {
      background: var(--bg-page);
    }

    .vxe-table--scroll-y-virtual {
      display: none;
    }
  }

  // 序号样式
  .seq-number {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    color: white;
    border-radius: 50%;
    font-weight: 600;
    font-size: 12px;
  }

  // 系统名称样式
  .system-name {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;

    .system-icon {
      width: 8px;
      height: 8px;
      background: var(--el-color-primary);
      border-radius: 50%;
      box-shadow: 0 0 6px rgba(12, 140, 233, 0.4);
    }

    span {
      color: var(--text-primary);
      font-weight: 500;
    }
  }

  // 流程标题样式
  .process-title {
    color: var(--text-primary);
    font-weight: 600;
    line-height: 1.4;
    word-break: break-word;
  }

  // 摘要内容样式
  .summary-content {
    .option-item {
      display: flex;
      padding: 6px 0;
      border-left: 3px solid transparent;
      padding-left: 8px;
      transition: all 0.2s ease;

      &:hover {
        border-left-color: var(--el-color-primary);
        background: rgba(12, 140, 233, 0.05);
        border-radius: 4px;
      }

      &:last-child {
        margin-bottom: 0;
      }

      .option-key {
        min-width: 80px;
        color: var(--text-regular);
        font-weight: 500;
        font-size: 13px;
      }

      .option-value {
        flex: 1;
        color: var(--text-primary);
        font-size: 13px;
        word-break: break-word;
      }
    }
  }

  // 发起人样式
  .submit-user {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;

    .avatar-wrapper {
      position: relative;

      .user-avatar {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        object-fit: cover;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
        transition: all 0.3s ease;

        &:hover {
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
        }
      }

      .avatar-border {
        position: absolute;
        top: -2px;
        left: -2px;
        right: -2px;
        bottom: -2px;
        border-radius: 50%;
        z-index: -1;
        opacity: 0;
        transition: opacity 0.3s ease;
      }

      &:hover .avatar-border {
        opacity: 1;
      }
    }

    .user-info {
      .user-tag {
        font-size: 12px;
        font-weight: 500;
      }
    }
  }

  // 创建时间样式
  .create-time {
    display: flex;
    align-items: center;
    gap: 6px;
    color: var(--text-regular);
    font-size: 13px;

    .time-icon {
      width: 14px;
      height: 14px;
      background: var(--text-regular);
      mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67V7z'/%3E%3C/svg%3E")
        no-repeat center;
      mask-size: contain;
    }
  }

  // 状态标签样式
  .status-wrapper {
    .status-tag {
      border-radius: 20px !important;
      font-weight: 500;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      transition: all 0.3s ease;

      &:hover {
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      }

      .status-content {
        display: flex;
        align-items: center;
        gap: 6px;

        .status-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: currentColor;
          animation: pulse 2s infinite;
        }
      }
    }
  }

  /* 自定义滚动条 */
  :deep(.vxe-table--body-wrapper) {
    scrollbar-width: thin;
    scrollbar-color: var(--fill-darker) var(--fill-light);

    &::-webkit-scrollbar {
      width: 8px !important;
      height: 8px !important;
    }

    &::-webkit-scrollbar-track {
      background: var(--fill-light) !important;
      border-radius: 4px;
    }

    &::-webkit-scrollbar-thumb {
      background: linear-gradient(
        135deg,
        var(--fill-darker) 0%,
        var(--border-dark) 100%
      ) !important;
      border-radius: 4px;
      transition: background 0.3s ease;

      &:hover {
        background: linear-gradient(
          135deg,
          var(--text-regular) 0%,
          var(--fill-darker) 100%
        ) !important;
      }
    }
  }
}

// 脉冲动画
@keyframes pulse {
  0% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
  100% {
    opacity: 1;
  }
}

// 响应式设计
@media (max-width: 1200px) {
  .approval-center {
    .table-container {
      border-radius: 12px;
    }

    :deep(.modern-table) {
      .vxe-table--render-wrapper {
        border-radius: 12px !important;
      }

      .vxe-table--header-wrapper {
        border-radius: 12px 12px 0 0 !important;
      }
    }
  }
}

@media (max-width: 768px) {
  .approval-center {
    padding: 8px;

    :deep(.modern-table) {
      .vxe-body--row {
        .vxe-cell {
          padding: 12px 8px !important;
        }
      }
    }

    .submit-user {
      flex-direction: column;
      gap: 4px;

      .avatar-wrapper .user-avatar {
        width: 24px;
        height: 24px;
      }
    }
  }
}

// 批量审批对话框样式
.batch-approval-container {
  max-height: calc(80vh - 30px);
  overflow: hidden;
  display: flex;
  flex-direction: column;

  .batch-header {
    display: flex;
    align-items: center;
    margin-bottom: 16px;
    padding: 6px;
    background: linear-gradient(
      135deg,
      var(--fill-light) 0%,
      rgba(12, 140, 233, 0.05) 100%
    );
    border-radius: 8px;
    border: 1px solid var(--border-lighter);
    flex-shrink: 0;

    .batch-title {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 16px;
      font-weight: 600;
      color: var(--text-primary);

      .batch-icon {
        width: 20px;
        height: 20px;
        background: var(--el-color-primary);
        mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z'/%3E%3C/svg%3E")
          no-repeat center;
        mask-size: contain;
      }
    }

    .batch-subtitle {
      color: var(--text-regular);
      font-size: 14px;
      margin-left: 30px;
    }
  }

  .batch-content {
    flex: 1;
    overflow-y: auto;
    padding-right: 8px;
    min-height: 0;

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 60px 20px;
      color: var(--text-placeholder);

      .empty-icon {
        width: 64px;
        height: 64px;
        background: var(--text-placeholder);
        opacity: 0.3;
        margin-bottom: 16px;
        mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z'/%3E%3C/svg%3E")
          no-repeat center;
        mask-size: contain;
      }

      .empty-text {
        font-size: 14px;
      }
    }

    .batch-items {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .batch-item {
      width: 40%;
      min-width: 40%;
      max-width: calc(50% - 8px);
      flex: 1;
      background: var(--fill-base);
      border: 1px solid var(--border-lighter);
      border-radius: 8px;
      overflow: hidden;
      transition: all 0.3s ease;

      &:hover {
        border-color: var(--el-color-primary);
        box-shadow: 0 4px 12px rgba(12, 140, 233, 0.1);
      }

      .item-header {
        display: flex;
        align-items: center;
        padding: 12px 16px 10px;
        background: var(--fill-light);
        border-bottom: 1px solid var(--border-lighter);

        .item-number {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 24px;
          height: 24px;
          background: var(--el-color-primary);
          color: white;
          border-radius: 50%;
          font-size: 12px;
          font-weight: 600;
          margin-right: 12px;
        }

        .item-system {
          display: flex;
          align-items: center;
          gap: 8px;
          flex: 1;

          .system-dot {
            width: 8px;
            height: 8px;
            background: var(--el-color-primary);
            border-radius: 50%;
            box-shadow: 0 0 6px rgba(12, 140, 233, 0.4);
          }

          span {
            color: var(--text-primary);
            font-weight: 500;
            font-size: 14px;
          }
        }

        .remove-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 28px;
          height: 28px;
          background: transparent;
          border: 1px solid var(--border-dark);
          border-radius: 6px;
          cursor: pointer;
          transition: all 0.2s ease;

          &:hover {
            background: var(--color-error-9);
            border-color: var(--color-error);

            .remove-icon {
              background: var(--color-error);
            }
          }

          .remove-icon {
            width: 14px;
            height: 14px;
            background: var(--text-regular);
            mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z'/%3E%3C/svg%3E")
              no-repeat center;
            mask-size: contain;
            transition: background 0.2s ease;
          }
        }
      }

      .item-content {
        padding: 12px 16px 16px;

        .item-title {
          font-size: 15px;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 12px;
          line-height: 1.4;
        }

        .item-details {
          display: flex;
          flex-direction: column;
          gap: 8px;

          .detail-row {
            display: flex;
            align-items: flex-start;
            gap: 12px;

            .detail-label {
              min-width: 70px;
              color: var(--text-regular);
              font-size: 13px;
              font-weight: 500;
            }

            .detail-value {
              flex: 1;
              color: var(--text-primary);
              font-size: 13px;
              display: flex;
              align-items: center;
              gap: 8px;

              .mini-avatar {
                width: 20px;
                height: 20px;
                border-radius: 50%;
                object-fit: cover;
                box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
              }

              .mini-status-tag {
                display: inline-flex;
                align-items: center;
                gap: 6px;
                padding: 4px 8px;
                border-radius: 12px;
                font-size: 12px;
                font-weight: 500;

                .mini-status-dot {
                  width: 6px;
                  height: 6px;
                  border-radius: 50%;
                  background: currentColor;
                }

                &.primary {
                  background: var(--color-primary-9);
                  color: var(--color-primary);
                  border: 1px solid var(--color-primary-8);
                }

                &.success {
                  background: var(--color-success-9);
                  color: var(--color-success);
                  border: 1px solid var(--color-success-8);
                }

                &.warning {
                  background: var(--color-warning-9);
                  color: var(--color-warning);
                  border: 1px solid var(--color-warning-8);
                }

                &.danger {
                  background: var(--color-error-9);
                  color: var(--color-error);
                  border: 1px solid var(--color-error-8);
                }

                &.info {
                  background: var(--color-info);
                  color: var(--text-regular);
                  border: 1px solid var(--color-info-dark);
                }
              }

              &.summary-info {
                flex-direction: column;
                align-items: flex-start;
                gap: 4px;

                .summary-item {
                  font-size: 12px;
                  color: var(--text-regular);
                  background: var(--fill-light);
                  padding: 2px 6px;
                  border-radius: 4px;
                }

                .summary-more {
                  font-size: 12px;
                  color: var(--text-placeholder);
                  font-style: italic;
                }
              }
            }
          }
        }
      }
    }

    // 自定义滚动条
    &::-webkit-scrollbar {
      width: 6px;
    }

    &::-webkit-scrollbar-track {
      background: var(--fill-light);
      border-radius: 3px;
    }

    &::-webkit-scrollbar-thumb {
      background: var(--fill-darker);
      border-radius: 3px;

      &:hover {
        background: var(--text-regular);
      }
    }
  }

  .batch-footer {
    border-radius: 6px;
    flex-shrink: 0;
    margin-bottom: 5px;

    .action-note {
      display: flex;
      align-items: center;
      gap: 8px;
      color: var(--color-warning);
      font-size: 13px;

      .warning-icon {
        width: 16px;
        height: 16px;
        background: var(--color-warning);
        mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z'/%3E%3C/svg%3E")
          no-repeat center;
        mask-size: contain;
      }
    }
  }

  // 审批决定区域样式
  .approval-decision-section {
    margin-top: 16px;
    padding: 16px;
    background: var(--fill-base);
    border: 1px solid var(--border-lighter);
    border-radius: 8px;
    flex-shrink: 0;

    .decision-header {
      margin-bottom: 16px;

      h3 {
        margin: 0 0 8px 0;
        font-size: 18px;
        font-weight: 600;
        color: var(--text-primary);
        display: flex;
        align-items: center;
        gap: 8px;

        &::before {
          content: '';
          width: 4px;
          height: 20px;
          background: var(--el-color-primary);
          border-radius: 2px;
        }
      }

      .decision-subtitle {
        color: var(--text-regular);
        font-size: 14px;
        margin-left: 12px;
      }
    }

    .decision-content {
      .decision-options {
        margin-bottom: 16px;

        .radio-group {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;

          .radio-option {
            min-width: 100px;
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 6px;
            background: var(--fill-light);
            border: 2px solid var(--border-lighter);
            border-radius: 12px;
            cursor: pointer;
            transition: all 0.3s ease;
            position: relative;

            &:hover {
              border-color: var(--el-color-primary);
              box-shadow: 0 4px 12px rgba(12, 140, 233, 0.1);
            }

            &.error {
              &:hover {
                border-color: var(--color-error) !important;
                box-shadow: 0 4px 12px rgba(255, 0, 0, 0.1) !important;
              }
            }

            &.active {
              border-color: var(--el-color-primary);
              background: rgba(12, 140, 233, 0.05);
              box-shadow: 0 4px 16px rgba(12, 140, 233, 0.15);

              .radio-custom .radio-dot {
                opacity: 1;
                transform: translate(-50%, -50%) scale(1);
              }

              &.error {
                border-color: var(--color-error) !important;
                box-shadow: 0 4px 12px rgba(255, 0, 0, 0.1) !important;
                transform: translateY(-2px);
              }

              .option-icon {
                opacity: 1;
                transform: scale(1.1);
              }
            }

            .radio-input {
              display: none;
            }

            .radio-custom {
              position: relative;
              width: 20px;
              height: 20px;
              border: 2px solid var(--border-dark);
              border-radius: 50%;
              transition: all 0.3s ease;

              .radio-dot {
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%) scale(0);
                width: 10px;
                height: 10px;
                background: var(--el-color-primary);
                border-radius: 50%;
                opacity: 0;
                transition: all 0.3s ease;
              }
            }

            .radio-content {
              flex: 1;
              display: flex;
              align-items: center;

              .radio-title {
                font-size: 16px;
                font-weight: 600;
                color: var(--text-primary);
                margin-right: 20px;
              }

              .radio-desc {
                font-size: 13px;
                color: var(--text-regular);
              }
            }

            .option-icon {
              width: 24px;
              height: 24px;
              opacity: 0.3;
              transition: all 0.3s ease;

              &.agree-icon {
                background: var(--color-success);
                mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z'/%3E%3C/svg%3E")
                  no-repeat center;
                mask-size: contain;
              }

              &.reject-icon {
                background: var(--color-error);
                mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z'/%3E%3C/svg%3E")
                  no-repeat center;
                mask-size: contain;
              }
            }
          }
        }
      }

      .comment-section {
        .comment-label {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 12px;
          font-size: 14px;
          font-weight: 500;
          color: var(--text-primary);

          .comment-optional {
            color: var(--text-placeholder);
            font-size: 12px;
            font-weight: normal;
          }
        }

        .comment-textarea {
          width: 100%;
          padding: 10px 12px;
          border: 2px solid var(--border-lighter);
          border-radius: 6px;
          font-size: 14px;
          color: var(--text-primary);
          background: var(--fill-base);
          resize: vertical;
          min-height: 80px;
          transition: all 0.3s ease;
          font-family: inherit;
          line-height: 1.5;

          &::placeholder {
            color: var(--text-placeholder);
          }

          &:focus {
            outline: none;
            border-color: var(--el-color-primary);
            box-shadow: 0 0 0 3px rgba(12, 140, 233, 0.1);
          }

          &:hover {
            border-color: var(--el-color-primary);
          }
        }

        .comment-counter {
          text-align: right;
          margin-top: 8px;
          font-size: 12px;
          color: var(--text-placeholder);
        }
      }
    }
  }
}
</style>
