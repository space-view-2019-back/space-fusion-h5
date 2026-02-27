<template>
  <div
    class="flow-editor-node list-group-item approval"
    :id="data.id"
    :class="{
      'active-node': joinNodeId === data.id,
      'not-move': hasJoinNode || joinProcess || hasNodeJoin,
    }"
  >
    <!-- 顶部箭头 -->
    <div class="top-arrow">
      <el-icon><ArrowDownBold /></el-icon>
    </div>

    <el-popover
      placement="right"
      trigger="contextmenu"
      popper-class="el-popover-card"
    >
      <template #reference>
        <div class="flow-editor-node-container" @click="handleCard">
          <!-- 技术工作节点，矩形 -->
          <div
            class="larkflow-steps-rectangle-card"
            :id="`${data.id}_style`"
            :class="getClass(data)"
            v-if="data.nodeType === NodeTypeEnum.TECHNOLOGY"
          >
            <div class="larkflow-card-content" v-if="perspectiveMode">
              <div class="title">
                <el-tooltip
                  class="box-item"
                  effect="dark"
                  :content="data.name"
                  placement="top-start"
                >
                  <span>{{ getAbbrName(data.name, 'rectangle') }}</span>
                </el-tooltip>
                <el-icon class="star" v-if="data.techGroupType === 'star'">
                  <StarFilled />
                </el-icon>
                <div
                  class="triangle"
                  v-else-if="data.techGroupType === 'triangle'"
                ></div>
                <div class="square" v-else></div>
              </div>
              <div class="larkflow-card-content-row1">
                <span>{{ formatTime(data.scheduledStartTime) }}</span>
                <span class="duty-user-name">
                  {{ data.dutyUserId && user.idNicknameMap[data.dutyUserId] }}
                </span>
                <span>{{ formatTime(data.scheduledEndTime) }}</span>
                <div
                  class="absolute -top-4 -left-4 scale-75 text-red-500"
                  v-if="isOverFlow(data.scheduledStartTime)"
                >
                  超过流程结束时间
                </div>
                <div
                  class="absolute -top-4 -right-4 scale-75 text-red-500"
                  v-if="isOverFlow(data.scheduledEndTime)"
                >
                  超过流程结束时间
                </div>
              </div>
              <div class="larkflow-card-content-row2">
                <span>{{ formatDuration(data.workDuration) }}</span>
              </div>
              <div class="larkflow-card-content-row3">
                <span>{{ formatTime(data.scheduledLastStartTime) }}</span>
                <span>{{ formatTime(data.scheduledLastEndTime) }}</span>
                <div
                  class="absolute -top-4 -left-4 scale-75 text-red-500"
                  v-if="isOverFlow(data.scheduledLastStartTime)"
                >
                  超过流程结束时间
                </div>
                <div
                  class="absolute -top-4 -right-4 scale-75 text-red-500"
                  v-if="isOverFlow(data.scheduledLastEndTime)"
                >
                  超过流程结束时间
                </div>
              </div>
            </div>
            <div class="larkflow-card-content" v-else>
              <div class="title">
                <el-tooltip
                  class="box-item"
                  effect="dark"
                  :content="data.name"
                  placement="top-start"
                >
                  <span>{{ getAbbrName(data.name, 'rectangle') }}</span>
                </el-tooltip>
                <el-icon class="star" v-if="data.techGroupType === 'star'">
                  <StarFilled />
                </el-icon>
                <div
                  class="square"
                  v-else-if="data.techGroupType === 'square'"
                ></div>
                <div class="triangle" v-else></div>
              </div>
            </div>
          </div>
          <!-- 质量工作节点，椭圆 -->
          <div
            class="larkflow-steps-ellipse-card"
            :class="getClass(data)"
            :id="`${data.id}_style`"
            v-else-if="data.nodeType === NodeTypeEnum.QUALITY"
          >
            <div class="larkflow-card-content" v-if="perspectiveMode">
              <div class="title">
                <el-tooltip
                  class="box-item"
                  effect="dark"
                  :content="data.name"
                  placement="top-start"
                >
                  <span>{{ getAbbrName(data.name, 'ellipse') }}</span>
                </el-tooltip>
                <el-icon class="star" v-if="data.techGroupType === 'star'">
                  <StarFilled />
                </el-icon>
                <div
                  class="square"
                  v-else-if="data.techGroupType === 'square'"
                ></div>
                <div class="triangle" v-else></div>
              </div>
              <div class="larkflow-card-content-row1">
                <span>{{ formatTime(data.scheduledStartTime) }}</span>
                <span class="duty-user-name">
                  {{ data.dutyUserId && user.idNicknameMap[data.dutyUserId] }}
                </span>
                <span>{{ formatTime(data.scheduledEndTime) }}</span>
                <div
                  class="absolute -top-4 -left-4 scale-75 text-red-500"
                  v-if="isOverFlow(data.scheduledStartTime)"
                >
                  超过流程结束时间
                </div>
                <div
                  class="absolute -top-4 -right-8 scale-75 text-red-500"
                  v-if="isOverFlow(data.scheduledEndTime)"
                >
                  超过流程结束时间
                </div>
              </div>
              <div class="larkflow-card-content-row2">
                <span>{{ formatDuration(data.workDuration) }}</span>
              </div>
              <div class="larkflow-card-content-row3">
                <span>{{ formatTime(data.scheduledLastStartTime) }}</span>
                <span>{{ formatTime(data.scheduledLastEndTime) }}</span>
                <div
                  class="absolute -top-4 -left-4 scale-75 text-red-500"
                  v-if="isOverFlow(data.scheduledLastStartTime)"
                >
                  超过流程结束时间
                </div>
                <div
                  class="absolute -top-4 -right-8 scale-75 text-red-500"
                  v-if="isOverFlow(data.scheduledLastEndTime)"
                >
                  超过流程结束时间
                </div>
              </div>
            </div>
            <div class="larkflow-card-content" v-else>
              <div class="larkflow-card-content-ellipse">
                <el-tooltip
                  class="box-item"
                  effect="dark"
                  :content="data.name"
                  placement="top-start"
                >
                  <span>{{ getAbbrName(data.name, 'ellipse') }}</span>
                </el-tooltip>
                <div class="triangle"></div>
              </div>
            </div>
          </div>
          <!-- 里程碑 -->
          <div
            class="larkflow-steps-circular-card"
            v-else
            :id="`${data.id}_style`"
          >
            <div class="larkflow-card-content" v-if="true">
              <el-tooltip
                class="box-item"
                effect="dark"
                :content="data.name"
                placement="top-start"
              >
                <span>{{ getAbbrName(data.name, 'circular') }}</span>
              </el-tooltip>
            </div>
          </div>
          <div
            class="card-hover-btns"
            v-if="workFlowStore.currentFlow !== 'FlowNodeData'"
          >
            <el-tooltip
              class="box-item"
              effect="dark"
              content="删除节点"
              placement="bottom"
              v-if="!workFlowStore.gotoFlowInfo?.processId"
            >
              <el-button
                :disabled="getDelDisabled"
                size="small"
                link
                @click.stop="delCard"
                v-debounce
                v-auth="['节点删除', route]"
              >
                <svg-icon icon-class="delete" />
              </el-button>
            </el-tooltip>
            <el-tooltip
              class="box-item"
              effect="dark"
              content="查看子流程"
              placement="bottom"
            >
              <el-button
                size="small"
                link
                :disabled="Boolean(!joinProcess?.tarNodeId)"
                @click.stop="getJoinProcess(joinProcess?.tarNodeId)"
                :loading="joinProcessLoading"
              >
                <svg-icon icon-class="link2" />
              </el-button>
            </el-tooltip>
          </div>
          <!-- 是否关联流程、节点和被关联 -->
          <div class="join-process-node">
            <el-tooltip
              effect="dark"
              content="被当前父节点关联"
              placement="bottom"
              v-if="isFromParentJoinNode"
            >
              <svg-icon icon-class="currentJoinNode" color="#0c419a" />
            </el-tooltip>
            <el-tooltip
              effect="dark"
              content="被其它父节点关联"
              placement="bottom"
              v-if="!isFromParentJoinNode && hasNodeJoin"
            >
              <svg-icon icon-class="associated" />
            </el-tooltip>

            <el-tooltip
              effect="dark"
              content="存在关联的流程"
              placement="bottom"
              v-if="joinProcess?.tarNodeId"
            >
              <svg-icon class="mx-2" icon-class="joinProcess" color="#0c419a" />
            </el-tooltip>
            <el-tooltip
              effect="dark"
              content="存在关联的节点"
              placement="bottom"
              v-if="hasJoinNode"
            >
              <svg-icon icon-class="joinNode" />
            </el-tooltip>
          </div>
        </div>
      </template>
      <el-button
        type="primary"
        link
        class="to-branch"
        @click="cardToBranch"
        v-if="workFlowStore.currentFlow !== 'FlowNodeData'"
      >
        转为分支
      </el-button>
      <span v-else>关联子节点不支持右击事件</span>
    </el-popover>
    <div class="bottom-v-line"></div>
    <!-- 主分支 -->
    <AddNode :user="user" :add-branch-or-card="addBranchOrCard" />

    <!-- 节点关联节点dialog -->
    <el-dialog
      v-model="dialogVisible"
      :modal="false"
      width="405"
      @close="closeDialog"
    >
      <span>是否关联到该节点流程</span>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" link @click="dialogVisible = false">
            取 消
          </el-button>
          <el-button
            type="primary"
            @click="joinNode"
            :loading="joinNodeLoading"
          >
            确 定
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>
<script setup lang="ts">
import { ArrowDownBold, StarFilled } from '@element-plus/icons-vue'
import dayjs from 'dayjs'

