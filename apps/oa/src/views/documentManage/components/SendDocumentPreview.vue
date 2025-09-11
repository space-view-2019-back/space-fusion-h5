<template>
  <div>
    <!-- 标题 -->
    <div class="header-status flex h-[80px] justify-between leading-[40px]">
      <!-- 当前状态 -->
      <div class="flex-1 text-center">
        <div class="label">当前状态</div>
        <div class="value flex items-center justify-center">
          <Tag :type="getStatusType(processInfo.processStatus)">
            {{ getStatus(processInfo.processStatus) }}
          </Tag>
        </div>
      </div>

      <!-- 发起人 -->
      <div class="flex-1 text-center">
        <div class="label">发起人</div>
        <div
          class="value flex items-center justify-center"
          v-if="processInfo.submitUser?.nickname"
        >
          <el-avatar
            class="mr-[5px]"
            shape="square"
            :size="20"
            :src="processInfo.submitUser.avatar"
          />
          {{ processInfo.submitUser.nickname }}
        </div>
      </div>

      <!-- 发起人部门 -->
      <div class="flex-1 text-center">
        <div class="label">发起人部门</div>
        <div class="value">{{ processInfo.department }}</div>
      </div>

      <!-- 流程版本号 -->
      <div class="flex-1 text-center">
        <div class="label">流程版本号</div>
        <div class="value">--</div>
      </div>
    </div>

    <!-- 内容 -->
    <div class="treat-info-container mt-[10px] min-h-[300px]">
      <!-- 标题 -->
      <div class="info-title text-center font-bold">发文申请</div>

      <!-- 发文传阅 -->
      <div class="form-item flex h-[60px] justify-between">
        <div
          class="form-label flex w-[30%] items-center justify-center text-center"
        >
          标题
        </div>

        <div class="header-title flex flex-1 flex-col overflow-y-auto p-[10px]">
          <!-- 文本容器，动态居中/顶部对齐 -->
          <div class="header-title m-auto break-words">
            {{ processInfo.obj.title }}
          </div>
        </div>
      </div>

      <!-- 附件份数 -->
      <div class="form-item flex h-[60px] justify-between">
        <div class="form-label flex w-[30%] items-center justify-center">
          附件份数
        </div>
        <div
          class="form-value flex h-full flex-1 items-center overflow-y-scroll px-[10px] break-words"
        >
          {{ processInfo.obj.fileCount }}
        </div>
      </div>

      <div class="form-item flex min-h-[300px] justify-between">
        <div class="form-label flex w-[30%] items-center justify-center">
          附件
        </div>
        <div class="flex-1 flex-wrap py-[10px] leading-[20px]">
          <div
            v-for="item in processInfo.obj.files"
            :key="item"
            class="mb-[10px] w-full cursor-pointer px-[10px] leading-[20px] hover:text-[#009aff]"
            @click="handlePreview(item)"
          >
            <el-alert :title="getFileName(item)" type="info" :closable="false">
              <template #title>
                <div class="flex items-center">
                  <div class="mr-[5px]">
                    <svg-icon :icon-class="getIcon(item)" size="16px" />
                  </div>
                  <div class="form-value">{{ getFileName(item) }}</div>
                </div>
              </template>
            </el-alert>
          </div>
        </div>
      </div>

      <!-- 紧急程度 -->
      <div class="form-item flex h-[60px] justify-between">
        <div class="form-label flex w-[30%] items-center justify-center">
          紧急程度
        </div>
        <div
          class="form-value flex h-full flex-1 items-center overflow-y-scroll px-[10px] break-words"
        >
          {{ UrgencyMap[processInfo.obj.urgency] }}
        </div>
      </div>

      <!-- 主 送 -->
      <div class="form-item flex h-[60px] justify-between">
        <div class="form-label flex w-[30%] items-center justify-center">
          主 送
        </div>
        <div
          class="form-value flex h-full flex-1 items-center overflow-y-scroll px-[10px] break-words"
        >
          {{ processInfo.obj.mainRecipient }}
        </div>
      </div>

      <!-- 抄送 -->
      <div class="form-item flex h-[60px] justify-between">
        <div class="form-label flex w-[30%] items-center justify-center">
          抄 送
        </div>
        <div
          class="form-value flex h-full flex-1 items-center overflow-y-scroll px-[10px] break-words"
        >
          {{ processInfo.obj.ccRecipient }}
        </div>
      </div>

      <!-- 发文编号 -->
      <div class="form-item flex h-[60px] justify-between">
        <div class="form-label flex w-[30%] items-center justify-center">
          发文编号
        </div>
        <div
          class="form-value flex h-full flex-1 items-center overflow-y-scroll px-[10px] break-words"
        >
          {{ processInfo.obj.officialNo }}
        </div>
      </div>
    </div>

    <!-- 审批进度 -->
    <div class="p-[10px]" v-if="showExamine">
      <TimeLine class="p-[10px]">
        <TimerLineItem
          v-for="(item, index) in processInfo.processNodeList"
          :key="index"
          :activity="item"
          :color="getColor(item.nodeStatus)"
        >
          <!-- 单人审批 -->
          <div v-if="item.handleInfos.length == 1" class="h-full">
            <div class="flex h-full items-center">
              <el-avatar
                shape="square"
                :size="40"
                :src="item.handleInfos[0].key || item.handleInfos[0].avatar"
              />
              <div class="ml-[10px] flex-1">
                <div class="text-(--text-regular)">
                  {{
                    item.handleInfos[0].nickname || item.handleInfos[0].label
                  }}
                  <span class="handleTime ml-[5px] text-(--text-placeholder)">
                    {{ item.handleInfos[0].handleTime }}
                  </span>
                </div>
                <div class="text-[12px] text-gray-500">
                  {{ item.nodeName }}
                </div>
                <div
                  class="text-[12px] text-(--text-placeholder)"
                  v-if="item.nodeStatus === ProcessStatus.COMPLETED"
                >
                  <span class="text-[#67c23a]">已同意</span>
                  <span v-if="item.handleInfos[0].description">
                    ({{ item.handleInfos[0].description }})
                  </span>
                </div>
                <div
                  class="text-[12px] text-(--text-placeholder)"
                  v-if="item.nodeStatus === ProcessStatus.REJECTED"
                >
                  <span class="text-[#f56c6c]">已拒绝</span>
                  <span v-if="item.handleInfos[0].description">
                    ({{ item.handleInfos[0].description }})
                  </span>
                </div>
                <div v-if="item.nodeStatus === ProcessStatus.IN_PROGRESS">
                  <span class="text-[#e6a23c]">处理中</span>
                  <Button
                    @click="handleDing(item.id)"
                    type="primary"
                    :link="true"
                    class="mt-0 ml-[10px] !p-[0]"
                    v-if="
                      processInfo.processStatus != ProcessStatus.REVOKED &&
                      item.handleInfos[0].id != User.userInfo?.userId
                    "
                  >
                    <svg-icon icon-class="DD" size="12px" color="transparent" />
                    <span class="text-[12px]">催一催</span>
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <!-- 多人审批 -->
          <div v-else-if="item.handleInfos.length > 1" class="h-full">
            <div>
              <!-- 表头 -->
              <div class="flex items-center">
                <div
                  class="mr-[10px] flex h-[40px] w-[40px] flex-wrap justify-between rounded-[4px] p-[2px]"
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
                  class="mr-[10px] flex h-[40px] w-[40px] flex-wrap justify-between rounded-[4px] p-[2px]"
                  v-else
                >
                  <div>
                    <el-avatar
                      :size="15"
                      :src="
                        item.handleInfos[0].key || item.handleInfos[0].avatar
                      "
                    />
                  </div>
                  <div>
                    <el-avatar
                      :size="15"
                      :src="
                        item.handleInfos[1].key || item.handleInfos[1].avatar
                      "
                    />
                  </div>
                  <div>
                    <el-avatar
                      :size="15"
                      :src="
                        item.handleInfos[2].key || item.handleInfos[2].avatar
                      "
                    />
                  </div>
                  <div
                    class="flex h-[10px] w-[15px] items-center justify-center"
                  >
                    ...
                  </div>
                </div>

                <div>
                  <div class="text-(--text-regular)">
                    {{ item.handleInfos.length }}位参与人
                  </div>
                  <div class="text-[12px] text-gray-500">
                    {{ item.nodeName }}
                  </div>
                </div>
              </div>
            </div>

            <!-- 表体 -->
            <div class="mt-[20px] pl-[50px]">
              <div
                v-for="user in item.handleInfos"
                :key="user.id"
                class="mb-[20px] h-[40px]"
              >
                <div class="flex h-full items-center">
                  <el-avatar
                    shape="square"
                    :size="40"
                    :src="user.key || user.avatar"
                  />
                  <div class="ml-[10px] flex-1">
                    <div class="text-(--text-regular)">
                      {{ user.nickname || user.label }}

                      <span
                        class="handleTime ml-[5px] text-(--text-placeholder)"
                      >
                        {{ user.handleTime }}
                      </span>
                    </div>
                    <div class="text-[12px] text-gray-500">
                      {{ user.nodeName }}
                    </div>
                    <div
                      class="text-[12px] text-(--text-placeholder)"
                      v-if="user.nodeStatus === ProcessStatus.COMPLETED"
                    >
                      <span class="text-[#67c23a]">已同意</span>
                      <span v-if="user.description">
                        ({{ user.description }})
                      </span>
                    </div>
                    <div
                      class="text-[12px] text-(--text-placeholder)"
                      v-if="user.nodeStatus === ProcessStatus.REJECTED"
                    >
                      <span class="text-[#f56c6c]">已拒绝</span>
                      <span v-if="user.description">
                        ({{ user.description }})
                      </span>
                    </div>
                    <div v-if="user.nodeStatus === ProcessStatus.IN_PROGRESS">
                      <span class="text-[#e6a23c]">处理中</span>
                      <Button
                        @click="handleDing(user.id)"
                        type="primary"
                        :link="true"
                        class="mt-0 ml-[10px] !p-[0]"
                        v-if="
                          processInfo.processStatus != ProcessStatus.REVOKED &&
                          user.id != User.userInfo?.userId
                        "
                      >
                        <svg-icon
                          icon-class="DD"
                          size="12px"
                          color="transparent"
                        />
                        <span class="text-[12px]">催一催</span>
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 空审批 -->
          <div v-else-if="!item.handleInfos.length" class="h-full">
            <div class="flex h-full items-center">
              <div class="h-[40px] w-[40px] rounded-[4px] bg-gray-200"></div>
              <div class="ml-[10px] flex-1">
                <div class="text-(--text-regular)">- -</div>
                <div class="text-[12px] text-gray-500">
                  {{ item.nodeName }}
                </div>
              </div>
            </div>
          </div>
        </TimerLineItem>
      </TimeLine>
    </div>
    <!-- 审批 -->
    <div
      class="examine absolute right-[0] bottom-[0] left-[0] flex justify-end"
      v-if="processInfo.nodeId || showRevoke"
    >
      <div class="flex-1">
        <Button @click="handleRevoke" v-if="showRevoke" type="warning">
          撤销
        </Button>
      </div>
      <div v-if="processInfo.nodeId && showAgree">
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

        <Button
          @click="handleApplyNode"
          type="primary"
          :disabled="!form.comment"
          v-if="isAgree"
        >
          提交
        </Button>
      </div>
    </div>

    <!-- 其他 -->
    <div v-if="examine && processInfo.nodeId" class="mb-[50px]" id="examine">
      <div class="form-value mb-[10px] items-center">
        <span
          class="form-value text-[#e6a23c]"
          v-if="isAgree === ProcessStatus.REVOKED"
        >
          【撤销】
        </span>
        <span
          class="form-value text-[#a9dfd8]"
          v-else-if="isAgree === ProcessStatus.COMPLETED"
        >
          【同意】
        </span>

        <span class="form-value text-[#f04631]" v-else>【拒绝】</span>
        审批意见
      </div>
      <div>
        <Input v-model="form.comment" :rows="2" type="textarea" />
      </div>
      <div class="form-text mt-[10px]">快速回复</div>
      <div class="mt-[10px]" v-auto-animate>
        <Tag
          v-for="item in useTags"
          :key="item"
          type="info"
          class="mr-[10px] mb-[10px] cursor-pointer"
          @click="handleTagClick(item)"
        >
          {{ item }}
        </Tag>
      </div>
    </div>

    <!-- 撤销弹窗 -->
    <ConfirmDialog
      v-model:visible="revokeDialogVisible"
      :title="`确定撤销【${processInfo.obj.title}】吗？`"
      :confirm-text="`撤销`"
      :confirm-type="`warning`"
      :loading="revokeLoading"
      :width="confirmDialogWidth"
      @confirm="handleRevokeConfirm"
    />
  </div>
