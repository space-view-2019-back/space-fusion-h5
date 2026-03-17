<template>
  <div class="drawer-content" ref="drawRef" @mousewheel="scrollChange">
    <div class="ml-4 text-base font-bold">节点信息</div>
    <Form :model="form" label-width="140px" label-position="left">
      <FormItem label="类型：" label-width="98">
        <span>{{ getNodeTypeLabel(nodeDetails.nodeType) }}</span>
      </FormItem>
      <FormItem label="名称：" label-width="98">
        <Input
          v-model="form.name"
          @change="changeProcessName"
          :disabled="
            Boolean(
              workFlowStore.isJoinNodeWatchOnly ||
                getDisableEdit ||
                !hasEditAuth
            )
          "
        >
          <template
            #append
            v-if="nodeDetails.nodeType !== NodeTypeEnum.MILEPOST"
          >
            <el-icon class="star" v-if="nodeDetails.techGroupType === 'star'">
              <StarFilled />
            </el-icon>
            <div
              class="triangle"
              v-else-if="nodeDetails.techGroupType === 'triangle'"
            ></div>
            <div class="square" v-else></div>
          </template>
        </Input>
      </FormItem>
      <FormItem
        label="节点专业组："
        label-width="98"
        v-if="nodeDetails.nodeType !== NodeTypeEnum.MILEPOST"
      >
        <span>{{ getTechGroup(nodeDetails.techGroup) }}</span>
      </FormItem>
      <!-- 工作类型和预计工时放在这里 -->
      <FormItem
        label="工作类型："
        label-width="98"
        v-if="nodeDetails.nodeType !== NodeTypeEnum.MILEPOST"
      >
        <el-select
          v-model="workTypeValue"
          placeholder="请选择工作类型"
          clearable
          @change="changeWorkType"
          :disabled="Boolean(changeWorkDurationDisabled || getDisableEdit)"
        >
          <el-option
            v-for="item in workTypeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </FormItem>
      <FormItem
        label="预计工时："
        label-width="98"
        v-if="nodeDetails.nodeType !== NodeTypeEnum.MILEPOST"
      >
        <div class="estimate-work-duration-form">
          <el-input-number
            v-model="estimateWorkDurationValue"
            :min="0"
            :max="9999"
            :precision="1"
            :step="0.5"
            controls-position="right"
            @change="changeEstimateWorkDuration"
            :disabled="Boolean(changeWorkDurationDisabled || getDisableEdit)"
          />
          <span class="ml-2">小时</span>
        </div>
      </FormItem>
      <FormItem
        label=""
        label-width="0"
        class="node-attribute"
        v-if="nodeDetails.nodeType !== NodeTypeEnum.MILEPOST"
      >
        <div class="node-attribute-content">
          <div class="square-inner flex">
            <div class="item">
              <div
                class="absolute top-8 left-4 scale-90 text-(--error-color)"
                v-if="isOverFlow(nodeDetails.scheduledStartTime)"
              >
                已超过流程结束时间
              </div>
              <div>预计最早开始时间</div>
              <div
                class="time"
                :class="{
                  'time-no-access':
                    nodeDetails.accessStatus == AccessStatusEnum.NO_ACCESS,
                }"
                v-for="item in nodeDetails.scheduledStartTime?.split(' ')"
                :key="item"
              >
                {{ item }}
              </div>
            </div>
            <div class="item">
              <div class="duty-user">
                <span>责任人</span>
                <Cascader
                  v-model:model-value="currentDutyUserId"
                  :options="user.userList"
                  :show-all-levels="false"
                  @change="changeDutyPerson"
                  :clearable="false"
                  filterable
                  :disabled="
                    Boolean(
                      workFlowStore.isJoinNodeWatchOnly ||
                        form.accessStatus === AccessStatusEnum.NO_ACCESS ||
                        getDisableEdit ||
                        !hasEditAuth
                    )
                  "
                />
              </div>
              <div class="approveUser">
                <span>审核人</span>
                <Cascader
                  v-model:model-value="approveUserId"
                  :options="user.userList"
                  :show-all-levels="false"
                  @change="changeApprover"
                  :clearable="false"
                  filterable
                  :disabled="
                    Boolean(
                      workFlowStore.isJoinNodeWatchOnly ||
                        form.accessStatus === AccessStatusEnum.NO_ACCESS ||
                        getDisableEdit ||
                        !hasEditAuth
                    )
                  "
                />
              </div>
            </div>
            <div class="item">
              <div
                class="absolute top-8 left-4 scale-90 text-(--error-color)"
                v-if="isOverFlow(nodeDetails.scheduledEndTime)"
              >
                已超过流程结束时间
              </div>
              <div>预计最早结束时间</div>
              <div
                class="time"
                :class="{
                  'time-no-access':
                    nodeDetails.accessStatus == AccessStatusEnum.NO_ACCESS,
                }"
                v-for="item in nodeDetails.scheduledEndTime?.split(' ')"
                :key="item"
              >
                {{ item || '-' }}
              </div>
            </div>
            <div class="item">
              <div
                class="absolute top-8 left-4 scale-90 text-(--error-color)"
                v-if="isOverFlow(nodeDetails.scheduledLastStartTime)"
              >
                已超过流程结束时间
              </div>
              <div>预计最晚开始时间</div>
              <div
                class="time"
                :class="{
                  'time-no-access':
                    nodeDetails.accessStatus == AccessStatusEnum.NO_ACCESS,
                }"
                v-for="item in nodeDetails.scheduledLastStartTime?.split(' ')"
                :key="item"
              >
                {{ item || '-' }}
              </div>
            </div>
            <div class="estimated-duration item" v-loading="durationLoading">
              <div>预计工期</div>
              <div class="estimated-duration-days">
                <el-input-number
                  :model-value="estimatedDuration.days"
                  :min="0"
                  :max="999"
                  controls-position="right"
                  @change="changeWorkDuration($event, 'day')"
                  :disabled="
                    Boolean(changeWorkDurationDisabled || getDisableEdit)
                  "
                />
                <span>天</span>
              </div>
              <div class="estimated-duration-hours">
                <el-input-number
                  :model-value="estimatedDuration.hours"
                  :min="0"
                  :max="23.9"
                  :precision="1"
                  :step="0.1"
                  controls-position="right"
                  @change="changeWorkDuration($event, 'hour')"
                  :disabled="
                    Boolean(changeWorkDurationDisabled || getDisableEdit)
                  "
                />
                <span>时</span>
              </div>
            </div>
            <div class="item">
              <div
                class="absolute top-8 left-4 scale-90 text-(--error-color)"
                v-if="isOverFlow(nodeDetails.scheduledLastEndTime)"
              >
                已超过流程结束时间
              </div>
              <div>预计最晚结束时间</div>
              <div
                class="time"
                :class="{
                  'time-no-access':
                    nodeDetails.accessStatus == AccessStatusEnum.NO_ACCESS,
                }"
                v-for="item in nodeDetails.scheduledLastEndTime?.split(' ')"
                :key="item"
              >
                {{ item || '-' }}
              </div>
            </div>
            <div class="item">
              <div>实际开始时间</div>
              <div
                class="time"
                v-for="item in nodeDetails.actualStartTime?.split(' ')"
                :key="item"
              >
                {{ item || '-' }}
              </div>
            </div>
            <div class="item">
              <div>实际工期</div>
              <div>{{ actualDuration }}</div>
              <div class="delay-desc">{{ nodeDetails.delayDescription }}</div>
            </div>
            <div class="item">
              <div>实际结束时间</div>
              <div
                class="time"
                v-for="item in nodeDetails.actualEndTime?.split(' ')"
                :key="item"
              >
                {{ item || '-' }}
              </div>
            </div>
          </div>
        </div>
      </FormItem>
      <FormItem
        label="节点状态："
        v-if="nodeDetails.nodeType !== NodeTypeEnum.MILEPOST"
      >
        <span class="node-status" :class="getClass(nodeDetails.nodeStatus)">
          {{ getNodeText }}
        </span>
      </FormItem>
      <FormItem
        label="是否接入："
        v-if="nodeDetails.nodeType !== NodeTypeEnum.MILEPOST"
      >
        <Switch
          :model-value="form.accessStatus"
          :active-value="AccessStatusEnum.ACCESS"
          :inactive-value="AccessStatusEnum.NO_ACCESS"
          @change="changeAccessStatus"
          v-loading="accessStatusLoading"
          :disabled="
            Boolean(
              hasNodeJoin ||
                workFlowStore.isJoinNodeWatchOnly ||
                accessStatusLoading ||
                [
                  StatusEnum.START,
                  StatusEnum.APPLY,
                  StatusEnum.COMPLETE,
                ].includes(nodeDetails.nodeStatus) ||
                getDisableEdit ||
                !hasEditAuth
            )
          "
        />
      </FormItem>
      <FormItem
        label="创建节点子流程："
        v-if="
          nodeDetails.nodeType !== NodeTypeEnum.MILEPOST &&
          workFlowStore.currentFlow === 'flowMainData' &&
          form.accessStatus === AccessStatusEnum.ACCESS
        "
      >
        <div class="associated-sub" v-if="hasJoinProcess">
          <div v-for="(item, index) in joinProcessList" :key="index">
            <Button
              type="primary"
              link
              :loading="joinProcessLoading"
              @click="getJoinProcess(item.tarNodeId)"
              :disabled="!hasEditAuth"
            >
              {{ item.joinName }}
            </Button>
            <Popconfirm
              title="确认删除子流程?"
              :icon="WarningFilled"
              icon-color="#f56c6c"
              @confirm="deleteJoinProcess"
              width="180"
              v-if="!getDisableEdit && hasEditAuth"
            >
              <template #reference>
                <el-button link>
                  <el-icon><CloseBold /></el-icon>
                </el-button>
              </template>
            </Popconfirm>
          </div>
        </div>
        <Button
          v-else
          :disabled="
            hasJoinNode ||
            [StatusEnum.START, StatusEnum.APPLY, StatusEnum.COMPLETE].includes(
              nodeDetails.nodeStatus
            ) ||
            Boolean(getDisableEdit) ||
            !hasEditAuth
          "
          type="primary"
          class="associated-subprocess"
          @click="createSubProcess"
        >
          创建节点子流程
        </Button>
      </FormItem>
      <FormItem
        label="关联流程节点："
        v-if="
          nodeDetails.nodeType !== NodeTypeEnum.MILEPOST &&
          workFlowStore.currentFlow === 'flowMainData' &&
          form.accessStatus === AccessStatusEnum.ACCESS
        "
      >
        <Button
          type="primary"
          class="associated-subprocess"
          @click="joinNode"
          :disabled="
            hasJoinProcess ||
            [StatusEnum.START, StatusEnum.APPLY, StatusEnum.COMPLETE].includes(
              nodeDetails.nodeStatus
            ) ||
            Boolean(getDisableEdit) ||
            !hasEditAuth
          "
        >
          关联流程节点
        </Button>
        <div class="associated-sub-btns" v-if="hasJoinNode">
          <div
            class="associated-sub-item"
            v-for="(item, index) in joinNodeList"
            :key="index"
          >
            <Tooltip effect="dark" :content="item.joinName" placement="top">
              <Button
                class="link-node-name"
                type="primary"
                link
                :loading="joinNodeLoading"
                @click="getFlowByJoinNodeId(item)"
                :disabled="!hasEditAuth"
              >
                {{
                  item.joinName.length > 9
                    ? `${item.joinName.slice(0, 9)}...`
                    : `${item.joinName || '未知的节点名称'}`
                }}
              </Button>
            </Tooltip>

            <Popconfirm
              :title="`确认解除 “${item.joinName || '未知的节点名称'}” 的节点关联?`"
              :icon="WarningFilled"
              @confirm="deleteJoinNode(item.tarNodeId)"
              width="180"
              v-if="!getDisableEdit && hasEditAuth"
            >
              <template #reference>
                <Button link>
                  <el-icon><CloseBold /></el-icon>
                </Button>
              </template>
            </Popconfirm>
          </div>
        </div>
      </FormItem>
      <FormItem label="被关联的流程节点：" v-if="hasNodeJoin">
        <div class="flex flex-wrap">
          <span class="mx-2" v-for="(item, index) in nodeJoinList" :key="index">
            {{ item.joinName }}
          </span>
        </div>
      </FormItem>
    </Form>
    <div
      style="text-align: right"
      class="status-btns"
      v-if="!getDisableEdit && hasEditAuth"
    >
      <!-- nodeStatus为3（驳回节点）或6（延迟节点）时，显示驳回或延迟按钮 -->
      <Button
        type="warning"
        @click="handleWarningStatus"
        v-if="nodeDetails.nodeStatus === StatusEnum.REJECT && getAuth"
      >
        延迟节点
      </Button>
      <!-- 节点状态不是1（未启动）和4（完成），显示重置节点按钮 -->
      <Button type="danger" v-if="isResetNode" @click="resetNodeStatus">
        重置节点
      </Button>
      <!-- 所有节点状态标识，1-确认，2-完成，3-确认，4-重置，5-完成，6-完成 -->
      <Button
        type="primary"
        @click="handleNodeStatus"
        v-if="getAuth && nodeDetails.nodeStatus != StatusEnum.APPLY"
      >
        {{ getButtonText }}
      </Button>
    </div>
    <NodeLogs
      :node-logs="nodeLogs"
      :log-loading="logLoading"
      v-if="nodeDetails.nodeType !== NodeTypeEnum.MILEPOST"
    />
  </div>

  <!-- 驳回弹窗，因为驳回是把nodeStatus = StatusEnum.REJECT，后端不要这个设置了 -->
  <!-- <el-dialog v-model="refuseDialogVisible" title="理由" width="380">
    <Input
      v-model="refuseText"
      placeholder="请输入驳回理由"
      :autosize="{ minRows: 6 }"
      type="textarea"
    />
    <template #footer>
      <span class="dialog-footer">
        <Button @click="refuseDialogVisible = false">取消</Button>
        <Button @click="refuse" type="primary" :disabled="!refuseText">
          确定
        </Button>
      </span>
    </template>
  </el-dialog> -->

  <!-- 延迟弹窗 -->
  <el-dialog v-model="delayDialogVisible" width="380">
    <template #header>
      <div style="font-size: 14px">延迟原因</div>
    </template>
    <SelectV2
      v-model="delayText"
      class="m-2"
      placeholder="请选择延迟原因"
      :options="workFlowStore.nodeDelayList"
    />
    <template #footer>
      <span class="dialog-footer">
        <Button @click="delayDialogVisible = false">取消</Button>
        <Button @click="delay" type="primary" :disabled="!delayText">
          确定
        </Button>
      </span>
    </template>
  </el-dialog>

  <el-dialog
    v-model="updateDialogVisible"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    :show-close="false"
    title="提示"
    width="380"
  >
    <span style="font-size: 14px">当前节点信息不是最新，请立即刷新后操作</span>
    <template #footer>
      <div class="flex justify-end">
        <Button @click="updateProcess" type="primary">确定</Button>
      </div>
    </template>
  </el-dialog>

  <!-- 提交流程确认 -->
  <el-dialog
    v-model="visibleExamineProcess"
    modal
    title="提交"
    description=" "
    submit-text="确认"
    :width="appStore.isMobile ? '90%' : '30%'"
    :close-on-click-modal="false"
  >
    <ExamineProcess
      :hideType="5"
      :templateList="newMeetingTemplate"
      :visible="visibleExamineProcess"
      @cancel="visibleExamineProcess = false"
      class="dialog-examine-process"
      @confirm="handleSubmit"
      :isMobile="appStore.isMobile"
      :user="user"
      :class="[loading ? 'use-vxe-loading' : '']"
    />
  </el-dialog>

  <!-- 回到顶部/底部 -->
  <div class="home-or-end" v-if="homeAndEndVisible">
    <Button type="primary" plain @click="scroll('home')" :icon="Top" />
    <Button type="primary" plain @click="scroll('end')" :icon="Bottom" />
  </div>
