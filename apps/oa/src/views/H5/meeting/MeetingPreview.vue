<template>
  <div>
    <div v-if="processInfo?.processNodeList">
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
            <Avatar
              :size="20"
              :src="processInfo.submitUser.avatar"
              :label="processInfo.submitUser.nickname"
            />
            {{ processInfo.submitUser.nickname }}
          </div>
        </div>

        <!-- 发起人部门 -->
        <div class="flex-1 text-center">
          <div class="label">发起人部门</div>
          <div class="value !px-14">{{ processInfo.department }}</div>
        </div>

        <!-- 流程版本号 -->
        <!-- <div class="flex-1 text-center">
          <div class="label">流程版本号</div>
          <div class="value">--</div>
        </div> -->
      </div>

      <!-- 会议室详情 -->
      <ConferenceFormDetails :form="processInfo.obj" />
      <!-- 审批进度 -->
      <div class="item-title">
        <div class="form-label">审批进度</div>
      </div>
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
                <Avatar
                  :src="item.handleInfos[0].key || item.handleInfos[0].avatar"
                  :label="
                    item.handleInfos[0].nickname || item.handleInfos[0].label
                  "
                />

                <div class="ml-[10px] flex-1">
                  <div class="text-[#3f3f46]">
                    {{
                      item.handleInfos[0].nickname || item.handleInfos[0].label
                    }}
                    <span class="handleTime ml-[5px] text-[#a8abb2]">
                      {{ item.handleInfos[0].handleTime }}
                    </span>
                  </div>
                  <div class="text-[12px] text-[#3f3f46]">
                    {{ item.nodeName }}
                  </div>
                  <div
                    class="text-[12px] text-[#a8abb2]"
                    v-if="item.nodeStatus === ProcessStatus.COMPLETED"
                  >
                    <span class="text-[#67c23a]">已同意</span>
                    <span v-if="item.handleInfos[0].description">
                      ({{ item.handleInfos[0].description }})
                    </span>
                  </div>
                  <div
                    class="text-[12px] text-[#a8abb2]"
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
                      @click="handleDing(item.handleInfos[0].nodeId)"
                      type="primary"
                      :link="true"
                      class="dd-send mt-0 ml-[10px] !p-[0]"
                      v-if="
                        processInfo.processStatus != ProcessStatus.REVOKED &&
                        item.handleInfos[0].id != User.userInfo?.userId
                      "
                    >
                      <svg-icon icon-class="DD" size="12px" color="#409eff" />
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
                      <Avatar
                        :size="15"
                        :src="user.key || user.avatar"
                        :label="user.nickname || user.label"
                      />
                    </div>
                  </div>

                  <div
                    class="mr-[10px] flex h-[40px] w-[40px] flex-wrap justify-between rounded-[4px] p-[2px]"
                    v-else
                  >
                    <div>
                      <Avatar
                        :src="
                          item.handleInfos[0].key || item.handleInfos[0].avatar
                        "
                        :label="
                          item.handleInfos[0].nickname ||
                          item.handleInfos[0].label
                        "
                        :size="15"
                      />
                    </div>
                    <div>
                      <Avatar
                        :src="
                          item.handleInfos[1].key || item.handleInfos[1].avatar
                        "
                        :label="
                          item.handleInfos[1].nickname ||
                          item.handleInfos[1].label
                        "
                        :size="15"
                      />
                    </div>
                    <div>
                      <Avatar
                        :src="
                          item.handleInfos[2].key || item.handleInfos[2].avatar
                        "
                        :label="
                          item.handleInfos[2].nickname ||
                          item.handleInfos[2].label
                        "
                        :size="15"
                      />
                    </div>
                    <div
                      class="flex h-[10px] w-[15px] items-center justify-center"
                    >
                      ...
                    </div>
                  </div>

                  <div>
                    <div class="text-[#3f3f46]">
                      {{ item.handleInfos.length }}位参与人
                    </div>
                    <div class="text-[12px] text-[#3f3f46]">
                      {{ item.nodeName }}
                    </div>
                  </div>
                </div>
              </div>

              <!-- 表体 -->
              <div class="mt-[20px] flex flex-wrap gap-40 pl-[50px]">
                <div
                  v-for="user in item.handleInfos"
                  :key="user.id"
                  class="mb-[20px]"
                >
                  <div class="relative h-full items-center text-center">
                    <Avatar
                      :src="user.key || user.avatar"
                      :label="user.nickname || user.label"
                    />
                    <div class="flex-1">
                      <div class="text-center text-[#3f3f46]">
                        {{ user.nickname || user.label }}

                        <span class="handleTime ml-[5px] text-[#a8abb2]">
                          {{ user.handleTime }}
                        </span>
                      </div>
                      <div class="text-[12px] text-[#3f3f46]">
                        {{ user.nodeName }}
                      </div>
                      <div
                        class="text-[12px] text-[#a8abb2]"
                        v-if="user.nodeStatus === ProcessStatus.COMPLETED"
                      >
                        <span class="text-[#67c23a]">已同意</span>
                        <span v-if="user.description">
                          ({{ user.description }})
                        </span>
                      </div>
                      <div
                        class="text-[12px] text-[#a8abb2]"
                        v-if="user.nodeStatus === ProcessStatus.REJECTED"
                      >
                        <span class="text-[#f56c6c]">已拒绝</span>
                        <span v-if="user.description">
                          ({{ user.description }})
                        </span>
                      </div>

                      <div
                        v-if="user.nodeStatus === ProcessStatus.IN_PROGRESS"
                        class="flex items-center"
                      >
                        <div
                          class="absolute top-[-5px] right-0 z-[1] h-[10px] w-[10px] rounded-[50%] bg-[#e6a23c]"
                        ></div>
                        <Button
                          @click="handleDing(user.nodeId)"
                          type="primary"
                          :link="true"
                          class="dd-send mt-0 !p-[0]"
                          v-if="
                            processInfo.processStatus !=
                              ProcessStatus.REVOKED &&
                            user.id != User.userInfo?.userId
                          "
                        >
                          <svg-icon
                            icon-class="DD"
                            size="12px"
                            color="#409eff"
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
                  <div class="text-[#3f3f46]">- -</div>
                  <div class="text-[12px] text-[#3f3f46]">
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
            @click="handleAgree"
            type="success"
            v-if="isAgree != ProcessStatus.COMPLETED || !isAgree"
          >
            同意
          </Button>
          <Button
            @click="handleReject"
            type="danger"
            v-if="isAgree != ProcessStatus.REJECTED || !isAgree"
          >
            拒绝
          </Button>
          <Button
            @click="handleApplyNode"
            type="primary"
            :disabled="!isAgree"
            v-if="isAgree"
          >
            提交
          </Button>
        </div>
      </div>

      <!-- 其他 -->
      <div v-if="examine && processInfo.nodeId" class="mb-[50px]" id="examine">
        <div class="form-value mb-[10px]">
          <span
            class="form-value text-[#67c23a]"
            v-if="isAgree === ProcessStatus.COMPLETED"
          >
            【同意】
          </span>
          <span class="form-value text-[#f04631]" v-else>【拒绝】</span>
          <span class="text-[#000]">审批意见</span>
        </div>
        <div>
          <Input v-model="form.comment" :rows="2" type="textarea" />
        </div>
        <div class="form-text mt-[10px]">快速回复</div>
        <div class="mt-[10px]">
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
    </div>

    <!-- 撤销弹窗 -->
    <ConfirmDialog
      v-model:visible="revokeDialogVisible"
      :title="`确定撤销【${processInfo.obj.subject}】吗？`"
      :confirm-text="`撤销`"
      :confirm-type="`warning`"
      :loading="revokeLoading"
      :width="confirmDialogWidth"
      @confirm="handleRevokeConfirm"
    />
  </div>