</template>

<script lang="ts" setup>
import { computed, nextTick, ref, watch } from 'vue'

import type { TimelineItemProps } from 'element-plus'
import { ElMessage } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import {
  Button,
  ConfirmDialog,
  Input,
  Tag,
  TimeLine,
  TimerLineItem,
} from '@monorepo/ui'

import {
  applyNodeApi,
  revokeProcessApi,
  sendDingApi,
} from '@oa/api/space-cloud-office-platform/documentManage'
import { useUserStore } from '@oa/store'

import { UrgencyMap } from '../enum'
import { ProcessNodeColorMap, ProcessStatus, ProcessStatusMap } from '../enum'

const props = withDefaults(
  defineProps<{
    visible: boolean
    processInfo: any
    nodeId: number | string
    confirmDialogWidth?: string
    showExamine?: boolean
  }>(),
  {
    visible: false,
    processInfo: () => ({ obj: {}, processNodeList: [] }),
    confirmDialogWidth: '30%',
    nodeId: '',
    showExamine: true,
  }
)
const _visible = ref(false)

watch(
  () => props.visible,
  (newVal) => {
    _visible.value = newVal
  }
)

watch(
  () => _visible.value,
  (newVal) => {
    if (!newVal) {
      form.value.comment = ''
      isAgree.value = undefined
      examine.value = false
    }
    emit('update:visible', newVal)
  }
)

