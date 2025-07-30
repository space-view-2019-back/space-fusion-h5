import { cloneDeep } from 'lodash-es'

import { computed } from 'vue'

import { getUUID } from '@monorepo/utils'

import { useWorkFlowStore } from '@/store'

import { useNodeUtil } from '../hooks/useNode'
import {
  AccessStatusEnum,
  GroupTypeEnum,
  NodeJoinDetailEnum,
  NodeTypeEnum,
  StatusEnum,
  TechGroupTypeEnum,
} from '../types'

const workFlowStore = useWorkFlowStore()
const processId = computed(() => {
  if (workFlowStore.currentFlow === 'flowMainData') {
    return workFlowStore.defaultConfig?.id
  } else {
    return workFlowStore.defaultChildConfig?.id
  }
})
const { getCardAndBranchByCardId } = useNodeUtil()
export function useMaps() {
  const statusLabelMaps: Record<StatusEnum, string> = {
    1: '未启动',
    2: '已启动',
    3: '审核中',
    4: '已完成',
    5: '已延迟',
    6: '已驳回',
    7: '已终止',
  }
  const statusButtonMaps = {
    // 责任人
    1: '启动节点',
    2: '完成节点',
    // 审核人
    3: '确认节点',
    5: '完成节点',
    6: '完成节点',
    // 管理员，管理员所有都可以点
    4: '重置到未启动状态',
    // 监控人所有的都看不到
  }
  const statusWarningButtonMaps = {
    1: '',
    2: '', //延迟节点
    3: '驳回节点',
    4: '',
    6: '延迟节点',
  }
  return { statusLabelMaps, statusButtonMaps, statusWarningButtonMaps }
}

export function judgePreviousNodeCompletedOrNot(
  allNodes: any,
  currentNode: any
) {
  let status: StatusEnum | null = null
  let isFind = false
  if (currentNode.parentId) {
    // 分支内部
    const { branch } = getCardAndBranchByCardId(allNodes, currentNode.id)
    if (!branch) return status
    for (let i = 0; i < branch.children.length; i++) {
      const group = branch.children[i]
      for (let j = 0; j < group.children.length; j++) {
        const card = group.children[j]
        if (j === 0 && card.id === currentNode.id) {
          status = judgePreviousNode(allNodes, currentNode)
          isFind = true
          break
        } else if (card.id === currentNode.id) {
          status = group.children[j - 1].nodeStatus
          isFind = true
          break
        }
      }
      if (isFind) {
        break
      }
    }
  } else {
    status = judgePreviousNode(allNodes, currentNode)
  }
  return status
}

export const judgePreviousNode = (allNodes: any, currentNode: any) => {
  let preNodeCompleted: StatusEnum | null = null
  let isFind = false
  recursionNode(allNodes, currentNode, StatusEnum.COMPLETE)
  return preNodeCompleted

  function recursionNode(
    tree: any[],
    currentNode: any,
    preNodeStatus: StatusEnum
  ) {
    const size = tree.length
    for (let i = 0; i < size; i++) {
      const element = tree[i]
      if (element.id === currentNode?.id) {
        // 如果是分支外
        isFind = true
        if (i > 0) {
          const preNode = tree[i - 1]
          preNodeCompleted = preNode.nodeStatus
        } else {
          preNodeCompleted = preNodeStatus
        }
        break
      }
    }
    if (!isFind) {
      const { branch } = getCardAndBranchByCardId(allNodes, currentNode.id)
      if (branch) {
        recursionNode(tree, branch, StatusEnum.COMPLETE)
      }
    }
  }
}

export const persons = () => {
  return [
    {
      name: '王森',
      id: 'yrz',
      techGroup: 'dianqi',
    },
    {
      name: '王欢',
      id: 'zcy',
      techGroup: 'dongli',
    },
    {
      name: '赖嘉诚',
      id: 'ljc',
      techGroup: 'qianxing',
    },
  ]
}

// 专业组可选
export const createProGroupOptions = () => {
  return [
    {
      value: 'dongli',
      label: '星务软件和控制软件组',
    },
    {
      value: 'dianqi',
      label: '控制组',
    },
    {
      value: 'qianxing',
      label: '星务组',
    },
  ]
}

// 型号可选
export const createModelOptions = () => {
  return [
    {
      value: 'tianmu',
      label: '天目',
    },
    {
      value: 'hainan',
      label: '海南',
    },
  ]
}

/**
 * 创建空责任人
 */
export interface User {
  createTime: string
  id: number | string | null
  lastLoginLog?: any
  mobile: string
  nickname: string
  onLine: boolean
  role: string
  status: string
  techGroup: string
  username: string
}
export const createEmptyUser = (): User => {
  return {
    createTime: '',
    id: null,
    lastLoginLog: {
      id: '',
      loginIp: '',
      loginTime: '',
      userId: '',
    },
    mobile: '',
    nickname: '',
    onLine: false,
    role: '',
    status: '',
    techGroup: '',
    username: '',
  }
}