</template>

<script setup lang="ts">
import { getTemplateConfigApi } from '@common/api/space-cloud-office-platform/documentManage'
import { hasAuth } from '@common/directive/vAuth'
import {
  Bottom,
  CloseBold,
  StarFilled,
  Top,
  WarningFilled,
} from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import { cloneDeep, debounce } from 'lodash-es'

import { computed, nextTick, onMounted, PropType, ref, watch } from 'vue'

import { useRoute } from 'vue-router'

import { CascaderValue, ElMessage, ElMessageBox } from 'element-plus'

import {
  Button,
  Cascader,
  ExamineProcess,
  Form,
  FormItem,
  Input,
  Popconfirm,
  SelectV2,
  Switch,
  Tooltip,
} from '@monorepo/ui'
import { sleep } from '@monorepo/utils'

import { getUserBuExtInfoApi } from '@/api/basic'
import {
  getNodeListApi,
  getNodeLogsApi,
  getProcessInfoApi,
  joinNodeApi,
  joinProcessApi,
  operationApi,
  setNodeAccessApi,
  updateNodeApi,
} from '@/api/node'
import { NodeLogsType, UpdateNode, WorkTypeEnum } from '@/api/node/types'
import {
  getProcessById,
  getProcessTimeApi,
  updateCalcTimeApi,
} from '@/api/process'
import { useAppStore, useUserStore, useWorkFlowStore } from '@/store'
import eventbus from '@/utils/eventbus'

