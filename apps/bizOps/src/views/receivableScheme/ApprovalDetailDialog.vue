<template>
  <Dialog
    v-model:visible="dialogFormVisible"
    fullscreen
    :title="`审批详情（${schemeName}）`"
    :close-on-click-modal="false"
    destroy-on-close
  >
    <div class="approval-detail-pc" v-if="processInfo">
      <!-- 两栏布局 -->
      <div class="flex flex-1 gap-4">
        <!-- 左栏：基本信息和表单内容 -->
        <div class="left-panel flex-1 overflow-y-auto pr-4">
          <!-- 标题状态栏 -->
          <div class="header-status mb-4 grid grid-cols-4 gap-4">
            <!-- 当前状态 -->
            <div class="status-item">
              <div class="label">当前状态</div>
              <div class="value">
                <Tag :type="getStatusType(processInfo.processStatus)">
                  {{ getStatus(processInfo.processStatus) }}
                </Tag>
              </div>
            </div>

            <!-- 发起人 -->
            <div class="status-item">
              <div class="label">发起人</div>
              <div class="value" v-if="processInfo.submitUser?.nickname">
                <el-avatar
                  class="mr-2"
                  shape="square"
                  :size="20"
                  :src="processInfo.submitUser.avatar"
                />
                {{ processInfo.submitUser.nickname }}
              </div>
            </div>

            <!-- 发起人部门 -->
            <div class="status-item">
              <div class="label">发起人部门</div>
              <div class="value">
                {{ processInfo.submitUser?.department || '--' }}
              </div>
            </div>

            <!-- 流程版本号 -->
            <div class="status-item">
              <div class="label">流程版本号</div>
              <div class="value">--</div>
            </div>
          </div>

          <!-- 内容区域 -->
          <div class="content-container">
            <!-- 标题 -->
            <div class="content-title">
              <span>收款计划申请</span>
              <Tag
                v-if="getOperationTypeByRowId(processInfo.obj.id) !== 0"
                :type="
                  getOperationType(getOperationTypeByRowId(processInfo.obj.id))
                    .type
                "
                size="small"
                class="ml-2"
              >
                {{
                  getOperationType(getOperationTypeByRowId(processInfo.obj.id))
                    .text
                }}
              </Tag>
            </div>

            <!-- 计划名称 -->
            <div class="form-item">
              <div class="form-label">计划名称</div>
              <div class="form-value">
                <div>{{ processInfo.obj.schemeName }}</div>
                <div
                  class="diff-value"
                  v-if="getDiffValue(processInfo.obj.id, 'schemeName')"
                >
                  {{ getDiffValue(processInfo.obj.id, 'schemeName') }}
                </div>
              </div>
            </div>

            <!-- 节点列表 -->
            <div class="form-item table-item">
              <div class="form-label">节点列表</div>
              <div class="form-value">
                <vxe-table
                  :data="processInfo.obj.nodeList"
                  border="inner"
                  stripe
                  size="small"
                  :row-config="{ isCurrent: true, isHover: true }"
                  max-height="400px"
                  align="center"
                >
                  <vxe-column type="seq" width="70" title="序号">
                    <template #default="{ row, $rowIndex }">
                      <div class="seq-container">
                        <div class="operation-type-tag">
                          <Tag
                            v-if="getOperationTypeByRowId(row.id) !== 0"
                            :type="
                              getOperationType(getOperationTypeByRowId(row.id))
                                .type
                            "
                            size="small"
                            effect="plain"
                          >
                            {{
                              getOperationType(getOperationTypeByRowId(row.id))
                                .text
                            }}
                          </Tag>
                        </div>
                        <div>{{ $rowIndex + 1 }}</div>
                      </div>
                    </template>
                  </vxe-column>
                  <vxe-column
                    field="projectNumber"
                    title="项目编号"
                    min-width="120"
                  >
                    <template #default="{ row }">
                      <div>{{ row.projectNumber || '-' }}</div>
                      <div
                        class="diff-value"
                        v-if="getDiffValue(row.id, 'projectNumber')"
                      >
                        {{ getDiffValue(row.id, 'projectNumber') }}
                      </div>
                    </template>
                  </vxe-column>
                  <vxe-column
                    field="contractNumber"
                    title="合同编号"
                    min-width="120"
                  >
                    <template #default="{ row }">
                      <div>{{ row.contractNumber || '-' }}</div>
                      <div
                        class="diff-value"
                        v-if="getDiffValue(row.id, 'contractNumber')"
                      >
                        {{ getDiffValue(row.id, 'contractNumber') }}
                      </div>
                    </template>
                  </vxe-column>
                  <vxe-column field="nodeName" title="节点名称" min-width="150">
                    <template #default="{ row }">
                      <div>{{ row.nodeName }}</div>
                      <div
                        class="diff-value"
                        v-if="getDiffValue(row.id, 'nodeName')"
                      >
                        {{ getDiffValue(row.id, 'nodeName') }}
                      </div>
                    </template>
                  </vxe-column>
                  <vxe-column
                    field="nodeAmount"
                    title="节点金额（万）"
                    min-width="120"
                  >
                    <template #default="{ row }">
                      <div class="amount">{{ row.nodeAmount }}</div>
                      <div
                        class="diff-value"
                        v-if="getDiffValue(row.id, 'nodeAmount')"
                      >
                        {{ getDiffValue(row.id, 'nodeAmount') }}
                      </div>
                    </template>
                  </vxe-column>
                  <vxe-column
                    field="plannedDate"
                    title="原计划到款时间"
                    min-width="120"
                  >
                    <template #default="{ row }">
                      <div>{{ row.plannedDate || '-' }}</div>
                      <div
                        class="diff-value"
                        v-if="getDiffValue(row.id, 'plannedDate')"
                      >
                        {{ getDiffValue(row.id, 'plannedDate') }}
                      </div>
                    </template>
                  </vxe-column>
                  <vxe-column
                    field="actualAmount"
                    title="已到款金额（万）"
                    min-width="130"
                  >
                    <template #default="{ row }">
                      <div class="amount">{{ row.actualAmount || 0 }}</div>
                      <div
                        class="diff-value"
                        v-if="getDiffValue(row.id, 'actualAmount')"
                      >
                        {{ getDiffValue(row.id, 'actualAmount') }}
                      </div>
                    </template>
                  </vxe-column>
                  <vxe-column
                    field="actualDate"
                    title="实际到款时间"
                    min-width="120"
                  >
                    <template #default="{ row }">
                      <div>{{ row.actualDate || '-' }}</div>
                      <div
                        class="diff-value"
                        v-if="getDiffValue(row.id, 'actualDate')"
                      >
                        {{ getDiffValue(row.id, 'actualDate') }}
                      </div>
                    </template>
                  </vxe-column>
                  <vxe-column
                    field="actualSubAmount"
                    title="实际到款差额（万）"
                    min-width="130"
                  >
                    <template #default="{ row }">
                      <div class="amount">{{ row.actualSubAmount || 0 }}</div>
                      <div
                        class="diff-value"
                        v-if="getDiffValue(row.id, 'actualSubAmount')"
                      >
                        {{ getDiffValue(row.id, 'actualSubAmount') }}
                      </div>
                    </template>
                  </vxe-column>
                  <vxe-column
                    field="actualSubDay"
                    title="提前/超期到款天数"
                    min-width="140"
                  >
                    <template #default="{ row }">
                      <div>{{ row.actualSubDay || '-' }}</div>
                      <div
                        class="diff-value"
                        v-if="getDiffValue(row.id, 'actualSubDay')"
                      >
                        {{ getDiffValue(row.id, 'actualSubDay') }}
                      </div>
                    </template>
                  </vxe-column>
                  <vxe-column field="versionId" title="版本号" min-width="180">
                    <template #default="{ row }">
                      <div>{{ row.versionId || '-' }}</div>
                      <div
                        class="diff-value"
                        v-if="getDiffValue(row.id, 'versionId')"
                      >
                        {{ getDiffValue(row.id, 'versionId') }}
                      </div>
                    </template>
                  </vxe-column>
                </vxe-table>
              </div>
            </div>

            <!-- 创建时间 -->
            <div class="form-item">
              <div class="form-label">创建时间</div>
              <div class="form-value">
                {{ processInfo.obj.createdAt }}
              </div>
            </div>
          </div>
        </div>

        <!-- 右栏：审批进度 -->
        <div class="right-panel w-[480px] overflow-y-auto">
          <div class="approval-progress">
            <div class="section-title mb-4">审批进度</div>
            <TimeLine>
              <el-timeline-item
                v-for="(item, index) in processInfo.processNodeList"
                :key="index"
                :activity="item"
                :color="getColor(item.nodeStatus)"
              >
                <!-- 单人审批 -->
                <div v-if="item.handleInfos.length == 1">
                  <div class="flex items-start">
                    <el-avatar
                      shape="square"
                      :size="40"
                      :src="
                        item.handleInfos[0].key || item.handleInfos[0].avatar
                      "
                    />
                    <div class="ml-3 flex-1">
                      <div class="text-base font-medium">
                        {{
                          item.handleInfos[0].nickname ||
                          item.handleInfos[0].label
                        }}
                        <span class="ml-2 text-sm text-(--text-placeholder)">
                          {{ item.handleInfos[0].handleTime }}
                        </span>
                      </div>
                      <div class="mt-1 text-sm text-(--text-regular)">
                        {{ item.nodeName }}
                      </div>
                      <div
                        class="mt-1 text-sm"
                        v-if="item.nodeStatus === ProcessStatus.COMPLETED"
                      >
                        <span class="text-(--success-color)">已同意</span>
                        <span
                          v-if="item.handleInfos[0].description"
                          class="text-(--text-placeholder)"
                        >
                          ({{ item.handleInfos[0].description }})
                        </span>
                      </div>
                      <div
                        class="mt-1 text-sm"
                        v-if="item.nodeStatus === ProcessStatus.REJECTED"
                      >
                        <span class="text-(--error-color)">已拒绝</span>
                        <span
                          v-if="item.handleInfos[0].description"
                          class="text-(--text-placeholder)"
                        >
                          ({{ item.handleInfos[0].description }})
                        </span>
                      </div>
                      <div
                        class="mt-1 flex items-center text-sm"
                        v-if="item.nodeStatus === ProcessStatus.IN_PROGRESS"
                      >
                        <span class="text-(--warning-color)">处理中</span>
                        <Button
                          @click="handleDing(item)"
                          type="primary"
                          :link="true"
                          class="mt-0 ml-2 !p-0"
                          v-if="
                            processInfo.processStatus !=
                              ProcessStatus.REVOKED &&
                            item.handleInfos[0].id != User.userInfo?.userId
                          "
                        >
                          <svg-icon icon-class="DD" />
                          <span class="text-sm">催一催</span>
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- 多人审批 -->
                <div v-else-if="item.handleInfos.length > 1">
                  <div>
                    <!-- 表头 -->
                    <div class="mb-4 flex items-center">
                      <div
                        class="mr-3 flex h-[40px] w-[40px] flex-wrap justify-between rounded bg-(--fill-light) p-1"
                        v-if="item.handleInfos.length < 5"
                      >
                        <div v-for="user in item.handleInfos" :key="user.id">
                          <el-avatar
                            shape="square"
                            :size="15"
                            :src="user.key || user.avatar"
                          />
                        </div>
                      </div>

                      <div
                        class="mr-3 flex h-[40px] w-[40px] flex-wrap justify-between rounded bg-(--fill-light) p-1"
                        v-else
                      >
                        <div>
                          <el-avatar
                            :size="15"
                            :src="
                              item.handleInfos[0].key ||
                              item.handleInfos[0].avatar
                            "
                          />
                        </div>
                        <div>
                          <el-avatar
                            :size="15"
                            :src="
                              item.handleInfos[1].key ||
                              item.handleInfos[1].avatar
                            "
                          />
                        </div>
                        <div>
                          <el-avatar
                            :size="15"
                            :src="
                              item.handleInfos[2].key ||
                              item.handleInfos[2].avatar
                            "
                          />
                        </div>
                        <div
                          class="flex h-[15px] w-[15px] items-center justify-center text-xs"
                        >
                          ...
                        </div>
                      </div>

                      <div>
                        <div class="text-base font-medium">
                          {{ item.handleInfos.length }}位参与人
                        </div>
                        <div class="text-sm text-(--text-regular)">
                          {{ item.nodeName }}
                        </div>
                      </div>
                    </div>

                    <!-- 表体 -->
                    <div class="space-y-4 pl-12">
                      <div
                        v-for="user in item.handleInfos"
                        :key="user.id"
                        class="flex items-start"
                      >
                        <el-avatar
                          shape="square"
                          :size="40"
                          :src="user.key || user.avatar"
                        />
                        <div class="ml-3 flex-1">
                          <div class="text-base font-medium">
                            {{ user.nickname || user.label }}
                            <span
                              class="ml-2 text-sm text-(--text-placeholder)"
                            >
                              {{ user.handleTime }}
                            </span>
                          </div>
                          <div class="mt-1 text-sm text-(--text-regular)">
                            {{ user.nodeName }}
                          </div>
                          <div
                            class="mt-1 text-sm"
                            v-if="user.nodeStatus === ProcessStatus.COMPLETED"
                          >
                            <span class="text-(--success-color)">已同意</span>
                            <span
                              v-if="user.description"
                              class="text-(--text-placeholder)"
                            >
                              ({{ user.description }})
                            </span>
                          </div>
                          <div
                            class="mt-1 text-sm"
                            v-if="user.nodeStatus === ProcessStatus.REJECTED"
                          >
                            <span class="text-(--error-color)">已拒绝</span>
                            <span
                              v-if="user.description"
                              class="text-(--text-placeholder)"
                            >
                              ({{ user.description }})
                            </span>
                          </div>
                          <div
                            class="mt-1 flex items-center text-sm"
                            v-if="user.nodeStatus === ProcessStatus.IN_PROGRESS"
                          >
                            <span class="text-(--warning-color)">处理中</span>
                            <Button
                              @click="handleDing(user)"
                              type="primary"
                              :link="true"
                              class="mt-0 ml-2 !p-0"
                              v-if="
                                processInfo.processStatus !=
                                  ProcessStatus.REVOKED &&
                                user.id != User.userInfo?.userId
                              "
                            >
                              <svg-icon icon-class="DD" />
                              <span class="text-sm">催一催</span>
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- 空审批 -->
                <div v-else-if="!item.handleInfos.length">
                  <div class="flex items-center">
                    <div
                      class="h-[40px] w-[40px] rounded bg-(--fill-darker)"
                    ></div>
                    <div class="ml-3 flex-1">
                      <div class="text-base font-medium">- -</div>
                      <div class="mt-1 text-sm text-(--text-regular)">
                        {{ item.nodeName }}
                      </div>
                    </div>
                  </div>
                </div>
              </el-timeline-item>
            </TimeLine>
          </div>
        </div>
      </div>

      <!-- 审批操作按钮 -->
      <div class="examine-actions" v-if="processInfo.nodeId || showRevoke">
        <div class="flex items-center justify-between">
          <div class="flex-1">
            <Button @click="handleRevoke" v-if="showRevoke" type="warning">
              撤销
            </Button>
          </div>
          <div v-if="processInfo.nodeId && showAgree" class="space-x-2">
            <Button
              @click="handleReject"
              type="danger"
              v-if="isAgree != ProcessStatus.REJECTED || !isAgree"
            >
              拒绝
            </Button>
            <Button
              @click="handleAgree"
              type="success"
              v-if="isAgree != ProcessStatus.COMPLETED || !isAgree"
            >
              同意
            </Button>

            <Button @click="handleApplyNode" type="primary" v-if="isAgree">
              提交
            </Button>
          </div>
        </div>
      </div>

      <!-- 审批意见输入区 -->
      <div
        v-if="examine && processInfo.nodeId"
        class="examine-input-section"
        id="examine"
      >
        <div class="mb-3 font-medium">
          <span
            class="text-(--warning-color)"
            v-if="isAgree === ProcessStatus.REVOKED"
          >
            【撤销】
          </span>
          <span
            class="text-(--success-color)"
            v-else-if="isAgree === ProcessStatus.COMPLETED"
          >
            【同意】
          </span>

          <span class="text-(--error-color)" v-else>【拒绝】</span>
          审批意见
        </div>
        <div>
          <Input v-model="form.comment" :rows="2" type="textarea" />
        </div>
        <div class="mt-3 text-sm text-(--text-regular)">快速回复</div>
        <div class="mt-2 flex flex-wrap gap-2">
          <Tag
            v-for="item in useTags"
            :key="item"
            type="info"
            class="cursor-pointer"
            @click="handleTagClick(item)"
          >
            {{ item }}
          </Tag>
        </div>
      </div>

      <!-- 撤销弹窗 -->
      <ConfirmDialog
        v-model:visible="revokeDialogVisible"
        :title="`确定撤销【${processInfo?.obj?.schemeName}】吗？`"
        :confirm-text="`撤销`"
        :confirm-type="`warning`"
        :loading="revokeLoading"
        width="400px"
        @confirm="handleRevokeConfirm"
      />
    </div>
  </Dialog>