watch(
  () => props.processInfo,
  (newVal) => {
    if (newVal.processStatus == ProcessStatus.COMPLETED) {
      emit('revoke')
    }
  },
  {
    deep: true,
  }
)

const User = useUserStore()
const tags = ref(['确认', '收到', '已合适', '情况属实', '辛苦了'])
// 拒绝Tabs
const rejectTabs = ref([
  '材料不全',
  '资质不符',
  '违反规定',
  '格式错误',
  '风险过高',
  '内容不符',
  '预算不足',
])

const useTags = computed(() => {
  if (isAgree.value == ProcessStatus.REJECTED) {
    return rejectTabs.value
  }
  return tags.value
})

const form = ref({
  comment: '',
})

const getColor = (nodeStatus: number) => {
  return ProcessNodeColorMap[nodeStatus as keyof typeof ProcessNodeColorMap]
}

const data = ref({
  title: '李偲琦发起的传阅申请',
})

const emit = defineEmits([
  'update:visible',
  'preview',
  'applyNodeSuccess',
  'revoke',
])

const handleClose = () => {
  emit('update:visible', false)
}

interface ActivityType extends Partial<TimelineItemProps> {
  content: string
}

const handleDing = async (nodeId: string | number) => {
  const res = await sendDingApi(nodeId)
  if (res.status) {
    ElMessage.success('已发送钉钉通知')
  } else {
    ElMessage.error(res.msg)
  }
}

