<template>
  <div class="drawer-content" ref="drawRef" @mousewheel="scrollChange">
    <div class="node-info-title">节点信息</div>
    <el-form :model="form" label-width="140px" label-position="left">
      <el-form-item label="类型：">
        <span>{{ getNodeTypeLabel(nodeDetails.nodeType) }}</span>
      </el-form-item>
      <el-form-item label="名称：">
        <el-input
          v-model="form.name"
          @change="changeProcessName"
          :disabled="
            Boolean(workFlowStore.isJoinNodeWatchOnly || getDisableEdit)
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
        </el-input>
      </el-form-item>
      <el-form-item
        label="节点专业组："
        v-if="nodeDetails.nodeType !== NodeTypeEnum.MILEPOST"
      >
        <span>{{ getTechGroup(nodeDetails.techGroup) }}</span>
      </el-form-item>
      <el-form-item
        label=""
        label-width="0"
        class="node-attribute"
        v-if="nodeDetails.nodeType !== NodeTypeEnum.MILEPOST"
      >
        <div class="node-attribute-content">
          <div class="square-inner flex">
            <div class="item">
              <div
                class="absolute top-8 left-8 scale-90 text-red-500"
                v-if="isOverFlow(nodeDetails.scheduledStartTime)"
              >
                已超过流程结束时间！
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
                <el-cascader
                  :model-value="currentDutyUserId"
                  :options="workFlowStore.userList"
                  :show-all-levels="false"
                  @change="changeDutyPerson"
                  :clearable="false"
                  :disabled="
                    Boolean(
                      workFlowStore.isJoinNodeWatchOnly ||
                        form.accessStatus === AccessStatusEnum.NO_ACCESS ||
                        getDisableEdit
                    )
                  "
                />
              </div>
              <div class="approveUser">
                <span>审核人</span>
                <el-cascader
                  :model-value="approveUserId"
                  :options="workFlowStore.userList"
                  :show-all-levels="false"
                  @change="changeApprover"
                  :clearable="false"
                  :disabled="
                    Boolean(
                      workFlowStore.isJoinNodeWatchOnly ||
                        form.accessStatus === AccessStatusEnum.NO_ACCESS ||
                        getDisableEdit
                    )
                  "
                />
              </div>
            </div>
            <div class="item">
              <div
                class="absolute top-8 left-8 scale-90 text-red-500"
                v-if="isOverFlow(nodeDetails.scheduledEndTime)"
              >
                已超过流程结束时间！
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
                class="absolute top-8 left-8 scale-90 text-red-500"
                v-if="isOverFlow(nodeDetails.scheduledLastStartTime)"
              >
                已超过流程结束时间！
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
                class="absolute top-8 left-8 scale-90 text-red-500"
                v-if="isOverFlow(nodeDetails.scheduledLastEndTime)"
              >
                已超过流程结束时间！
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
      </el-form-item>
      <el-form-item
        label="节点状态："
        v-if="nodeDetails.nodeType !== NodeTypeEnum.MILEPOST"
      >
        <span class="node-status" :class="getClass(nodeDetails.nodeStatus)">
          {{ getNodeText }}
        </span>
      </el-form-item>
      <el-form-item
        label="是否接入："
        v-if="nodeDetails.nodeType !== NodeTypeEnum.MILEPOST"
      >
        <el-switch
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
                getDisableEdit
            )
          "
        />
      </el-form-item>
      <el-form-item
        label="创建节点子流程："
        v-if="
          nodeDetails.nodeType !== NodeTypeEnum.MILEPOST &&
          workFlowStore.currentFlow === 'flowMainData' &&
          form.accessStatus === AccessStatusEnum.ACCESS
        "
      >
        <div class="associated-sub" v-if="hasJoinProcess">
          <div v-for="(item, index) in joinProcessList" :key="index">
            <el-button
              type="primary"
              link
              :loading="joinProcessLoading"
              @click="getJoinProcess(item.tarNodeId)"
            >
              {{ item.joinName }}
            </el-button>
            <el-popconfirm
              title="确认删除子流程?"
              :icon="WarningFilled"
              icon-color="#f56c6c"
              @confirm="deleteJoinProcess"
              width="180"
              v-if="!getDisableEdit"
            >
              <template #reference>
                <el-button link>
                  <el-icon><CloseBold /></el-icon>
                </el-button>
              </template>
            </el-popconfirm>
          </div>
        </div>
        <el-button
          v-else
          :disabled="
            hasJoinNode ||
            [StatusEnum.START, StatusEnum.APPLY, StatusEnum.COMPLETE].includes(
              nodeDetails.nodeStatus
            ) ||
            Boolean(getDisableEdit)
          "
          type="primary"
          class="associated-subprocess"
          @click="createSubProcess"
        >
          创建节点子流程
        </el-button>
      </el-form-item>
      <el-form-item
        label="关联流程节点："
        v-if="
          nodeDetails.nodeType !== NodeTypeEnum.MILEPOST &&
          workFlowStore.currentFlow === 'flowMainData' &&
          form.accessStatus === AccessStatusEnum.ACCESS
        "
      >
        <el-button
          type="primary"
          class="associated-subprocess"
          @click="joinNode"
          :disabled="
            hasJoinProcess ||
            [StatusEnum.START, StatusEnum.APPLY, StatusEnum.COMPLETE].includes(
              nodeDetails.nodeStatus
            ) ||
            Boolean(getDisableEdit)
          "
        >
          关联流程节点
        </el-button>
        <div class="associated-sub-btns" v-if="hasJoinNode">
          <div
            class="associated-sub-item"
            v-for="(item, index) in joinNodeList"
            :key="index"
          >
            <el-tooltip effect="dark" :content="item.joinName" placement="top">
              <el-button
                class="link-node-name"
                type="primary"
                link
                :loading="joinNodeLoading"
                @click="getFlowByJoinNodeId(item)"
              >
                {{
                  item.joinName.length > 9
                    ? `${item.joinName.slice(0, 9)}...`
                    : `${item.joinName || '未知的节点名称'}`
                }}
              </el-button>
            </el-tooltip>

            <el-popconfirm
              :title="`确认解除 “${item.joinName || '未知的节点名称'}” 的节点关联?`"
              :icon="WarningFilled"
              icon-color="#f56c6c"
              @confirm="deleteJoinNode(item.tarNodeId)"
              width="180"
            >
              <template #reference>
                <el-button link>
                  <el-icon><CloseBold /></el-icon>
                </el-button>
              </template>
            </el-popconfirm>
          </div>
        </div>
      </el-form-item>
      <el-form-item label="被关联的流程节点：" v-if="hasNodeJoin">
        <div class="flex flex-wrap">
          <span class="mx-2" v-for="(item, index) in nodeJoinList" :key="index">
            {{ item.joinName }}
          </span>
        </div>
      </el-form-item>
    </el-form>
    <div style="text-align: right" class="status-btns" v-if="!getDisableEdit">
      <el-button
        type="warning"
        @click="handleWarningStatus"
        v-if="getWarningButtonText && getAuth"
      >
        {{ getWarningButtonText }}
      </el-button>
      <el-button
        color="#0c419a"
        type="primary"
        @click="handleNodeStatus(false)"
        :loading="statusLoading"
        v-if="getAuth"
      >
        {{ getButtonText }}
      </el-button>
      <!-- 重置节点 -->
      <el-button
        type="danger"
        v-if="isResetNode"
        @click="handleNodeStatus(true)"
      >
        重置节点
      </el-button>
    </div>
    <NodeLogs
      :node-logs="nodeLogs"
      :log-loading="logLoading"
      v-if="nodeDetails.nodeType !== NodeTypeEnum.MILEPOST"
    />
  </div>

  <!-- 驳回弹窗 -->
  <el-dialog v-model="refuseDialogVisible" title="理由" width="380">
    <el-input
      v-model="refuseText"
      placeholder="请输入驳回理由"
      :autosize="{ minRows: 6 }"
      type="textarea"
    />
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="refuseDialogVisible = false">取消</el-button>
        <el-button @click="refuse" type="primary" :disabled="!refuseText">
          确定
        </el-button>
      </span>
    </template>
  </el-dialog>

  <!-- 延迟弹窗 -->
  <el-dialog v-model="delayDialogVisible" width="380">
    <template #header>
      <div style="font-size: 14px">延迟原因</div>
    </template>
    <el-select v-model="delayText" class="m-2" placeholder="请选择延迟原因">
      <el-option
        v-for="item in workFlowStore.nodeDelayList"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="delayDialogVisible = false">取消</el-button>
        <el-button @click="delay" type="primary" :disabled="!delayText">
          确定
        </el-button>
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
      <span class="dialog-footer">
        <el-button @click="updateProcess" type="primary">确定</el-button>
      </span>
    </template>
  </el-dialog>

  <!-- 回到顶部/底部 -->
  <div class="home-or-end" v-if="homeAndEndVisible">
    <el-button color="#c0c0c0" @click="scroll('home')" :icon="Top" />
    <el-button color="#c0c0c0" @click="scroll('end')" :icon="Bottom" />
  </div>