import { computed, PropType, ref } from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage, ElMessageBox } from 'element-plus'

import { getNodeListApi, joinNodeApi } from '@/api/node'
import { getProcessById, getProcessTimeApi } from '@/api/process'
import { useWorkFlowStore } from '@/store'
import { useUserStore } from '@/store'
import eventbus from '@/utils/eventbus'

import { Card, JoinDetail } from '../hooks'
import { useNodeUtil } from '../hooks/useNode'
import {
  AccessStatusEnum,
  NodeJoinDetailEnum,
  NodeOperateTypeEnum,
  NodeTypeEnum,
} from '../types'
import AddNode from './AddNode.vue'

const workFlowStore = useWorkFlowStore()
const user = useUserStore()
const route = useRoute()

const perspectiveMode = computed(() => workFlowStore.perspectiveMode)
const props = defineProps({
  data: { required: true, type: Object as PropType<Card> },
})

/**
 * 判断当前时间是否在流程结束时间之后
 */
const isOverFlow = (time: string) => {
  const flowEndTime = dayjs(workFlowStore.getProcessInfo?.processEndTime)
  return dayjs(time).isAfter(flowEndTime)
}

// 查看被关联节点时，已经被关联的节点都返回true
const isFromParentJoinNode = computed(() => {
  if (workFlowStore.currentFlow !== 'FlowNodeData') {
    return false
  }
  const currentJoinNodeIds = workFlowStore.currentJoinNodeIds
  return currentJoinNodeIds.includes(props.data.id!)
})