</template>
<script lang="ts" setup>
import { ProcessInfoData } from '@bizOps/api/process'
import {
  applyNodeApi,
  revokeProcessApi,
  sendDingApi,
} from '@common/api/space-cloud-office-platform/documentManage'
import { useUserStore } from '@common/store'
import {
  ProcessNodeColorMap,
  ProcessStatus,
  ProcessStatusMap,
} from '@oa/views/H5/enum'

import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import {
  Button,
  ConfirmDialog,
  Dialog,
  Input,
  Tag,
  TimeLine,
} from '@monorepo/ui'

import eventbus from '@/utils/eventbus'

type TagType = 'primary' | 'success' | 'warning' | 'info' | 'danger'

// 操作类型映射
const OPERATION_TYPE_MAP: Record<number, { type: TagType; text: string }> = {
  0: { type: 'info', text: '无变化' },
  1: { type: 'success', text: '新增' },
  2: { type: 'primary', text: '编辑' },
  3: { type: 'danger', text: '删除' },
}

// 审批标签
const APPROVE_TAGS = ['确认', '收到', '已合适', '情况属实', '辛苦了']

// 拒绝标签
const REJECT_TAGS = [
  '材料不全',
  '资质不符',
  '违反规定',
  '格式错误',
  '风险过高',
  '内容不符',
  '预算不足',
]