</template>

<script setup lang="ts">
import {
  Bottom,
  CloseBold,
  StarFilled,
  Top,
  WarningFilled,
} from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import { cloneDeep, debounce } from 'lodash-es'

import { computed, nextTick, PropType, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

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
import { NodeLogsType, UpdateNode } from '@/api/node/types'
import {
  getProcessById,
  getProcessTimeApi,
  updateCalcTimeApi,
} from '@/api/process'
import { useUserStore, useWorkFlowStore } from '@/store'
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

const workFlowStore = useWorkFlowStore()
const user = useUserStore()
const { operation, isNodeLatest } = useNode()
const { getCardAndBranchByCardId } = useNodeUtil()

const props = defineProps({
  nodeDetails: { required: true, type: Object as PropType<Card> },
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

  return isDutyUser || isApproveUser || isComplete
})

const getButtonText = computed(() => {
  let nodeStatus = props.nodeDetails.nodeStatus
  return statusButtonMaps[nodeStatus as keyof typeof statusButtonMaps]
})

/**
 * 修改节点状态
 * 只影响分支状态
 */
const statusLoading = ref(false)
const handleNodeStatus = async (reset?: boolean) => {
  statusLoading.value = true
  if (
    props.nodeDetails.nodeStatus === StatusEnum.UN_START &&
    Number(props.nodeDetails.workDuration) === 0
  ) {
    ElMessage.error('请先设置预计工期')
    statusLoading.value = false
    return
  }
  try {
    // 如果不是最新数据，需要刷新
    const promise = await isNodeLatest(props.nodeDetails)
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
      case StatusEnum.APPLY:
        nodeStatus = StatusEnum.COMPLETE
        break
      case StatusEnum.COMPLETE:
        nodeStatus = StatusEnum.UN_START
        break
      default:
        break
    }

    const { success, info } = await operationApi({
      nodeId: props.nodeDetails.id!,
      nodeStatus: reset ? StatusEnum.UN_START : nodeStatus,
    })
    if (success) {
      let { card: cardRef } = getCardAndBranchByCardId(
        workFlowStore.getFlowData.nodeList,
        props.nodeDetails.id!
      )
      if (!cardRef) return
      cardRef.nodeStatus = info.nodeStatus
      cardRef.actualStartTime = info.actualStartTime
      cardRef.actualEndTime = info.actualEndTime
      cardRef.updateTime = info.updateTime
      getNodeLogs(props.nodeDetails)
    } else if (
      props.nodeDetails.nodeStatus === StatusEnum.UN_START ||
      props.nodeDetails.nodeStatus === StatusEnum.START ||
      props.nodeDetails.nodeStatus === StatusEnum.REJECT
    ) {
      // 点击启动时，如果发生延迟时
      delayDialogVisible.value = true
    }
  } finally {
    statusLoading.value = false
  }
}