import { Card, JoinDetail, useMaps } from '../hooks'
import { useNode, useNodeUtil } from '../hooks/useNode'
import {
  AccessStatusEnum,
  NodeJoinDetailEnum,
  NodeTypeEnum,
  StatusEnum,
  statusWarningKeys,
  TechGroupTypeEnum,
} from '../types'
import NodeLogs from './NodeLogs.vue'

const appStore = useAppStore()
const workFlowStore = useWorkFlowStore()
const user = useUserStore()
const { isNodeLatest } = useNode()
const { getCardAndBranchByCardId } = useNodeUtil()

const props = defineProps({
  nodeDetails: { required: true, type: Object as PropType<Card> },
})
const route = useRoute()
const hasEditAuth = computed(() => {
  return hasAuth('节点编辑', route)
})

const { statusLabelMaps, statusButtonMaps, statusWarningButtonMaps } = useMaps()

/**
 * 获取当前节点类型
 */
const getNodeTypeLabel = (nodeType: NodeTypeEnum) => {
  switch (nodeType) {
    case NodeTypeEnum.TECHNOLOGY:
      return '技术工作节点'
    case NodeTypeEnum.QUALITY:
      return '质量工作节点'
    case NodeTypeEnum.MILEPOST:
      return '里程碑'
    default:
      return ''
  }
}

/**
 * 判断当前时间是否在流程结束时间之后
 */
const isOverFlow = (time: string) => {
  const flowEndTime = dayjs(workFlowStore.getProcessInfo?.processEndTime)
  return dayjs(time).isAfter(flowEndTime)
}

/**
 * 节点按钮
 */
const getNodeText = computed(() => {
  let nodeStatus = props.nodeDetails.nodeStatus
  return statusLabelMaps[nodeStatus]
})

/**
 * 禁止编辑状态
 */
const getDisableEdit = computed(() => {
  return workFlowStore.gotoFlowInfo?.processId
})