// ==================== Hooks ====================
const User = useUserStore()

// ==================== 工具函数 ====================
const getOperationType = (
  operationType: number
): { type: TagType; text: string } => {
  return OPERATION_TYPE_MAP[operationType] || OPERATION_TYPE_MAP[0]
}

const getOperationTypeByRowId = (rowId: string | number): number => {
  return processInfo.value?.obj?.diffJsonData?.[rowId]?.operationType ?? 0
}

const getDiffValue = (
  rowId: string | number,
  field: string
): string | undefined => {
  return processInfo.value?.obj?.diffJsonData?.[rowId]?.jsonData?.[field]
}

const getStatusType = (status: ProcessStatus): TagType => {
  const statusTypeMap: Record<ProcessStatus, TagType> = {
    [ProcessStatus.COMPLETED]: 'success',
    [ProcessStatus.REJECTED]: 'danger',
    [ProcessStatus.IN_PROGRESS]: 'primary',
    [ProcessStatus.UN_START]: 'info',
    [ProcessStatus.REVOKED]: 'warning',
  }
  return statusTypeMap[status] || 'warning'
}

const getStatus = (status: ProcessStatus): string => {
  return ProcessStatusMap[status] || String(status)
}

const getColor = (nodeStatus: ProcessStatus): string => {
  return ProcessNodeColorMap[nodeStatus] || 'var(--el-color-info)'
}