export interface JoinDetail {
  tarNodeId: string
  joinName: string
}
/**
 * 创建指令
 */
export interface Card {
  delayDescription: string
  groupType: GroupTypeEnum
  nodeType: NodeTypeEnum
  processId: string | undefined
  fakeId: string
  parentId: string | null
  nodeStatus: StatusEnum
  name: string
  dutyUserId: string
  approveUserId: string
  workDuration: number | string
  actualWorkDuration: number | string
  preNodeId: null | string
  scheduledStartTime: string
  scheduledEndTime: string
  scheduledLastStartTime: string
  scheduledLastEndTime: string
  actualStartTime: string
  actualEndTime: string
  accessStatus: AccessStatusEnum
  techGroupType: TechGroupTypeEnum
  techGroup: string
  id?: string
  updateTime?: string
  children: any[]
  // joinProcessName?: string
  // joinProcessId?: string
  // joinNodeId?: string
  // joinNodeName?: string
  nodeJoinDetail?: Record<NodeJoinDetailEnum, Array<JoinDetail>>
  join?: boolean // 当前节点下是否被关联
  processTime: string
  // associated: boolean // 当前节点是否被关联
}
export const createCard = (
  nodeType: NodeTypeEnum,
  startTime: string,
  endTime: string
): Card => {
  const isMilepost = nodeType === NodeTypeEnum.MILEPOST
  return {
    delayDescription: '',
    groupType: GroupTypeEnum.CARD,
    nodeType: nodeType,
    processId: processId.value,
    fakeId: getUUID(),
    parentId: null,
    nodeStatus: StatusEnum.UN_START,
    name: '',
    dutyUserId: '',
    approveUserId: workFlowStore.getConfig?.defApplyUserId,
    workDuration: 0,
    preNodeId: null,
    scheduledStartTime: isMilepost ? '' : startTime,
    scheduledEndTime: isMilepost ? '' : startTime,
    scheduledLastStartTime: isMilepost ? '' : endTime,
    scheduledLastEndTime: isMilepost ? '' : endTime,
    actualStartTime: '',
    actualEndTime: '',
    accessStatus: AccessStatusEnum.ACCESS,
    techGroupType: TechGroupTypeEnum.SQUARE,
    techGroup: '',
    processTime: '',
    children: [],
    actualWorkDuration: 0,
  }
}

/**
 * 创建group
 */
export interface Group {
  groupType: GroupTypeEnum
  nodeStatus: 1 | 4
  nodeType: NodeTypeEnum
  processId?: string
  fakeId: string
  parentId: string
  preNodeId: string | null
  children: Card[]
  workDuration: number | string
  scheduledStartTime: string
  scheduledEndTime: string
  scheduledLastStartTime: string
  scheduledLastEndTime: string
  id?: string
  processTime: string
}
export const createGroup = (
  card: Card | null,
  startTime: string,
  endTime: string
): Group => {
  const newIns = card || createCard(NodeTypeEnum.TECHNOLOGY, startTime, endTime)
  const newGroup: Group = {
    groupType: GroupTypeEnum.GROUP,
    nodeStatus: 1, // 只有两种状态，1 和 4
    nodeType: 1,
    processId: processId.value,
    fakeId: getUUID(),
    parentId: '',
    preNodeId: null,
    children: [],
    workDuration: 0,
    scheduledStartTime: startTime,
    scheduledEndTime: startTime,
    scheduledLastStartTime: endTime,
    scheduledLastEndTime: endTime,
    processTime: '',
  }
  newIns.parentId = newGroup.fakeId
  newGroup.children.push(newIns)
  return newGroup
}

/**
 * @returns 创建分支
 */
export interface Branch {
  groupType: GroupTypeEnum
  nodeStatus: 1 | 4
  nodeType: 1
  processId?: string
  id: string
  fakeId: string
  parentId: string
  preNodeId?: string | null
  workDuration: number | string
  scheduledStartTime: string
  scheduledEndTime: string
  scheduledLastStartTime: string
  scheduledLastEndTime: string
  children: Group[]
  updateTime?: string
  accessStatus?: AccessStatusEnum
  processTime: string
}
export const createBranch = (startTime: string, endTime: string): Branch => {
  // const defaultStartTime = startTime || workFlowStore.getConfig?.startTime
  // const defaultEndTime = endTime || defaultStartTime
  const newBranch: Branch = {
    groupType: GroupTypeEnum.BRANCH,
    nodeStatus: 1, // 只有两种状态，1 和 4
    nodeType: 1,
    processId: processId.value,
    id: '',
    fakeId: getUUID(),
    parentId: '',
    workDuration: 0,
    scheduledStartTime: startTime,
    scheduledEndTime: startTime,
    scheduledLastStartTime: endTime,
    scheduledLastEndTime: endTime,
    children: [],
    processTime: '',
  }
  /* 创建两个group */
  for (let i = 0; i < 2; i++) {
    const newGroup = createGroup(null, startTime, endTime)
    newGroup.parentId = newBranch.fakeId
    newBranch.children.push(newGroup)
  }
  return newBranch
}