const getWarningButtonText = computed(() => {
  let nodeStatus = props.nodeDetails.nodeStatus
  return statusWarningButtonMaps[nodeStatus as statusWarningKeys]
})

const isResetNode = computed(() => {
  return (
    // 节点状态不是未启动和完成
    props.nodeDetails.nodeStatus != StatusEnum.UN_START &&
    props.nodeDetails.nodeStatus != StatusEnum.COMPLETE
  )
})

const getAuth = computed(() => {
  const { nodeStatus, dutyUserId, approveUserId, nodeType } = props.nodeDetails

  if (
    workFlowStore.getConfig?.status === StatusEnum.STOP ||
    hasJoinProcess.value ||
    hasJoinNode.value ||
    !dutyUserId ||
    workFlowStore.isJoinNodeWatchOnly ||
    form.value.accessStatus === AccessStatusEnum.NO_ACCESS ||
    nodeType === NodeTypeEnum.MILEPOST
  ) {
    return false
  }

  // 对于nodeStatus是UN_START, START, DELAY, REJECT的情况，只要dutyUserId是当前用户ID即可
  const isDutyUser =
    [
      StatusEnum.UN_START,
      StatusEnum.START,
      StatusEnum.DELAY,
      StatusEnum.REJECT,
    ].includes(nodeStatus) &&
    dutyUserId === (user.userInfo?.id || user.userInfo?.userId)

  // 特定状态下，审核人是当前用户也有权限
  const isApproveUser =
    nodeStatus === StatusEnum.APPLY &&
    (user.userInfo?.id || user.userInfo?.userId) === approveUserId

  // 对于COMPLETE状态，不需要额外的条件判断
  const isComplete = nodeStatus === StatusEnum.COMPLETE

  return isDutyUser || isApproveUser || isComplete || user.isSubSystemAdmin
})

const getButtonText = computed(() => {
  let nodeStatus = props.nodeDetails.nodeStatus
  return statusButtonMaps[nodeStatus as keyof typeof statusButtonMaps]
})

/**
 * 获取模版信息
 */
const meetingTemplate = ref<any[]>([])
const getTemplateConfig = async () => {
  if (!user.userInfo?.userId) {
    return setTimeout(() => {
      getTemplateConfig()
    }, 300)
  }

  const { status, info } = await getTemplateConfigApi({
    templateType: 4,
    // @ts-ignore
    systemId: appStore.systemId || '',
    loginId: user.userInfo.userId || '',
  })
  if (status) {
    meetingTemplate.value = info
  }
}
onMounted(() => {
  getTemplateConfig()
})

/**
 * 修改节点状态
 * 只影响分支状态
 */
const newMeetingTemplate = ref<any>([])
const visibleExamineProcess = ref(false)
const handleNodeStatus = async () => {
  // 校验节点工期不能为空
  if (
    !props.nodeDetails.workDuration ||
    props.nodeDetails.workDuration == '0'
  ) {
    // ElMessage.error('节点工期不能为空')
    ElMessageBox.alert('请设置工期后继续', '提示', {
      confirmButtonText: '确定',
      type: 'warning',
    })
    return
  }
  newMeetingTemplate.value = cloneDeep(meetingTemplate.value)
  if (newMeetingTemplate.value.length === 0) {
    await getTemplateConfig()
    newMeetingTemplate.value = cloneDeep(meetingTemplate.value)
    ElMessage.error('没有找到审批流程，请稍后重试')
    return
  }
  newMeetingTemplate.value.forEach((item: any) => {
    if (item.nodeType == 6 || item.nodeType == 2) {
      const userInfo = user.getUserInfoById(props.nodeDetails.approveUserId)
      if (userInfo) {
        item.handleInfos.push({
          ...userInfo,
          id: userInfo.value,
        })
      }
    }
  })
  visibleExamineProcess.value = true
}

const resetNodeStatus = async () => {
  reset.value = true
  await handleNodeStatus()
}

const loading = ref(false)
const reset = ref(false)
const handleSubmit = async () => {
  loading.value = true
  try {
    const promise = await isNodeLatest(props.nodeDetails)
    if (!promise) {
      return
    }
    if (promise && !promise.isLatest) {
      updateDialogVisible.value = true
      return
    }
    let nodeStatus: StatusEnum = StatusEnum.UN_START
    switch (props.nodeDetails.nodeStatus) {
      case StatusEnum.UN_START:
        nodeStatus = StatusEnum.START
        break
      case StatusEnum.START:
        nodeStatus = StatusEnum.APPLY
        break
      case StatusEnum.REJECT:
        nodeStatus = StatusEnum.APPLY
        break
      // 确认按钮移除
      // case StatusEnum.APPLY:
      //   nodeStatus = StatusEnum.COMPLETE
      //   break
      case StatusEnum.COMPLETE:
        nodeStatus = StatusEnum.UN_START
        break
      default:
        break
    }

    const { status, info } = await operationApi({
      nodeId: props.nodeDetails.id!,
      nodeStatus: reset.value ? StatusEnum.UN_START : nodeStatus,
      nodeVos: newMeetingTemplate.value,
    })
    if (status) {
      let { card: cardRef } = getCardAndBranchByCardId(
        workFlowStore.getFlowData.nodeList,
        props.nodeDetails.id!
      )
      if (!cardRef) return
      cardRef.nodeStatus = info.nodeStatus
      cardRef.actualStartTime = info.actualStartTime
      cardRef.actualEndTime = info.actualEndTime
      cardRef.updateTime = info.updateTime
      cardRef.delayDescription = info.delayDescription

      reset.value = false

      getNodeLogs(props.nodeDetails)
      visibleExamineProcess.value = false
      // 异步状态监听
      asyncStatusListener(info)
    } else if (
      info === 'needToWriteDelayDescription' &&
      (props.nodeDetails.nodeStatus === StatusEnum.UN_START ||
        props.nodeDetails.nodeStatus === StatusEnum.START ||
        props.nodeDetails.nodeStatus === StatusEnum.REJECT)
    ) {
      // 点击启动时，如果发生延迟时
      delayDialogVisible.value = true
    }
  } catch (error) {
    console.log(error)
  } finally {
    loading.value = false
  }
}

/**
 * 异步状态监听
 */