// ==================== 响应式数据 ====================
const dialogFormVisible = ref(false)
const processInfo = ref<(ProcessInfoData & { processId: string }) | null>(null)
const schemeName = ref<string>('')
const form = ref({ comment: '' })
const examine = ref(false)
const isAgree = ref<ProcessStatus | undefined>()
const revokeDialogVisible = ref(false)
const revokeLoading = ref(false)
const loading = ref(false)

// ==================== 计算属性 ====================
/**
 * 根据审批状态动态显示标签
 */
const useTags = computed(() => {
  return isAgree.value === ProcessStatus.REJECTED ? REJECT_TAGS : APPROVE_TAGS
})

/**
 * 是否显示撤销按钮
 */
const showRevoke = computed(() => {
  if (!processInfo.value) return false
  return (
    processInfo.value?.submitUser?.id === User.userInfo?.userId &&
    processInfo.value.processStatus !== ProcessStatus.REVOKED &&
    processInfo.value.processStatus !== ProcessStatus.REJECTED &&
    processInfo.value.processStatus !== ProcessStatus.COMPLETED
  )
})

/**
 * 是否显示同意按钮
 */
const showAgree = computed(() => {
  return (
    processInfo.value?.processStatus !== ProcessStatus.REVOKED &&
    processInfo.value?.processStatus !== ProcessStatus.REJECTED &&
    processInfo.value?.processStatus !== ProcessStatus.COMPLETED
  )
})