/**
 * 处理延迟和驳回
 */
const handleWarningStatus = async () => {
  const promise = await isNodeLatest(props.nodeDetails)
  if (promise && !promise.isLatest) {
    updateDialogVisible.value = true
    return
  }
  if (getWarningButtonText.value === '延迟节点') {
    delayDialogVisible.value = true
  } else if (getWarningButtonText.value === '驳回节点') {
    refuseDialogVisible.value = true
  }
}

const defaultConfig = computed(() => workFlowStore.getConfig)
const userIdInfoMaps = computed(() => workFlowStore.userIdInfoMaps)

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

const currentDutyUserId = ref<string[]>([])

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

  // 表单回显
  form.value.techGroup = newValue.techGroup as TechGroupTypeEnum
  form.value.name = newValue.name
  form.value.accessStatus = newValue.accessStatus

  // 审核人、当前责任人
  if (newValue.approveUserId) {
    approveUserId.value =
      workFlowStore.userIdInfoMaps[newValue.approveUserId].ids
  } else {
    approveUserId.value = []
  }
  if (newValue.dutyUserId) {
    currentDutyUserId.value =
      workFlowStore.userIdInfoMaps[newValue.dutyUserId].ids
  } else {
    currentDutyUserId.value = []
  }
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
  const { success, info } = await updateNodeApi(params)
  if (success) {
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
    if (promise && !promise.isLatest) {
      updateDialogVisible.value = true
      return
    }
    const accessStatus: AccessStatusEnum = Number(val) as AccessStatusEnum
    const nodeId = props.nodeDetails.id!
    const { success } = await setNodeAccessApi(accessStatus, nodeId)
    if (success) {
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
const changeDutyPerson = async (value: string[]) => {
  if (workFlowStore.isJoinNodeWatchOnly) return

  const promise = await isNodeLatest(props.nodeDetails)
  if (promise && !promise.isLatest) {
    updateDialogVisible.value = true
    return
  }
  const dutyUserId = value[value.length - 1]
  const dutyUser = userIdInfoMaps.value[dutyUserId]
  const node = props.nodeDetails
  const params = {
    id: node.id!,
    dutyUserId: dutyUserId,
    techGroup: dutyUser.techGroup,
    techGroupType: getTechGroupType(dutyUser.techGroup),
  } as UpdateNode
  const { success } = await updateNodeApi(params)
  if (success) {
    ElMessage.success('责任人更新成功')
    await refreshCard()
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
const approveUserId = ref<string[]>([])
const changeApprover = async (id: string[]) => {
  if (workFlowStore.isJoinNodeWatchOnly) return

  const promise = await isNodeLatest(props.nodeDetails)
  if (promise && !promise.isLatest) {
    updateDialogVisible.value = true
    return
  }

  const node = props.nodeDetails
  const params = {
    id: node.id!,
    approveUserId: id[id.length - 1],
  } as UpdateNode

  const { success } = await updateNodeApi(params)
  if (success) {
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
  const { success, info } = await getProcessTimeApi(processId)
  if (success) {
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
    const { success } = await updateCalcTimeApi(
      workDuration,
      props.nodeDetails.id!
    )
    if (success) {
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
const refuseDialogVisible = ref(false)
const refuseText = ref('')
const refuse = async () => {
  const cloneNodeDetails = cloneDeep(props.nodeDetails)
  cloneNodeDetails.nodeStatus = StatusEnum.REJECT
  const { success: statusSuccess, info } = await operation(
    cloneNodeDetails,
    refuseText.value
  )
  const { card } = getCardAndBranchByCardId(
    workFlowStore.getFlowData.nodeList,
    props.nodeDetails.id!
  )
  card!.nodeStatus = info.nodeStatus
  card!.updateTime = info.updateTime
  if (!statusSuccess) return
  refuseText.value = ''
  refuseDialogVisible.value = false
  ElMessage.success('状态更新成功')
  getNodeLogs(props.nodeDetails)
}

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
  const { success, info } = await operationApi({
    nodeId: props.nodeDetails.id!,
    nodeStatus: nodeStatus,
    description: delayText.value,
  })
  if (success) {
    const { card } = getCardAndBranchByCardId(
      workFlowStore.getFlowData.nodeList,
      props.nodeDetails.id!
    )
    card!.actualStartTime = info.actualStartTime
    card!.nodeStatus = info.nodeStatus
    card!.updateTime = info.updateTime
    card!.actualEndTime = info.actualEndTime
    card!.delayDescription = workFlowStore.nodeDelayList.find(
      (e) => e.value === delayText.value
    )!.label
    ElMessage.success('状态更新成功')
    getNodeLogs(props.nodeDetails)
  }
  delayText.value = ''
  delayDialogVisible.value = false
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
    const { success, info } = await getNodeLogsApi(card.id)
    if (success) {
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
  const { success, info } = await getNodeListApi(processId as string)
  if (success) {
    ElMessage.success('节点已更新到最新')
    updateDialogVisible.value = false
    emit('closeDrawer')
    workFlowStore.setFlowMainData(info)
    backupId.value = ''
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
  const { success } = await joinProcessApi(null, props.nodeDetails.id!)
  if (success) {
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
      if (process.success && nodeList.success) {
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
  const { success, info } = await getNodeListApi(joinNodeId, true)
  if (success) {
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
  const { success } = await joinNodeApi(props.nodeDetails.id!, tarNodeId, false)
  if (success) {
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
  if (promise.success) {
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

  .node-info-title {
    margin-left: 20px;
    font-size: 14px;
    font-weight: 600;
  }

  .el-form {
    :deep(.el-form-item__label) {
      color: #000;
    }

    .el-select {
      width: 100%;
    }

    .el-form-item {
      margin-bottom: 5px;
    }

    padding: 0 60px 0 40px;

    .star {
      font-size: 18px;
      color: #000;
    }

    .square {
      width: 16px;
      height: 16px;
      background-color: #000;
    }

    .triangle {
      position: relative;
      bottom: 4px;
      width: 0;
      height: 0;
      border: 10px solid transparent;
      border-bottom: 17px solid #000;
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
            color: #17396f;
            text-align: center;

            /* 子元素按1/n的比例进行拉伸 */
            background-color: #fff;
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

            .delay-desc {
              color: #b33f2e;
            }
          }

          .duty-user,
          .approveUser {
            position: relative;
            width: calc(100% - 20px);
            padding: 0 10px;

            span {
              position: absolute;
              top: -2px;
              left: 30px;
              z-index: 1;
              height: 6px;
              font-size: 12px;
              line-height: 6px;
              background-color: #fff;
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

  .el-button {
    width: 32px !important;
    height: 32px !important;
    font-size: 20px;
    color: #fff;
    border-radius: 4px;
  }
}
</style>