const asyncStatusListener = async (node: any) => {
  const { id, nodeStatus } = node
  let count = 5
  while (count > 0) {
    await sleep(300 * (6 - count))
    count--
    const processId = defaultConfig.value!.id
    const { status, info } = await getNodeListApi(processId as string)
    if (status) {
      const { card } = getCardAndBranchByCardId(info.nodeList, id)
      if (card && card.nodeStatus !== nodeStatus) {
        eventbus.$emit('showDrawer', card)
        ElMessage.success('节点状态已更新')
        workFlowStore.setFlowMainData(info)
        backupId.value = ''
        return
      }
    }
  }
}

/**
 * 处理延迟和驳回
 */
const handleWarningStatus = async () => {
  const promise = await isNodeLatest(props.nodeDetails)
  if (!promise) {
    return
  }
  if (promise && !promise.isLatest) {
    updateDialogVisible.value = true
    return
  }
  if (getWarningButtonText.value === '延迟节点') {
    delayDialogVisible.value = true
  }
}

const defaultConfig = computed(() => workFlowStore.getConfig)

interface FormType {
  techGroup: TechGroupTypeEnum
  name: string
  accessStatus: AccessStatusEnum
}
const form = ref<FormType>({
  techGroup: TechGroupTypeEnum.SQUARE, // 流程的专业组
  name: '', // 名称
  accessStatus: AccessStatusEnum.ACCESS, // 接入状态 1-接入 0-不接入
})

const currentDutyUserId = ref<string | string[]>([])

/**
 * 初始化表单项
 */
const initForm = (newValue: Card) => {
  // 获取日志
  getNodeLogs(newValue)

  // 回显工期
  let workDuration = Number(newValue.workDuration || 0)
  estimatedDuration.value.days = Math.floor(workDuration / (24 * 60))
  // 保留一位小数
  estimatedDuration.value.hours = Number(
    ((workDuration % (24 * 60)) / 60).toFixed(1)
  )

  // 回显工作类型
  workTypeValue.value = newValue.workType

  // 回显预计工时（后端返回分钟，转为小时显示）
  if (newValue.estimateWorkDuration) {
    estimateWorkDurationValue.value = Number(
      (newValue.estimateWorkDuration / 60).toFixed(1)
    )
  } else {
    estimateWorkDurationValue.value = undefined
  }

  // 表单回显
  form.value.techGroup = newValue.techGroup as TechGroupTypeEnum
  form.value.name = newValue.name
  form.value.accessStatus = newValue.accessStatus
  // 审核人、当前责任人
  approveUserId.value = newValue.approveUserId
  currentDutyUserId.value = newValue.dutyUserId
}

/**
 * 修改流程名称
 */
const changeProcessName = async (name: string) => {
  if (workFlowStore.isJoinNodeWatchOnly) return
  const node = props.nodeDetails
  const params = {
    id: node.id!,
    name: name,
  } as UpdateNode
  const { status, info } = await updateNodeApi(params)
  if (status) {
    const { card } = getCardAndBranchByCardId(
      workFlowStore.getFlowData.nodeList,
      node.id!
    )
    card!.name = name
    card!.updateTime = info.updateTime
    ElMessage.success('名称更新成功')
  }
}

/**
 * 修改接入状态
 */
const accessStatusLoading = ref(false)
const changeAccessStatus = async (val: string | number | boolean) => {
  if (
    hasNodeJoin.value ||
    workFlowStore.isJoinNodeWatchOnly ||
    [StatusEnum.START, StatusEnum.APPLY, StatusEnum.COMPLETE].includes(
      props.nodeDetails.nodeStatus
    )
  ) {
    return
  }

  accessStatusLoading.value = true

  try {
    const promise = await isNodeLatest(props.nodeDetails)
    if (!promise) {
      return
    }
    if (promise && !promise.isLatest) {
      updateDialogVisible.value = true
      return
    }
    const accessStatus: AccessStatusEnum = Number(val) as AccessStatusEnum
    const nodeId = props.nodeDetails.id!
    const { status } = await setNodeAccessApi(accessStatus, nodeId)
    if (status) {
      ElMessage.success('接入状态更新成功')
      await refreshCard()
    }
  } finally {
    accessStatusLoading.value = false
  }
}

/**
 * 修改责任人
 * @param value 责任人id
 */
const changeDutyPerson = async (value: CascaderValue | CascaderValue[]) => {
  value = value as CascaderValue[]
  if (workFlowStore.isJoinNodeWatchOnly) return

  const promise = await isNodeLatest(props.nodeDetails)
  if (!promise) {
    return
  }
  if (promise && !promise.isLatest) {
    updateDialogVisible.value = true
    return
  }
  // @ts-ignore
  const dutyUserId = value[value.length - 1]
  const { status, info } = await getUserBuExtInfoApi(dutyUserId as string)
  if (status) {
    if (!info) {
      ElMessage.error('用户未设置专业组，请设置专业组之后再继续')
      await refreshCard()
      return
    }
    const node = props.nodeDetails
    const params = {
      id: node.id!,
      dutyUserId: dutyUserId,
      techGroupId: info,
      techGroupType: getTechGroupType(info),
    } as UpdateNode
    const { status } = await updateNodeApi(params)
    if (status) {
      ElMessage.success('责任人更新成功')
      await refreshCard()
    }
  }
}

/**
 * 获取专业组
 */
const getTechGroup = (techGroup: string) => {
  // 如果字符串以逗号开始，则去掉第一个逗号
  if (techGroup && techGroup.startsWith(',')) {
    return techGroup.substring(1)
  } else {
    return techGroup || '无'
  }
}

/**
 * 审核人
 */
const approveUserId = ref<string[] | string>([])
const changeApprover = async (id: CascaderValue | CascaderValue[]) => {
  id = id as CascaderValue[]
  if (workFlowStore.isJoinNodeWatchOnly) return

  const promise = await isNodeLatest(props.nodeDetails)
  if (!promise) {
    return
  }
  if (promise && !promise.isLatest) {
    updateDialogVisible.value = true
    return
  }

  const node = props.nodeDetails
  const params = {
    id: node.id!,
    // @ts-ignore
    approveUserId: id[id.length - 1],
  } as UpdateNode

  const { status } = await updateNodeApi(params)
  if (status) {
    ElMessage.success('审核人更新成功')
    await refreshCard()
  }
}

/**
 * 节点状态
 */
const getClass = computed(() => (nodeStatus: StatusEnum) => {
  switch (nodeStatus) {
    case 1:
      return 'un_start'
    case 2:
      return 'start'
    case 3:
      return 'apply'
    case 4:
      return 'complete'
    case 5:
      return 'delay'
    case 6:
      return 'reject'
    default:
      break
  }
})

/**
 * 根据card自动设置专业组类型
 */
