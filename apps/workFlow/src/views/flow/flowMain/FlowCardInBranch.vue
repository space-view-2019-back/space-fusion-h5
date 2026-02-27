<template>
  <div
    class="flow-editor-node list-group-item approval"
    :id="data.id"
    :class="{
      'active-node': joinNodeId === data.id,
      'not-move': isOnlyAccessNodeAndNotMilepost,
    }"
  >
    <!-- 顶部箭头 -->
    <div class="top-arrow">
      <el-icon color="#c4c4c4"><ArrowDownBold /></el-icon>
    </div>

    <div class="flow-editor-node-container" @click="handleCard">
      <!-- 技术工作节点，矩形 -->
      <div
        class="larkflow-steps-rectangle-card"
        :class="getClass(data)"
        :id="`${data.id}_style`"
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
              class="triangle"
              v-else-if="data.techGroupType === 'triangle'"
            ></div>
            <div class="square" v-else></div>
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
      <div class="larkflow-steps-circular-card" :id="`${data.id}_style`" v-else>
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
        <svg-icon
          icon-class="joinProcess"
          color="#0c419a"
          v-if="joinProcess?.tarNodeId"
        />
        <svg-icon icon-class="joinNode" v-if="hasJoinNode" />
        <svg-icon icon-class="associated" v-if="hasNodeJoin" />
      </div>
    </div>
    <div class="bottom-v-line"></div>
    <!-- 分支内的节点 -->
    <AddNode
      :user="user"
      :add-branch-or-card="addBranchOrCard"
      :show-branch-button="false"
    />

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
import { useUserStore, useWorkFlowStore } from '@/store'
import EvenBus from '@/utils/eventbus'

import { Card } from '../hooks'
import { useNodeUtil } from '../hooks/useNode'
import {
  AccessStatusEnum,
  NodeJoinDetailEnum,
  NodeOperateTypeEnum,
  NodeTypeEnum,
} from '../types'
import AddNode from './AddNode.vue'

const props = defineProps({
  data: { required: true, type: Object as PropType<Card> },
  branchData: { required: true, type: Object },
})

const workFlowStore = useWorkFlowStore()
const user = useUserStore()
const route = useRoute()

/**
 * 判断当前时间是否在流程结束时间之后
 */
const isOverFlow = (time: string) => {
  const flowEndTime = dayjs(workFlowStore.getProcessInfo?.processEndTime)
  return dayjs(time).isAfter(flowEndTime)
}

const perspectiveMode = computed(() => workFlowStore.perspectiveMode)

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
/**
 * 节点状态
 */
const getClass = (node: Card) => {
  if (
    workFlowStore.currentFlow === 'FlowNodeData' &&
    !workFlowStore.defaultChildConfig
  ) {
    // 当前处于查看模式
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

const joinNodeId = ref('')
const dialogVisible = ref(false)
function handleCard() {
  if (workFlowStore.currentFlow === 'FlowNodeData') {
    if (workFlowStore.defaultChildConfig) {
      // 第一次关联节点时，defaultChildConfig有值，打开确认关联对话框
      if (props.data.nodeType === NodeTypeEnum.MILEPOST) {
        ElMessage.warning('里程碑不能被关联')
        return
      }
      if (joinProcess.value?.tarNodeId || hasJoinNode.value) {
        ElMessage.warning('当前节点已关联节点或流程，禁止关联')
        return
      }
      joinNodeId.value = props.data.id!
      dialogVisible.value = true
    } else {
      // 父流程点击已经被关联的节点时，defaultChildConfig没有值，展开对话框
      EvenBus.$emit('showDrawer', props.data)
    }
  } else {
    EvenBus.$emit('showDrawer', props.data)
  }
}

// 关闭dialog
const closeDialog = () => {
  joinNodeId.value = ''
}

// 关联节点
const joinNodeLoading = ref(false)
const joinNode = async () => {
  console.log(joinNodeId.value)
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
        EvenBus.$emit('showDrawer', card)
        await setProcessInfo(processId)
      }
    }
  }
  joinNodeLoading.value = false
}

/**
 * 如果group上只有一个接入节点，且是当前节点，那就不能被拖动
 * 不考虑只有一个里程碑的情况，因为删除之前有判断
 * 为true时，禁止被拖动
 */
const isOnlyAccessNodeAndNotMilepost = computed(() => {
  const group = props.branchData
  const accessNodeList: Card[] = group.children.filter((card: Card) => {
    if (
      card.accessStatus === AccessStatusEnum.ACCESS &&
      card.nodeType !== NodeTypeEnum.MILEPOST
    ) {
      return true
    }
    return false
  })
  if (accessNodeList.length > 1) {
    // 大于1时，不限制拖拽
    return false
  } else if (
    accessNodeList.length === 1 &&
    accessNodeList[0].id !== props.data.id
  ) {
    // 等于1时，且接入节点不是自己，不限制拖拽
    return false
  } else {
    return true
  }
})

const delCard = () => {
  ElMessageBox.confirm('确定删除该节点吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    confirmDelCard()
  })
}

function confirmDelCard() {
  const group = props.branchData
  if (group.children.length > 1) {
    // 如果删除的是里程碑，直接删除
    if (props.data.nodeType === NodeTypeEnum.MILEPOST) {
      EvenBus.$emit('delCard', props.data)
      return
    }
    // 如果删除的不是里程碑，
    // 删除节点后要保证，分支上至少有一个接入的节点，否则提示不让删
    const canDelete = group.children.some((card: Card) => {
      if (
        card.id !== props.data.id &&
        card.accessStatus === AccessStatusEnum.ACCESS &&
        card.nodeType !== NodeTypeEnum.MILEPOST
      ) {
        return true
      }
    })
    if (!canDelete) {
      ElMessage.warning('分支上至少需保留一个接入的节点')
      return
    }
    EvenBus.$emit('delCard', props.data)
  } else {
    // 删除分支
    EvenBus.$emit('delBranch', group)
  }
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
 * 获取和设置流程的更新时间
 */
async function setProcessInfo(processId: string) {
  const { status, info } = await getProcessTimeApi(processId)
  if (status) {
    workFlowStore.setProcessInfo(info)
  }
}

/**
 * 添加分支或操作
 */
function addBranchOrCard(type: NodeOperateTypeEnum) {
  EvenBus.$emit('addCard', { propsData: props.data, nodeType: type })
}
</script>
<style lang="scss" scoped>
.flow-editor-node-container {
  position: relative;

  .join-process-node {
    position: absolute;
    top: 8px;
    left: 4px;
    display: flex;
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
    display: flex;
    justify-content: space-between;
    position: relative;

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
    display: flex;
    justify-content: space-between;
    position: relative;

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
  background-color: #fff;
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
  color: #333;
  background-color: #fff !important;
}

.start {
  color: #333;
  background-color: #6bc2fd !important;
}

.apply {
  color: #333;
  background-color: #97e2ac !important;
}

.complete {
  color: #fff;
  background-color: #006755 !important;
}

.delay {
  color: #333;
  background-color: #b33f2e !important;
}

.reject {
  color: #fff;
  background-color: #b33f2e !important;
}

.join {
  color: #006755;
  background-color: #97e2ac !important;
}

.no_access {
  color: #333;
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