/**
 * card复制功能
 * card 复制插入的前一个节点
 * options 需要copy的内容
 */
export const createCardByCopy = (card: Card, options: Partial<Card>) => {
  return {
    delayDescription: '',
    groupType: GroupTypeEnum.CARD,
    nodeType: options.nodeType,
    processId: processId.value,
    fakeId: getUUID(),
    parentId: card.parentId,
    nodeStatus: StatusEnum.UN_START,
    name: options.name,
    dutyUserId: options.dutyUserId,
    approveUserId: options.approveUserId,
    workDuration: options.workDuration,
    preNodeId: card.id,
    scheduledStartTime: '',
    scheduledEndTime: '',
    scheduledLastStartTime: '',
    scheduledLastEndTime: '',
    actualStartTime: '',
    actualEndTime: '',
    accessStatus: options.accessStatus,
    techGroupType: options.techGroupType,
    techGroup: '',
    processTime: '',
    associated: false,
    children: [],
  }
}

/**
 * 根据已存在card创建分支，card目前只能是接入状态
 */
export const createBranchByCard = (card: Card) => {
  const newBranch: Branch = {
    groupType: GroupTypeEnum.BRANCH,
    nodeStatus: 1, // 只有两种状态，1 和 4
    nodeType: 1,
    processId: processId.value,
    id: '',
    fakeId: getUUID(),
    parentId: '',
    workDuration: 0,
    scheduledStartTime: card.scheduledStartTime,
    scheduledEndTime: card.scheduledEndTime,
    scheduledLastStartTime: card.scheduledLastStartTime,
    scheduledLastEndTime: card.scheduledLastEndTime,
    accessStatus: AccessStatusEnum.ACCESS,
    processTime: '',
    children: [],
  }
  /* 创建两个group */
  for (let i = 0; i < 2; i++) {
    let newGroup
    if (i === 0) {
      card = cloneDeep(card)
      delete card.id
      newGroup = createGroupByCard(card, false)
    } else {
      newGroup = createGroupByCard(card, true)
    }
    newGroup.parentId = newBranch.fakeId
    newBranch.children.push(newGroup)
  }
  return newBranch
}

export const createGroupByCard = (card: Card, isRight: boolean): Group => {
  let newIns: Card
  if (isRight) {
    // 创建右侧card
    newIns = createCardByCard(card)
  } else {
    newIns = card
  }
  const newGroup: Group = {
    groupType: GroupTypeEnum.GROUP,
    nodeStatus: 1, // 只有两种状态，1 和 4
    nodeType: 1,
    processId: processId.value,
    fakeId: getUUID(),
    parentId: '',
    preNodeId: null,
    children: [],
    workDuration: 0,
    scheduledStartTime: card.scheduledStartTime,
    scheduledEndTime: isRight ? card.scheduledStartTime : card.scheduledEndTime,
    scheduledLastStartTime: isRight
      ? card.scheduledLastEndTime
      : card.scheduledLastStartTime,
    scheduledLastEndTime: card.scheduledLastEndTime,
    processTime: '',
  }
  newIns.parentId = newGroup.fakeId
  newGroup.children.push(newIns)
  return newGroup
}

export const createCardByCard = (card: Card): Card => {
  return {
    delayDescription: '',
    groupType: GroupTypeEnum.CARD,
    nodeType: NodeTypeEnum.TECHNOLOGY,
    processId: processId.value,
    fakeId: getUUID(),
    parentId: null,
    nodeStatus: StatusEnum.UN_START,
    name: '',
    dutyUserId: '',
    approveUserId: workFlowStore.getConfig?.defApplyUserId,
    workDuration: 0,
    preNodeId: null,
    scheduledStartTime: card.scheduledStartTime,
    scheduledEndTime: card.scheduledStartTime,
    scheduledLastStartTime: card.scheduledLastEndTime,
    scheduledLastEndTime: card.scheduledLastEndTime,
    actualStartTime: '',
    actualEndTime: '',
    accessStatus: AccessStatusEnum.ACCESS,
    techGroupType: TechGroupTypeEnum.SQUARE,
    techGroup: '',
    processTime: '',
    actualWorkDuration: 0,
    children: [],
  }
}