function getTechGroupType(techGroup: string) {
  let card = cloneDeep(props.nodeDetails)

  if (card.nodeType === NodeTypeEnum.QUALITY) {
    return TechGroupTypeEnum.TRIANGLE
  } else if (
    techGroup &&
    workFlowStore.getConfig.techGroup.trim() === techGroup.trim()
  ) {
    // 流程techGroup和个人techGroup相等
    return TechGroupTypeEnum.STAR
  } else {
    return TechGroupTypeEnum.SQUARE
  }
}

/**
 * 实际工期
 */
const actualDuration = computed(() => {
  let actualWorkDuration = Number(props.nodeDetails.actualWorkDuration || 0)
  const days = Math.floor(actualWorkDuration / (24 * 60))
  const hours = Number(((actualWorkDuration % (24 * 60)) / 60).toFixed(1))
  return `${days}天${hours}小时`
})

/**
 * 获取和设置流程的更新时间
 */
async function setProcessInfo(processId: string) {
  const { status, info } = await getProcessTimeApi(processId)
  if (status) {
    workFlowStore.setProcessInfo(info)
  }
}

/**
 * 预计工期
 */
const estimatedDuration = ref({
  days: 0,
  hours: 0,
})
const durationLoading = ref(false)

/**
 * 工作类型
 */
const workTypeOptions = [
  { label: '研制', value: WorkTypeEnum.DEVELOP },
  { label: 'AIT及飞控在轨', value: WorkTypeEnum.AIT_FLIGHT },
]
const workTypeValue = ref<WorkTypeEnum | undefined>()

/**
 * 预计工时（小时）
 */
const estimateWorkDurationValue = ref<number | undefined>()

/**
 * 修改工作类型
 */
const changeWorkType = async (value: WorkTypeEnum | undefined) => {
  if (changeWorkDurationDisabled.value) {
    return
  }
  const promise = await isNodeLatest(props.nodeDetails)
  if (!promise) {
    return
  }
  if (promise && !promise.isLatest) {
    updateDialogVisible.value = true
    return
  }
  const params = {
    id: props.nodeDetails.id!,
    workType: value,
  } as UpdateNode
  const { status } = await updateNodeApi(params)
  if (status) {
    ElMessage.success('工作类型更新成功')
    await refreshCard()
  }
}

/**
 * 修改预计工时
 */
const changeEstimateWorkDuration = async (value: number | undefined) => {
  if (changeWorkDurationDisabled.value) {
    return
  }
  const promise = await isNodeLatest(props.nodeDetails)
  if (!promise) {
    return
  }
  if (promise && !promise.isLatest) {
    updateDialogVisible.value = true
    return
  }
  // 输入小时，转为分钟传给后端
  const estimateWorkDuration = value ? Math.round(value * 60) : undefined
  const params = {
    id: props.nodeDetails.id!,
    estimateWorkDuration,
  } as UpdateNode
  const { status } = await updateNodeApi(params)
  if (status) {
    ElMessage.success('预计工时更新成功')
    await refreshCard()
  }
}

const changeWorkDuration = async (
  value: number | undefined,
  type: 'day' | 'hour'
) => {
  // 判断是否有修改权限
  if (changeWorkDurationDisabled.value) {
    return
  }

  // 判断是否是最新数据
  const promise = await isNodeLatest(props.nodeDetails)
  if (!promise) {
    return
  }
  if (promise && !promise.isLatest) {
    updateDialogVisible.value = true
    return
  }

  let workDuration = 0
  if (type === 'day') {
    workDuration = (value || 0) * 24 * 60 + estimatedDuration.value.hours * 60
  } else {
    workDuration = estimatedDuration.value.days * 24 * 60 + (value || 0) * 60
  }
  durationLoading.value = true
  try {
    const { status } = await updateCalcTimeApi(
      workDuration,
      props.nodeDetails.id!
    )
    if (status) {
      ElMessage.success('工期更新成功')
      // 这里可能是主流程或子流程
      await refreshCard()
    }
  } finally {
    durationLoading.value = false
  }
}

/**
 * 是否存在关联的节点
 */
const hasJoinNode = computed(() => {
  const { nodeJoinDetail } = props.nodeDetails
  return (
    nodeJoinDetail && nodeJoinDetail[NodeJoinDetailEnum.JOIN_NODE]?.length > 0
  )
})

/**
 * 是否存在关联的流程
 */
const hasJoinProcess = computed(() => {
  const { nodeJoinDetail } = props.nodeDetails
  return (
    nodeJoinDetail &&
    nodeJoinDetail[NodeJoinDetailEnum.JOIN_PROCESS]?.length > 0
  )
})

/**
 * 是否存在被关联
 */
const hasNodeJoin = computed(() => {
  const { nodeJoinDetail } = props.nodeDetails
  return (
    nodeJoinDetail && nodeJoinDetail[NodeJoinDetailEnum.NODE_JOIN]?.length > 0
  )
})

/**
 * 被关联列表
 */
const nodeJoinList = computed(() => {
  const { nodeJoinDetail } = props.nodeDetails
  return (nodeJoinDetail && nodeJoinDetail[NodeJoinDetailEnum.NODE_JOIN]) || []
})

/**
 * 获取所有关联的流程数组
 */
const joinProcessList = computed(() => {
  const { nodeJoinDetail } = props.nodeDetails
  return nodeJoinDetail?.[NodeJoinDetailEnum.JOIN_PROCESS] || []
})

/**
 * 获取所有关联的节点数组
 */
const joinNodeList = computed(() => {
  const { nodeJoinDetail } = props.nodeDetails
  return nodeJoinDetail?.[NodeJoinDetailEnum.JOIN_NODE] || []
})

/**
 * 工期是否可修改, true-不可修改，false-可修改
 */
const changeWorkDurationDisabled = computed(() => {
  const { accessStatus, nodeStatus } = props.nodeDetails
  return Boolean(
    accessStatus === AccessStatusEnum.NO_ACCESS ||
      workFlowStore.isJoinNodeWatchOnly ||
      hasJoinNode.value ||
      hasJoinProcess.value ||
      form.value.accessStatus === AccessStatusEnum.NO_ACCESS ||
      [StatusEnum.START, StatusEnum.APPLY, StatusEnum.COMPLETE].includes(
        nodeStatus
      )
  )
})

/**
 * 驳回
 */