// ==================== 监听器 ====================
watch(
  () => dialogFormVisible.value,
  (newVal) => {
    if (!newVal) {
      form.value.comment = ''
      isAgree.value = undefined
      examine.value = false
    }
  }
)

// ==================== 业务方法 ====================
/**
 * 发送钉钉催办通知
 */
const handleDing = async (node: any) => {
  let nodeId = ''
  if (node.handleInfos) {
    nodeId = node.handleInfos[0].nodeId
  } else {
    nodeId = node.nodeId
  }
  const res = await sendDingApi(nodeId)
  if (res.status) {
    ElMessage.success('已发送钉钉通知')
  } else {
    // ElMessage.error(res.msg)
  }
}

/**
 * 点击标签添加到评论
 */
const handleTagClick = (item: string) => {
  form.value.comment += item
}

/**
 * 滚动到审批区域
 */
const scrollToExamine = () => {
  nextTick(() => {
    const scrollElement = document.querySelector('#examine')
    if (scrollElement) {
      scrollElement.scrollIntoView({ behavior: 'smooth' })
    }
  })
}

/**
 * 拒绝审批
 */
const handleReject = () => {
  isAgree.value = ProcessStatus.REJECTED
  examine.value = true
  form.value.comment = ''
  scrollToExamine()
}