/**
 * 获取删除节点权限
 */
const getDelDisabled = computed(() => {
  return Boolean(
    hasJoinNode.value || joinProcess.value?.tarNodeId || hasNodeJoin.value
  )
})

/**
 * 是否存在关联的节点
 */
const hasJoinNode = computed(() => {
  const { nodeJoinDetail } = props.data
  return (
    nodeJoinDetail && nodeJoinDetail[NodeJoinDetailEnum.JOIN_NODE]?.length > 0
  )
})

/**
 * 是否存在关联的流程
 */
const joinProcess = computed(() => {
  const { nodeJoinDetail } = props.data
  return (
    nodeJoinDetail &&
    nodeJoinDetail[NodeJoinDetailEnum.JOIN_PROCESS] &&
    nodeJoinDetail[NodeJoinDetailEnum.JOIN_PROCESS][0]
  )
})

/**
 * 是否存在被关联
 */
const hasNodeJoin = computed(() => {
  const { nodeJoinDetail } = props.data
  return (
    nodeJoinDetail && nodeJoinDetail[NodeJoinDetailEnum.NODE_JOIN]?.length > 0
  )
})

/**
 * 获取缩写名称
 */
const getAbbrName = computed(
  () => (name: string, type: 'rectangle' | 'ellipse' | 'circular') => {
    if (perspectiveMode.value) {
      if (type === 'rectangle' && name.length > 13) {
        return name.slice(0, 13) + '...'
      } else if (type === 'ellipse' && name.length > 9) {
        return name.slice(0, 9) + '...'
      } else if (type === 'circular' && name.length > 18) {
        return name.slice(0, 18) + '...'
      } else {
        return name
      }
    } else {
      if (type === 'rectangle' && name.length > 65) {
        return name.slice(0, 65) + '...'
      } else if (type === 'ellipse' && name.length > 45) {
        return name.slice(0, 45) + '...'
      } else if (type === 'circular' && name.length > 18) {
        return name.slice(0, 18) + '...'
      } else {
        return name
      }
    }
  }
)

/**
 * 节点状态
 */
const getClass = (node: Card) => {
  if (
    workFlowStore.currentFlow === 'FlowNodeData' &&
    !workFlowStore.defaultChildConfig
  ) {
    // 当前处于节点关联节点的查看模式
    if (node.join) {
      return 'join'
    }
    return 'un_start'
  } else {
    if (node.accessStatus === AccessStatusEnum.NO_ACCESS) {
      return 'no_access'
    }
    switch (node.nodeStatus) {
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
        return 'un_start'
    }
  }
}
const formatTime = (time: string) => {
  return dayjs(time).format('MM/DD HH:mm')
}