// const refuseDialogVisible = ref(false)
// const refuseText = ref('')
// const refuse = async () => {
//   const cloneNodeDetails = cloneDeep(props.nodeDetails)
//   cloneNodeDetails.nodeStatus = StatusEnum.REJECT
//   const { status: statusSuccess, info } = await operation(
//     cloneNodeDetails,
//     refuseText.value
//   )
//   const { card } = getCardAndBranchByCardId(
//     workFlowStore.getFlowData.nodeList,
//     props.nodeDetails.id!
//   )
//   card!.nodeStatus = info.nodeStatus
//   card!.updateTime = info.updateTime
//   if (!statusSuccess) return
//   refuseText.value = ''
//   refuseDialogVisible.value = false
//   ElMessage.success('状态更新成功')
//   getNodeLogs(props.nodeDetails)
// }

// 延迟
const delayDialogVisible = ref(false)
const delayText = ref('')
const delay = async () => {
  let nodeStatus
  if (props.nodeDetails.nodeStatus === StatusEnum.UN_START) {
    // 启动节点时发生延迟
    nodeStatus = StatusEnum.START
  } else if (
    props.nodeDetails.nodeStatus === StatusEnum.START ||
    props.nodeDetails.nodeStatus === StatusEnum.REJECT
  ) {
    nodeStatus = StatusEnum.APPLY
  }
  const { status, info } = await operationApi({
    nodeId: props.nodeDetails.id!,
    nodeStatus: nodeStatus,
    description: delayText.value,
    nodeVos: newMeetingTemplate.value,
  })
  if (status) {
    delayText.value = ''
    delayDialogVisible.value = false
    visibleExamineProcess.value = false

    const { card } = getCardAndBranchByCardId(
      workFlowStore.getFlowData.nodeList,
      props.nodeDetails.id!
    )
    card!.actualStartTime = info.actualStartTime
    card!.nodeStatus = info.nodeStatus
    card!.updateTime = info.updateTime
    card!.actualEndTime = info.actualEndTime
    card!.delayDescription = info.delayDescription
    ElMessage.success('状态更新成功')
    getNodeLogs(props.nodeDetails)
  }
}

/**
 * 日志
 */
const nodeLogs = ref<NodeLogsType[]>([])
const logLoading = ref(false)

const getNodeLogs = debounce(async (card: Card) => {
  nodeLogs.value = []
  if (!card.id || card.nodeType === NodeTypeEnum.MILEPOST) return
  logLoading.value = true
  try {
    const { status, info } = await getNodeLogsApi(card.id)
    if (status) {
      nodeLogs.value = info
    }
  } finally {
    logLoading.value = false
  }
})

/**
 * 滚动到顶部和底部
 */
const homeAndEndVisible = ref(false)
const drawRef = ref<any>(null)
const scroll = (type: 'home' | 'end') => {
  if (type === 'home') {
    drawRef.value?.scrollTo({
      top: 0,
      left: 0,
      behavior: 'smooth',
    })
    homeAndEndVisible.value = false
  } else {
    let arr: any[] = Array.from(drawRef.value.childNodes)
    let height = 0
    for (let i = 0; i < arr.length; i++) {
      height += arr[i].clientHeight
    }
    drawRef.value?.scrollTo({
      top: height,
      left: 0,
      behavior: 'smooth',
    })
  }
}
const scrollChange = debounce(() => {
  let height = drawRef.value.scrollTop
  homeAndEndVisible.value = height > 300
}, 100)

/**
 * 弹出刷新对话框
 */
const emit = defineEmits(['closeDrawer'])
const updateDialogVisible = ref(false)
const updateProcess = async () => {
  const processId = defaultConfig.value!.id
  const { status, info } = await getNodeListApi(processId as string)
  if (status) {
    ElMessage.success('节点已更新到最新')
    updateDialogVisible.value = false
    visibleExamineProcess.value = false
    workFlowStore.setFlowMainData(info)
    backupId.value = ''
    const { card } = getCardAndBranchByCardId(
      info.nodeList,
      props.nodeDetails.id!
    )
    if (card) {
      eventbus.$emit('showDrawer', card)
    }
  }
}
const backupId = ref('')
watch(
  () => props.nodeDetails,
  (newValue) => {
    initForm(newValue)
    if (!backupId.value || backupId.value !== props.nodeDetails.id) {
      setTimeout(() => {
        nextTick(() => scroll('home'))
      }, 100)
      backupId.value = props.nodeDetails.id!
    }
  },
  { deep: true, immediate: true }
)

/**
 * 创建子流程
 */
const createSubProcess = () => {
  if (
    hasNodeJoin.value ||
    hasJoinNode.value ||
    [StatusEnum.START, StatusEnum.APPLY, StatusEnum.COMPLETE].includes(
      props.nodeDetails.nodeStatus
    )
  ) {
    return
  }
  console.log(props.nodeDetails)
  workFlowStore.setCurrentNode(props.nodeDetails)
  eventbus.$emit('createChildFlowDialog', props.nodeDetails)
}

/**
 * 关联子流程
 */
const joinNode = () => {
  if (
    hasNodeJoin.value ||
    hasJoinProcess.value ||
    [StatusEnum.START, StatusEnum.APPLY, StatusEnum.COMPLETE].includes(
      props.nodeDetails.nodeStatus
    )
  ) {
    return
  }
  const joinNodeIds = joinNodeList.value.map((item) => item.tarNodeId)
  workFlowStore.setCurrentJoinNodeId('')
  workFlowStore.setCurrentJoinNodeIds(joinNodeIds)
  workFlowStore.setCurrentNode(props.nodeDetails)
  eventbus.$emit('joinFlowDialog')
}

/**
 * 删除子流程
 */
const deleteJoinProcess = async () => {
  const { status } = await joinProcessApi(null, props.nodeDetails.id!)
  if (status) {
    ElMessage.success('删除子流程成功')
    await refreshCard()
  }
}

/**
 * 获取子流程
 */
const joinProcessLoading = ref(false)
const getJoinProcess = async (tarNodeId: string) => {
  if (!tarNodeId) return
  workFlowStore.setCurrentNode(props.nodeDetails)
  joinProcessLoading.value = true
  const processId = tarNodeId
  Promise.all([getProcessById(processId), getNodeListApi(processId)])
    .then((res) => {
      const [process, nodeList] = res
      if (process.status && nodeList.status) {
        eventbus.$emit('closeDrawer', true)
        workFlowStore.setCurrentFlow('flowChildData')
        workFlowStore.setDefaultConfig(process.info)
        workFlowStore.setFlowMainData(nodeList.info)
        const statusInfo = `${workFlowStore.defaultConfig?.name} / ${workFlowStore.defaultChildConfig?.name}（查看子流程）`
        workFlowStore.setStatusInfo(statusInfo)
      }
    })
    .then(() => {
      setProcessInfo(processId)
    })
    .finally(() => {
      joinProcessLoading.value = false
    })
}