/**
 * 同意审批
 */
const handleAgree = () => {
  isAgree.value = ProcessStatus.COMPLETED
  examine.value = true
  form.value.comment = ''
  scrollToExamine()
}

/**
 * 撤销流程
 */
const handleRevoke = () => {
  revokeDialogVisible.value = true
}

/**
 * 确认撤销
 */
const handleRevokeConfirm = async () => {
  try {
    revokeLoading.value = true
    const res = await revokeProcessApi(processInfo.value!.processId)
    if (res.status) {
      ElMessage.success('撤销成功')
      dialogFormVisible.value = false
      eventbus.$emit('queryTable')
    }
  } catch (error) {
    // ElMessage.error('撤销失败')
  } finally {
    revokeLoading.value = false
    revokeDialogVisible.value = false
  }
}

/**
 * 提交审批
 */
const handleApplyNode = async () => {
  if (!User.userInfo?.userId) {
    ElMessage.warning('用户信息异常')
    return
  }

  if (!isAgree.value) {
    ElMessage.warning('请选择审批结果')
    return
  }

  if (!processInfo.value?.nodeId) {
    ElMessage.warning('节点信息异常')
    return
  }

  loading.value = true
  try {
    const res = await applyNodeApi({
      nodeId: processInfo.value.nodeId,
      processStatus: isAgree.value,
      description: form.value.comment,
      loginId: User.userInfo.userId,
    })

    if (res.status) {
      ElMessage.success('审批成功')
      eventbus.$emit('queryTable')
      form.value.comment = ''
      examine.value = false
      isAgree.value = undefined
      dialogFormVisible.value = false
      // 刷新表格
    }
  } catch (error) {
    // ElMessage.error('审批失败')
  } finally {
    loading.value = false
  }
}