const formatDuration = (workDuration: number | string) => {
  // 将分钟转换为天和小时
  const totalMinutes = Number(workDuration)
  let days = Math.floor(totalMinutes / (24 * 60))
  let hours = Number(((totalMinutes % (24 * 60)) / 60).toFixed(1))
  return `${days}天${hours}小时`
}

// 左单击
const joinNodeId = ref('')
const dialogVisible = ref(false)
function handleCard() {
  if (workFlowStore.currentFlow === 'FlowNodeData') {
    if (workFlowStore.defaultChildConfig) {
      if (props.data.nodeType === NodeTypeEnum.MILEPOST) {
        ElMessage.warning('里程碑不能被关联')
        return
      }
      if (joinProcess.value?.tarNodeId || hasJoinNode.value) {
        ElMessage.warning('当前节点已关联节点或流程，禁止关联')
        return
      }
      // 如果节点被关联过一次，则提示
      if (currentNodeHasNode()) {
        ElMessage.warning('当前节点已被关联，请勿重复关联')
        return
      }
      // 第一次关联节点时，defaultChildConfig有值，打开确认关联对话框
      joinNodeId.value = props.data.id!
      dialogVisible.value = true
    } else {
      // 父流程点击已经被关联的节点时，defaultChildConfig没有值，展开对话框
      eventbus.$emit('showDrawer', props.data)
    }
  } else {
    eventbus.$emit('showDrawer', props.data)
  }
}

// 判断currentNode中是否存在当前被关联的节点
const currentNodeHasNode = () => {
  const joinNodes =
    workFlowStore.currentNode?.nodeJoinDetail?.[NodeJoinDetailEnum.JOIN_NODE] ||
    []
  return joinNodes.some((e: JoinDetail) => e.tarNodeId === props.data.id)
}

// 关闭dialog
const closeDialog = () => {
  joinNodeId.value = ''
}

// 关联节点
const joinNodeLoading = ref(false)
const joinNode = async () => {
  const nodeId = workFlowStore.currentNode?.id
  if (!nodeId) return
  const { status } = await joinNodeApi(nodeId, joinNodeId.value, true)
  if (status) {
    ElMessage.success('关联成功')
    dialogVisible.value = false
    workFlowStore.setCurrentFlow('flowMainData')
    workFlowStore.setStatusInfo(workFlowStore.getConfig?.name)
    const processId = workFlowStore.getConfig.id!
    const promise = await getNodeListApi(processId)
    if (promise.status) {
      workFlowStore.setFlowMainData(promise.info)
      const { getCardAndBranchByCardId } = useNodeUtil()
      const { card } = getCardAndBranchByCardId(
        workFlowStore.getFlowData.nodeList,
        nodeId
      )
      if (card) {
        eventbus.$emit('showDrawer', card)
        await setProcessInfo(processId)
      }
    }
  }
  joinNodeLoading.value = false
}

/**
 * 获取和设置流程的更新时间
 */
async function setProcessInfo(processId: string) {
  const { status, info } = await getProcessTimeApi(processId)
  if (status) {
    workFlowStore.setProcessInfo(info)
  }
}

function delCard() {
  ElMessageBox.confirm('确定删除该节点吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    eventbus.$emit('delCard', props.data)
  })
}

/**
 * 获取子流程
 */