/**
 * 获取关联节点
 */
const joinNodeLoading = ref(false)
// 根据节点id获取流程
const getFlowByJoinNodeId = async (joinDetail: JoinDetail) => {
  const joinNodeIds = joinNodeList.value.map((item) => item.tarNodeId)
  console.log(joinNodeList.value)
  console.log(joinDetail.tarNodeId)
  const { tarNodeId } = joinDetail
  const joinNodeId = tarNodeId
  workFlowStore.setCurrentJoinNodeId(joinNodeId)
  workFlowStore.setCurrentJoinNodeIds(joinNodeIds)
  workFlowStore.setCurrentNode(props.nodeDetails)
  joinNodeLoading.value = true
  const { status, info } = await getNodeListApi(joinNodeId, true)
  if (status) {
    eventbus.$emit('closeDrawer')
    workFlowStore.setCurrentFlow('FlowNodeData')
    workFlowStore.setDefaultConfig(null)
    workFlowStore.setFlowMainData(info)

    let childProcessName = ''
    try {
      const res = await getProcessInfoApi(joinNodeId)
      childProcessName = `（${res.info.name}）`
    } catch (error) {
      console.log(error)
    }

    const statusInfo = `${workFlowStore.defaultConfig?.name} / 查看被关联的节点${childProcessName}`
    workFlowStore.setStatusInfo(statusInfo)
  }
  joinNodeLoading.value = false
}
const deleteJoinNode = async (tarNodeId: string) => {
  const { status } = await joinNodeApi(props.nodeDetails.id!, tarNodeId, false)
  if (status) {
    ElMessage.success('解除关联成功')
    await refreshCard()
  }
}

/**
 * 刷新列表
 */
async function refreshCard() {
  const processId = workFlowStore.getConfig.id!
  const promise = await getNodeListApi(processId)
  if (promise.status) {
    workFlowStore.setFlowMainData(promise.info)
    const { card } = getCardAndBranchByCardId(
      workFlowStore.getFlowData.nodeList,
      props.nodeDetails.id!
    )
    if (card) {
      eventbus.$emit('showDrawer', card)
      // 重置表单所有项
      initForm(card)
    }
    await setProcessInfo(processId)
  }
}
</script>
<style lang="scss" scoped>
.drawer-content {
  position: relative;
  height: 100%;
  overflow: auto;

  .el-form {
    .el-select {
      width: 100%;
    }

    .el-form-item {
      margin-bottom: 5px;
    }

    padding: 0 60px 0 40px;

    .star {
      font-size: 18px;
      color: var(--text-primary);
    }

    .square {
      width: 16px;
      height: 16px;
      background-color: var(--text-primary);
    }

    .triangle {
      position: relative;
      bottom: 4px;
      width: 0;
      height: 0;
      border: 10px solid transparent;
      border-bottom: 17px solid var(--text-primary);
    }

    .node-attribute {
      display: block;

      .node-attribute-content {
        position: relative;
        left: -20px;
        min-width: 520px;
        min-height: 520px;
        margin: 0 auto;
        border-width: 0.5px;
        border-image-source: url('@/assets/images/border_3.png');
        border-image-slice: 1;
        border-image-width: 1 1 1 1;
        border-image-repeat: repeat;

        .square-inner {
          position: absolute;
          top: 10px;
          left: 10px;
          width: calc(100% - 20px);
          height: calc(100% - 20px);
          padding: 6px;

          .item {
            position: relative;
            width: calc(98% / 3);
            height: calc(98% / 3);
            margin-right: 1%;
            margin-bottom: 1%;
            overflow: hidden;

            .time {
              line-height: 16px;
            }

            .time-no-access {
              // 文字增加删除线
              text-decoration: line-through;
            }
          }
        }

        .flex {
          display: flex;
          flex-wrap: wrap;

          .item {
            display: flex;
            flex-direction: column;
            flex-grow: 1;
            align-items: center;
            justify-content: center;
            line-height: 2;
            color: var(--text-primary);
            text-align: center;

            /* 子元素按1/n的比例进行拉伸 */
            background-color: var(--fill-light);
            border-radius: 8px;
            box-shadow: 5px 5px 20px rgb(0 0 0 / 30%);

            &:nth-of-type(3n) {
              margin-right: 0;
            }

            &:nth-of-type(n + 7) {
              margin-bottom: 0;
            }

            .estimated-duration-days,
            .estimated-duration-hours {
              margin-bottom: 4px;
              margin-left: 6px;

              .el-input-number {
                width: 98px;
              }

              span {
                margin-left: 6px;
              }
            }

            .estimate-work-duration {
              margin-left: 6px;

              .el-input-number {
                width: 98px;
              }

              span {
                margin-left: 6px;
              }
            }

            .estimate-work-duration-form {
              display: flex;
              align-items: center;

              .el-input-number {
                width: 150px;
              }
            }

            .delay-desc {
              color: var(--error-color);
            }
          }

          .duty-user,
          .approveUser {
            position: relative;
            width: calc(100% - 20px);
            padding: 0 10px;
            text-align: left;
            span {
              font-size: 12px;
            }
          }

          .approveUser {
            margin-top: 10px;
          }
        }
      }
    }

    .node-status {
      font-size: 16px;
    }

    .un_start {
      color: #808080;
    }

    .start {
      color: #2a82e4;
    }

    .apply {
      color: #6b823b;
    }

    .complete {
      color: #63ba86;
    }

    .delay {
      color: #ff8d1a;
    }

    .reject {
      color: #d43030;
    }

    .associated-subprocess,
    .other-node {
      width: 136px;
    }
  }

  .status-btns {
    margin: 10px 0;
  }

  .associated-sub-btns {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    grid-gap: 10px;
    margin-top: 8px;

    .associated-sub-item {
      display: flex;
      justify-content: space-between;
    }

    :deep(.link-node-name) {
      margin: 0;

      span {
        text-decoration: underline;
      }
    }
  }
}

.home-or-end {
  position: fixed;
  right: 15px;
  bottom: 100px;
  display: flex;
  flex-direction: column;

  .el-button + .el-button {
    margin-top: 4px;
    margin-left: 0;
  }

  :deep(.el-button) {
    width: 32px !important;
    height: 32px !important;
    .el-icon {
      position: relative;
      left: 2px !important;
    }
  }
}
</style>