// ==================== 生命周期 ====================
onMounted(() => {
  eventbus.$on(
    'openApprovalDetailDialog',
    (data: { processInfo: any; schemeName: string }) => {
      processInfo.value = data.processInfo
      schemeName.value = data.schemeName
      dialogFormVisible.value = true
    }
  )
})

onBeforeUnmount(() => {
  eventbus.$off('openApprovalDetailDialog')
})
</script>

<style scoped lang="scss">
:deep(.el-dialog__footer) {
  display: none !important;
}
.approval-detail-pc {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 80px);
  padding: 0 20px;

  .left-panel {
    .header-status {
      .status-item {
        padding: 16px;
        border: 1px solid var(--border-color);
        border-radius: 4px;
        background-color: var(--fill-light);

        .label {
          font-size: 14px;
          color: var(--text-regular);
          margin-bottom: 8px;
        }

        .value {
          display: flex;
          align-items: center;
          font-size: 14px;
          color: var(--text-primary);
          font-weight: 500;
        }
      }
    }

    .content-container {
      border: 2px solid var(--el-color-primary);
      border-radius: 4px;

      .content-title {
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
        height: 48px;
        font-size: 16px;
        font-weight: bold;
        color: var(--el-color-primary);
        border-bottom: 1px solid var(--el-color-primary);
      }

      .form-item {
        display: flex;
        min-height: 48px;
        border-bottom: 1px solid var(--el-color-primary);

        &:last-child {
          border-bottom: none;
        }

        &.table-item {
          flex-direction: column;

          .form-label {
            width: 100%;
            border-right: none;
            border-bottom: 1px solid var(--el-color-primary);
          }

          .form-value {
            width: 100%;
            padding: 10px;
          }
        }

        .form-label {
          width: 150px;
          padding: 12px 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 14px;
          color: var(--el-color-primary);
          border-right: 1px solid var(--el-color-primary);
          background-color: color-mix(
            in srgb,
            var(--el-color-primary) 5%,
            transparent
          );
          font-weight: 500;
        }

        .form-value {
          flex: 1;
          padding: 12px 16px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          font-size: 14px;
          color: var(--text-primary);
          word-break: break-all;

          .diff-value {
            color: var(--text-placeholder);
            font-size: 12px;
            margin-top: 4px;
          }
        }
      }

      .seq-container {
        position: relative;
        padding-top: 20px;
        min-height: 32px;

        .operation-type-tag {
          position: absolute;
          top: -8px;
          left: -8px;
          transform: scale(0.85);
        }
      }

      .amount {
        font-weight: 600;
        color: var(--primary-color);
      }
    }
  }

  .right-panel {
    border-left: 1px solid var(--text-placeholder);
    padding-left: 20px;

    .section-title {
      font-size: 16px;
      font-weight: bold;
      color: var(--text-primary);
    }

    .approval-progress {
      :deep(.timeline) {
        padding: 0;
      }
    }
  }

  // 审批操作按钮区域
  .examine-actions {
    margin-top: 20px;
    padding: 16px;
    border-top: 1px solid var(--text-placeholder);
    // background-color: var(--fill-light);
  }

  // 审批意见输入区域
  .examine-input-section {
    margin-top: 20px;
    padding: 16px;
    border: 1px solid var(--border-color);
    border-radius: 4px;
    background-color: var(--fill-lighter);
  }
}
</style>