const handleTagClick = (item: string) => {
  form.value.comment += item
}

// 预览
const handlePreview = (item: any) => {
  emit('preview', item)
}

const examine = ref(false)
// 是否拒绝
const isAgree = ref()

// 滚动到审批进度
const scrollToExamine = () => {
  nextTick(() => {
    const scrollElement = document.querySelector('#examine')
    if (scrollElement) {
      scrollElement.scrollIntoView({ behavior: 'smooth' })
    }
  })
}

const handleReject = () => {
  isAgree.value = ProcessStatus.REJECTED
  examine.value = true
  // 滚动到审批进度
  scrollToExamine()
}

const revokeDialogVisible = ref(false)
const handleRevoke = () => {
  isAgree.value = ProcessStatus.REVOKED
  revokeDialogVisible.value = true
}

const revokeLoading = ref(false)
const handleRevokeConfirm = async () => {
  try {
    revokeLoading.value = true
    const res = await revokeProcessApi(props.nodeId)
    if (res.status) {
      ElMessage.success('撤销成功')
      emit('applyNodeSuccess')
      emit('revoke')
    } else {
      ElMessage.error(res.msg)
    }
  } catch (error) {
    ElMessage.error('撤销失败')
  } finally {
    revokeLoading.value = false
    revokeDialogVisible.value = false
  }
}