const joinProcessLoading = ref(false)
const getJoinProcess = async (tarNodeId: string | undefined) => {
  if (!tarNodeId) return
  workFlowStore.setCurrentNode(null)
  joinProcessLoading.value = true
  const processId = tarNodeId
  Promise.all([getProcessById(processId), getNodeListApi(processId)])
    .then((res) => {
      const [process, nodeList] = res
      if (process.status && nodeList.status) {
        workFlowStore.setCurrentFlow('flowChildData')
        workFlowStore.setDefaultConfig(process.info)
        workFlowStore.setFlowMainData(nodeList.info)
        workFlowStore.setStatusInfo(workFlowStore.getFlowName)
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
 * 添加分支或操作
 */
function addBranchOrCard(type: NodeOperateTypeEnum) {
  if (type === NodeOperateTypeEnum.BRANCH) {
    eventbus.$emit('addBranch', props.data)
  } else {
    eventbus.$emit('addCard', { propsData: props.data, nodeType: type })
  }
}

/**
 * card转branch
 */
function cardToBranch() {
  eventbus.$emit('cardToBranch', props.data)
}
</script>
<style lang="scss">
.flow-card-el-popover {
  width: 180px !important;
  height: auto;

  .context-menu {
    &-item {
      height: 28px;
      padding: 6px;
      cursor: pointer;

      &:hover {
        background-color: #4d82ff33;
      }
    }
  }
}

.el-popover-card {
  padding: 6px !important;

  .to-branch {
    width: 100%;
    height: 28px;
    margin: 0;
  }
}

.active-node {
  .larkflow-steps-rectangle-card,
  .larkflow-steps-ellipse-card {
    border-color: #05ff00 !important;
  }
}
</style>
<style lang="scss" scoped>
.flow-editor-node-container {
  position: relative;

  .join-process-node {
    position: absolute;
    top: 8px;
    left: 4px;
    display: flex;

    .svg-icon {
      margin: 0 2px;
    }
  }

  .card-hover-btns {
    display: none;
  }

  &:hover .card-hover-btns {
    position: absolute;
    bottom: -12px;
    left: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    height: 24px;
    padding: 0 8px;
    background-color: var(--fill-light);
    border-radius: 5px;
    box-shadow: 0 0 4px 0 rgb(0 0 0 / 30%);
    transform: translateX(-50%);

    .el-button {
      width: 18px;
      height: 18px;
      padding: 4px;
    }
  }
}

.larkflow-card-content {
  display: flex;
  flex-direction: column;
  justify-content: space-around;
  width: 100%;
  height: 100%;
  padding: 0 4px;
  font-size: 13px;
  border-radius: 5px;

  &-row1 {
    position: relative;
    display: flex;
    justify-content: space-between;

    span {
      padding: 1px 2px;
      border-radius: 2px;
    }
    .duty-user-name {
      font-size: 12px;
    }
  }

  &-row2 {
    text-align: center;

    span {
      padding: 1px 4px;
      border-radius: 2px;
    }
  }

  &-row3 {
    position: relative;
    display: flex;
    justify-content: space-between;

    span {
      padding: 1px 2px;
      border-radius: 2px;
    }
  }

  .star {
    font-size: 18px;
    color: #000;
  }

  .square {
    width: 12px;
    height: 12px;
    background-color: #000;
  }

  .triangle {
    position: relative;
    bottom: 4px;
    width: 0;
    height: 0;
    border: 8px solid transparent;
    border-bottom: 14px solid #000;
  }

  .title {
    display: flex;
    align-items: center;
    justify-content: center;

    span {
      margin-right: 4px;
    }
  }

  &-ellipse {
    display: flex;
    align-items: center;
    justify-content: center;

    span {
      margin-right: 4px;
    }
  }
}

.larkflow-steps-ellipse-card {
  .title {
    position: relative;
    top: -10px;
  }

  .larkflow-card-content {
    padding: 0 25px;
  }

  .larkflow-card-content-row1 {
    position: relative;
    top: -4px;
    .duty-user-name {
      font-size: 12px;
    }
  }

  .larkflow-card-content-row2 {
    position: relative;
    top: -6px;
  }
}

:deep(.bottom-btn-hover) {
  position: absolute;
  top: -12px;
  left: 34px;
  z-index: 9;
  display: none;
  padding: 10px;
  background-color: var(--fill-dark);
  border-radius: 8px;
  box-shadow: 0 4px 16px 0 rgb(0 0 0 / 7.5%);

  .el-button {
    width: 74px;
    height: 56px;
    padding: 0;
    margin: 0;
    border: none;

    .btn-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 8px;

      .svg-icon {
        font-size: 16px;
      }
    }
  }
}

:deep(.bottom-btn) {
  position: relative;

  &:hover .bottom-btn-hover {
    display: flex !important;
    justify-content: space-between;
  }
}

:deep(.expand-bottom-btn) {
  position: absolute;
  top: 0;
  left: 0;
  width: 35px;
  height: 35px;

  &:hover + .bottom-btn .bottom-btn-hover {
    display: flex !important;
    justify-content: space-between;
  }
}

.un_start {
  color: #222;
  background-color: #fff !important;
}

.start {
  color: #222;
  background-color: #6bc2fd !important;
}

.apply {
  color: #222;
  background-color: #97e2ac !important;
}

.complete {
  color: #fff;
  background-color: #006755 !important;
}

.delay {
  color: #fff;
  background-color: #b33f2e !important;
}

.reject {
  color: #fff;
  background-color: #b33f2e !important;
}

.join {
  color: #222;
  background-color: #97e2ac !important;
}

.no_access {
  color: #222;
  background-color: #ccc !important;
}

:deep(.el-dialog__body) {
  display: flex;
  align-items: center;
  height: 60px !important;
  font-size: 14px;
  font-weight: 600;
}
</style>