</template>

<script lang="ts" setup>
import { computed, nextTick, onBeforeMount, ref, watch } from 'vue'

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

import Avatar from '@oa/components/Avatar.vue'

import {
  applyNodeApi,
  revokeProcessApi,
  sendDingApi,
} from '@oa/api/space-cloud-office-platform/documentManage'
import { useUserStore } from '@oa/store'

import { ProcessNodeColorMap, ProcessStatus, ProcessStatusMap } from '../enum'
import ConferenceFormDetails from './ConferenceFormDetails.vue'

const props = withDefaults(
  defineProps<{
    visible: boolean
    processInfo: any
    nodeId: string | number
    confirmDialogWidth?: string
    showExamine: boolean
  }>(),
  {
    visible: false,
    processInfo: () => ({ obj: {}, processNodeList: [] }),
    nodeId: '',
    confirmDialogWidth: '30%',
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
    emit('update:visible', newVal)
  }
)

const User = useUserStore()
onBeforeMount(() => {
  User.getUserInfo()
})
// 确认tags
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

const emit = defineEmits([
  'update:visible',
  'preview',
  'applyNodeSuccess',
  'getList',
])

const handleClose = () => {
  emit('update:visible', false)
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

const handleReject = () => {
  isAgree.value = ProcessStatus.REJECTED
  examine.value = true
  // 滚动到审批进度
  nextTick(() => {
    const scrollElement = document.querySelector('#examine')
    if (scrollElement) {
      scrollElement.scrollIntoView({ behavior: 'smooth' })
    }
  })
}

const handleAgree = () => {
  isAgree.value = ProcessStatus.COMPLETED
  examine.value = true
  // 滚动到审批进度
  nextTick(() => {
    const scrollElement = document.querySelector('#examine')
    if (scrollElement) {
      scrollElement.scrollIntoView({ behavior: 'smooth' })
    }
  })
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
      emit('getList')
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

const revokeLoading = ref(false)
const handleRevokeConfirm = async () => {
  try {
    revokeLoading.value = true
    const res = await revokeProcessApi(props.nodeId)
    if (res.status) {
      ElMessage.success('撤销成功')
      examine.value = false
      form.value.comment = ''
      emit('applyNodeSuccess')
      emit('getList')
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

const revokeDialogVisible = ref(false)
const handleRevoke = () => {
  isAgree.value = ProcessStatus.REVOKED
  // examine.value = true
  // // 滚动到审批进度
  // scrollToExamine()
  revokeDialogVisible.value = true
}

// 撤销按钮
const showRevoke = computed(() => {
  // 判断流程状态
  if (
    // 不是撤销状态
    props.processInfo.processStatus != ProcessStatus.REVOKED &&
    // 不是拒绝状态
    props.processInfo.processStatus != ProcessStatus.REJECTED
  ) {
    // 判断是否是提交人
    if (props.processInfo.submitUser?.id == User.userInfo?.userId) {
      return true
    }

    // 判断是否是协同人
    if (props.processInfo.obj?.collaboratorUserIds) {
      if (typeof props.processInfo.obj?.collaboratorUserIds == 'string') {
        const collaboratorUserIds = JSON.parse(
          props.processInfo.obj?.collaboratorUserIds
        )
        if (collaboratorUserIds.includes(User.userInfo?.userId)) {
          return true
        }
      }
    }
  }
  return false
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

const handleDing = async (nodeId: string | number) => {
  const res = await sendDingApi(nodeId)
  if (res.status) {
    ElMessage.success('已发送钉钉通知')
  } else {
    ElMessage.error(res.msg)
  }
}
</script>

<style lang="scss" scoped>
.treat-info {
  .header-status {
    border: 1px solid #d4d7de;
    border-right: none;

    .label {
      height: 40px;
      line-height: 40px;
      color: #3f3f46;
      border-right: 1px solid #d4d7de;
      border-bottom: 1px solid #d4d7de;
    }

    .value {
      color: #27272a;
      height: 40px;
      line-height: 40px;
      border-right: 1px solid #d4d7de;
    }
  }

  :deep(.el-drawer__header) {
    padding: 20px !important;
    border-bottom: 1px solid #d4d7de;

    .el-drawer__title {
      color: #27272a;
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

.item-title {
  margin-top: 10rem;
  .form-label {
    color: #27272a;
    font-weight: bold;
    font-size: var(--text-14);
  }
}

.examine {
  z-index: 99999999;
  padding: 5px 10px;
  background-color: #fff;
}
:deep(.el-dialog) {
  .el-dialog__title {
    font-size: 14rem !important;
  }
}

.dd-send {
  &:hover {
    :deep(use) {
      fill: #285381;
    }
  }
}

:deep(.el-textarea__inner) {
  color: #000 !important;
}
</style>