const handleAgree = () => {
  isAgree.value = ProcessStatus.COMPLETED
  examine.value = true
  // 滚动到审批进度
  scrollToExamine()
}

const loading = ref(false)
const handleApplyNode = async () => {
  if (!User.userInfo?.userId) {
    return
  }
  loading.value = true
  try {
    const res = await applyNodeApi({
      nodeId: props.processInfo.nodeId,
      processStatus: isAgree.value,
      description: form.value.comment,
      loginId: User.userInfo?.userId,
    })
    if (res.status) {
      ElMessage.success('审批成功')
      form.value.comment = ''
      examine.value = false

      isAgree.value = ''
      emit('applyNodeSuccess')
      emit('revoke')
    } else {
      ElMessage.error(res.msg)
    }
  } catch (error) {
    ElMessage.error('审批失败')
  } finally {
    loading.value = false
  }
}

// 获取审批结果类型
const getStatusType = (status: number) => {
  switch (status) {
    case ProcessStatus.COMPLETED:
      return 'success'
    case ProcessStatus.REJECTED:
      return 'danger'
    case ProcessStatus.IN_PROGRESS:
      return 'primary'
    case ProcessStatus.UN_START:
      return 'info'
    case ProcessStatus.REVOKED:
      return 'warning'
    default:
      return 'warning'
  }
}

const getStatus = (status: number) => {
  // @ts-ignore
  return ProcessStatusMap[status] || status
}

// 撤销按钮
const showRevoke = computed(() => {
  // 判断是否是本人创建
  return (
    props.processInfo.submitUser?.id == User.userInfo?.userId &&
    // 不是撤销状态
    props.processInfo.processStatus != ProcessStatus.REVOKED &&
    // 不是拒绝状态
    props.processInfo.processStatus != ProcessStatus.REJECTED &&
    // 不是完成状态
    props.processInfo.processStatus != ProcessStatus.COMPLETED
  )
})

// 同意按钮
const showAgree = computed(() => {
  return (
    // 不是撤销状态
    props.processInfo.processStatus != ProcessStatus.REVOKED &&
    // 不是拒绝状态
    props.processInfo.processStatus != ProcessStatus.REJECTED &&
    // 不是完成状态
    props.processInfo.processStatus != ProcessStatus.COMPLETED
  )
})

const getFileName = (file: string) => {
  return file.split('/').pop()
}

const getIcon = (file: string) => {
  if (file.includes('.pdf')) {
    return 'pdf'
  }

  if (file.includes('.docx') || file.includes('.doc')) {
    return 'docx'
  }

  if (file.includes('.xlsx') || file.includes('.xls')) {
    return 'excel'
  }
}
</script>

<style lang="scss" scoped>
.treat-info {
  .header-status {
    border: 1px solid var(--border-dark);

    .label {
      height: 40px;
      line-height: 40px;
      color: var(--text-regular);
      border-right: 1px solid var(--border-dark);
      border-bottom: 1px solid var(--border-dark);
    }

    .value {
      height: 40px;
      line-height: 40px;
      border-right: 1px solid var(--border-dark);
    }
  }

  :deep(.el-drawer__header) {
    padding: 20px !important;
    border-bottom: 1px solid var(--border-dark);

    .el-drawer__title {
      color: var(--text-primary);
    }
  }

  :deep(.el-overlay) {
    position: absolute !important;
    background: none !important;

    .el-drawer__header {
      margin-bottom: 0;
    }
  }

  .treat-info-container {
    border: 2px solid #f04631;

    .form-item {
      border-bottom: 1px solid #f04631;

      &:last-child {
        border-bottom: none;
      }
    }

    .form-label {
      font-size: var(--text-16);
      color: #f04631;
      border-right: 1px solid #f04631;
    }

    .info-title {
      height: 80px;
      font-size: var(--text-24);
      line-height: 80px;
      color: #f04631;
      border-bottom: 1px solid #f04631;
    }
  }
}

.examine {
  z-index: 999999;
  padding: 5px 10px;
  background-color: var(--fill-dark);
}
</style>
