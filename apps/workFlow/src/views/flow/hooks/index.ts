import { cloneDeep } from 'lodash-es'

import { computed } from 'vue'

import { getRandomId } from '@monorepo/utils'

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
    3: '',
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
  workType?: number // 工作类型
  estimateWorkDuration?: number // 预计工时（分钟）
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
    fakeId: getRandomId(),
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
    fakeId: getRandomId(),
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
    fakeId: getRandomId(),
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
    fakeId: getRandomId(),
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
    fakeId: getRandomId(),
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
    fakeId: getRandomId(),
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
    fakeId: getRandomId(),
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

export const createFlowMainData = () => {
  return [
    {
      groupType: 'branch',
      id: '',
      fakeId: '7020648501948190720',
      parentId: '',
      sort: 1,
      estimatedDuration: { days: 2, hours: 2 },

      scheduledStartTime: '2023-01-15 10:35:35',
      scheduledEndTime: '2023-01-17 12:35:35',
      scheduledLastStartTime: '2023-01-15 10:35:35',
      scheduledLastEndTime: '2023-01-17 12:35:35',
      children: [
        {
          groupType: 'group',
          id: '',
          fakeId: '7020648501952385024',
          parentId: '7020648501948190720',
          sort: 1,
          children: [
            {
              groupType: 'card',
              nodeStatus: 1,
              nodeType: 1,
              id: '',
              fakeId: '7020648501948190721',
              parentId: '7020648501952385024',
              sort: 1,
              name: '各分系统正式输入',
              dutyUser: { id: '', name: '', techGroup: '' },
              approveUser: { id: '', name: '', techGroup: '' },
              estimatedDuration: { days: 2, hours: 2 },

              scheduledStartTime: '2023-01-15 10:35:35',
              scheduledEndTime: '2023-01-17 12:35:35',
              scheduledLastStartTime: '2023-01-15 10:35:35',
              scheduledLastEndTime: '2023-01-17 12:35:35',
              children: [],
            },
          ],
          estimatedDuration: { days: 2, hours: 2 },
          scheduledStartTime: '2023-01-15 10:35:35',
          scheduledEndTime: '2023-01-17 12:35:35',
          scheduledLastStartTime: '2023-01-15 10:35:35',
          scheduledLastEndTime: '2023-01-17 12:35:35',
        },
        {
          groupType: 'group',
          id: '',
          fakeId: '7020648501952385026',
          parentId: '7020648501948190720',
          sort: 1,
          children: [
            {
              groupType: 'card',
              nodeStatus: 1,
              nodeType: 1,
              id: '',
              fakeId: '7020648501952385025',
              parentId: '7020648501952385026',
              sort: 1,
              name: '项目办初步顶层输入',
              dutyUser: { id: '', name: '', techGroup: '' },
              approveUser: { id: '', name: '', techGroup: '' },
              estimatedDuration: { days: 2, hours: 0 },
              scheduledStartTime: '2023-01-15 10:35:35',
              scheduledEndTime: '2023-01-17 10:35:35',
              scheduledLastStartTime: '2023-01-15 10:35:35',
              scheduledLastEndTime: '2023-01-17 10:35:35',
              children: [],
            },
          ],
          estimatedDuration: { days: 2, hours: 0 },
          scheduledStartTime: '2023-01-15 10:35:35',
          scheduledEndTime: '2023-01-17 10:35:35',
          scheduledLastStartTime: '2023-01-15 10:35:35',
          scheduledLastEndTime: '2023-01-17 10:35:35',
        },
      ],
    },
    {
      groupType: 'card',
      nodeStatus: 1,
      nodeType: 1,
      id: '',
      fakeId: '7020648447749394432',
      parentId: '',
      sort: 1,
      name: '初步构建三维建模',
      dutyUser: { id: '', name: '', techGroup: '' },
      approveUser: { id: '', name: '', techGroup: '' },
      estimatedDuration: { days: 3, hours: 0 },
      scheduledStartTime: '2023-01-17 12:35:35',
      scheduledEndTime: '2023-01-20 12:35:35',
      scheduledLastStartTime: '2023-01-17 12:35:35',
      scheduledLastEndTime: '2023-01-20 12:35:35',
      children: [],
    },
    {
      groupType: 'branch',
      id: '',
      fakeId: '7020653626573983744',
      parentId: '',
      sort: 1,
      estimatedDuration: { days: 4, hours: 0 },
      scheduledStartTime: '2023-01-20 12:35:35',
      scheduledEndTime: '2023-01-24 12:35:35',
      scheduledLastStartTime: '2023-01-20 12:35:35',
      scheduledLastEndTime: '2023-01-24 12:35:35',
      children: [
        {
          groupType: 'group',
          id: '',
          fakeId: '7020653626573983746',
          parentId: '7020653626573983744',
          sort: 1,
          children: [
            {
              groupType: 'card',
              nodeStatus: 1,
              nodeType: 1,
              id: '',
              fakeId: '7020653626573983745',
              parentId: '7020653626573983746',
              sort: 1,
              name: '太阳电池板正面禁布区初稿',
              dutyUser: { id: '', name: '', techGroup: '' },
              approveUser: { id: '', name: '', techGroup: '' },
              estimatedDuration: { days: 2, hours: 0 },
              scheduledStartTime: '2023-01-20 12:35:35',
              scheduledEndTime: '2023-01-22 12:35:35',
              scheduledLastStartTime: '2023-01-20 12:35:35',
              scheduledLastEndTime: '2023-01-22 12:35:35',
              children: [],
            },
          ],
          estimatedDuration: { days: 2, hours: 0 },
          scheduledStartTime: '2023-01-20 12:35:35',
          scheduledEndTime: '2023-01-22 12:35:35',
          scheduledLastStartTime: '2023-01-20 12:35:35',
          scheduledLastEndTime: '2023-01-22 12:35:35',
        },
        {
          groupType: 'group',
          id: '',
          fakeId: '7020653626573983748',
          parentId: '7020653626573983744',
          sort: 1,
          children: [
            {
              groupType: 'card',
              nodeStatus: 1,
              nodeType: 1,
              id: '',
              fakeId: '7020653626573983747',
              parentId: '7020653626573983748',
              sort: 1,
              name: '初步卫星包络、质量特性数据',
              dutyUser: { id: '', name: '', techGroup: '' },
              approveUser: { id: '', name: '', techGroup: '' },
              estimatedDuration: { days: 4, hours: 0 },
              scheduledStartTime: '2023-01-20 12:35:35',
              scheduledEndTime: '2023-01-24 12:35:35',
              scheduledLastStartTime: '2023-01-20 12:35:35',
              scheduledLastEndTime: '2023-01-24 12:35:35',
              children: [],
            },
          ],
          estimatedDuration: { days: 4, hours: 0 },
          scheduledStartTime: '2023-01-20 12:35:35',
          scheduledEndTime: '2023-01-24 12:35:35',
          scheduledLastStartTime: '2023-01-20 12:35:35',
          scheduledLastEndTime: '2023-01-24 12:35:35',
        },
      ],
    },
    {
      groupType: 'branch',
      id: '',
      fakeId: '7020654157476401152',
      parentId: '',
      sort: 1,
      estimatedDuration: { days: 4, hours: 0 },

      scheduledStartTime: '2023-01-24 12:35:35',
      scheduledEndTime: '2023-01-28 12:35:35',
      scheduledLastStartTime: '2023-01-24 12:35:35',
      scheduledLastEndTime: '2023-01-28 12:35:35',
      children: [
        {
          groupType: 'group',
          id: '',
          fakeId: '7020654157476401154',
          parentId: '7020654157476401152',
          sort: 1,
          children: [
            {
              groupType: 'card',
              nodeStatus: 1,
              nodeType: 1,
              id: '',
              fakeId: '7020654157476401153',
              parentId: '7020654157476401154',
              sort: 1,
              name: '热管投产技术要求',
              dutyUser: { id: '', name: '', techGroup: '' },
              approveUser: { id: '', name: '', techGroup: '' },
              estimatedDuration: { days: 4, hours: 0 },

              scheduledStartTime: '2023-01-24 12:35:35',
              scheduledEndTime: '2023-01-28 12:35:35',
              scheduledLastStartTime: '2023-01-24 12:35:35',
              scheduledLastEndTime: '2023-01-28 12:35:35',
              children: [],
            },
          ],
          estimatedDuration: { days: 4, hours: 0 },

          scheduledStartTime: '2023-01-24 12:35:35',
          scheduledEndTime: '2023-01-28 12:35:35',
          scheduledLastStartTime: '2023-01-24 12:35:35',
          scheduledLastEndTime: '2023-01-28 12:35:35',
        },
        {
          groupType: 'group',
          id: '',
          fakeId: '7020654157476401156',
          parentId: '7020654157476401152',
          sort: 1,
          children: [
            {
              groupType: 'card',
              nodeStatus: 1,
              nodeType: 1,
              id: '',
              fakeId: '7020654157476401155',
              parentId: '7020654157476401156',
              sort: 1,
              name: '跨室各分系统正式输入',
              dutyUser: { id: '', name: '', techGroup: '' },
              approveUser: { id: '', name: '', techGroup: '' },
              estimatedDuration: { days: 1, hours: 0 },

              scheduledStartTime: '2023-01-24 12:35:35',
              scheduledEndTime: '2023-01-25 12:35:35',
              scheduledLastStartTime: '2023-01-24 12:35:35',
              scheduledLastEndTime: '2023-01-25 12:35:35',
              children: [],
            },
            {
              groupType: 'card',
              nodeStatus: 1,
              nodeType: 1,
              id: '',
              fakeId: '7020654478357434368',
              parentId: '7020654157476401156',
              sort: 1,
              name: '接口数据单机械会签',
              dutyUser: { id: '', name: '', techGroup: '' },
              approveUser: { id: '', name: '', techGroup: '' },
              estimatedDuration: { days: 1, hours: 1 },

              scheduledStartTime: '2023-01-25 12:35:35',
              scheduledEndTime: '2023-01-26 13:35:35',
              scheduledLastStartTime: '2023-01-25 12:35:35',
              scheduledLastEndTime: '2023-01-26 13:35:35',
              children: [],
            },
          ],
          estimatedDuration: { days: 2, hours: 1 },

          scheduledStartTime: '2023-01-24 12:35:35',
          scheduledEndTime: '2023-01-26 13:35:35',
          scheduledLastStartTime: '2023-01-24 12:35:35',
          scheduledLastEndTime: '2023-01-26 13:35:35',
        },
        {
          groupType: 'group',
          id: '',
          fakeId: '7020654163281317889',
          parentId: '7020654157476401152',
          sort: 1,
          children: [
            {
              groupType: 'card',
              nodeStatus: 1,
              nodeType: 1,
              id: '',
              fakeId: '7020654163281317888',
              parentId: '7020654163281317889',
              sort: 1,
              name: '项目办正式顶层输入',
              dutyUser: { id: '', name: '', techGroup: '' },
              approveUser: { id: '', name: '', techGroup: '' },
              estimatedDuration: { days: 3, hours: 0 },

              scheduledStartTime: '2023-01-24 12:35:35',
              scheduledEndTime: '2023-01-27 12:35:35',
              scheduledLastStartTime: '2023-01-24 12:35:35',
              scheduledLastEndTime: '2023-01-27 12:35:35',
              children: [],
            },
          ],
          estimatedDuration: { days: 3, hours: 0 },

          scheduledStartTime: '2023-01-24 12:35:35',
          scheduledEndTime: '2023-01-27 12:35:35',
          scheduledLastStartTime: '2023-01-24 12:35:35',
          scheduledLastEndTime: '2023-01-27 12:35:35',
        },
      ],
    },
    {
      groupType: 'card',
      nodeStatus: 1,
      nodeType: 2,
      id: '',
      fakeId: '7020654609853059072',
      parentId: '',
      sort: 1,
      name: '启动生产基线建立工作',
      dutyUser: { id: '', name: '', techGroup: '' },
      approveUser: { id: '', name: '', techGroup: '' },
      estimatedDuration: { days: 0, hours: 0 },

      scheduledStartTime: '2023-01-28 12:35:35',
      scheduledEndTime: '2023-01-28 12:35:35',
      scheduledLastStartTime: '2023-01-28 12:35:35',
      scheduledLastEndTime: '2023-01-28 12:35:35',
      children: [],
    },
    {
      groupType: 'card',
      nodeStatus: 1,
      nodeType: 1,
      id: '',
      fakeId: '7020654798395412480',
      parentId: '',
      sort: 1,
      name: '构建设计三维建模',
      dutyUser: { id: '', name: '', techGroup: '' },
      approveUser: { id: '', name: '', techGroup: '' },
      estimatedDuration: { days: 6, hours: 0 },

      scheduledStartTime: '2023-01-28 12:35:35',
      scheduledEndTime: '2023-02-03 12:35:35',
      scheduledLastStartTime: '2023-01-28 12:35:35',
      scheduledLastEndTime: '2023-02-03 12:35:35',
      children: [],
    },
    {
      groupType: 'branch',
      id: '',
      fakeId: '7020654903928295424',
      parentId: '',
      sort: 1,
      estimatedDuration: { days: 9, hours: 0 },

      scheduledStartTime: '2023-02-03 12:35:35',
      scheduledEndTime: '2023-02-12 12:35:35',
      scheduledLastStartTime: '2023-02-03 12:35:35',
      scheduledLastEndTime: '2023-02-12 12:35:35',
      children: [
        {
          groupType: 'group',
          id: '',
          fakeId: '7020654903928295426',
          parentId: '7020654903928295424',
          sort: 1,
          children: [
            {
              groupType: 'card',
              nodeStatus: 1,
              nodeType: 1,
              id: '',
              fakeId: '7020654903928295425',
              parentId: '7020654903928295426',
              sort: 1,
              name: '太阳电池阵构建',
              dutyUser: { id: '', name: '', techGroup: '' },
              approveUser: { id: '', name: '', techGroup: '' },
              estimatedDuration: { days: 6, hours: 0 },

              scheduledStartTime: '2023-02-03 12:35:35',
              scheduledEndTime: '2023-02-09 12:35:35',
              scheduledLastStartTime: '2023-02-03 12:35:35',
              scheduledLastEndTime: '2023-02-09 12:35:35',
              children: [],
            },
            {
              groupType: 'card',
              nodeStatus: 1,
              nodeType: 1,
              id: '',
              fakeId: '7020655134023618560',
              parentId: '7020654903928295426',
              sort: 1,
              name: '太阳电池阵IDS 1&& 2',
              dutyUser: { id: '', name: '', techGroup: '' },
              approveUser: { id: '', name: '', techGroup: '' },
              estimatedDuration: { days: 3, hours: 0 },

              scheduledStartTime: '2023-02-09 12:35:35',
              scheduledEndTime: '2023-02-12 12:35:35',
              scheduledLastStartTime: '2023-02-09 12:35:35',
              scheduledLastEndTime: '2023-02-12 12:35:35',
              children: [],
            },
          ],
          estimatedDuration: { days: 9, hours: 0 },

          scheduledStartTime: '2023-02-03 12:35:35',
          scheduledEndTime: '2023-02-12 12:35:35',
          scheduledLastStartTime: '2023-02-03 12:35:35',
          scheduledLastEndTime: '2023-02-12 12:35:35',
        },
        {
          groupType: 'group',
          id: '',
          fakeId: '7020654903928295428',
          parentId: '7020654903928295424',
          sort: 1,
          children: [
            {
              groupType: 'card',
              nodeStatus: 1,
              nodeType: 1,
              id: '',
              fakeId: '7020654903928295427',
              parentId: '7020654903928295428',
              sort: 1,
              name: '管路布局结果',
              dutyUser: { id: '', name: '', techGroup: '' },
              approveUser: { id: '', name: '', techGroup: '' },
              estimatedDuration: { days: 6, hours: 0 },

              scheduledStartTime: '2023-02-03 12:35:35',
              scheduledEndTime: '2023-02-09 12:35:35',
              scheduledLastStartTime: '2023-02-03 12:35:35',
              scheduledLastEndTime: '2023-02-09 12:35:35',
              children: [],
            },
          ],
          estimatedDuration: { days: 6, hours: 0 },

          scheduledStartTime: '2023-02-03 12:35:35',
          scheduledEndTime: '2023-02-09 12:35:35',
          scheduledLastStartTime: '2023-02-03 12:35:35',
          scheduledLastEndTime: '2023-02-09 12:35:35',
        },
      ],
    },
    {
      groupType: 'card',
      nodeStatus: 1,
      nodeType: 2,
      id: '',
      fakeId: '7020655265510854656',
      parentId: '',
      sort: 1,
      name: '构建及总装设置工艺审查',
      dutyUser: { id: '', name: '', techGroup: '' },
      approveUser: { id: '', name: '', techGroup: '' },
      estimatedDuration: { days: 1, hours: 0 },

      scheduledStartTime: '2023-02-12 12:35:35',
      scheduledEndTime: '2023-02-13 12:35:35',
      scheduledLastStartTime: '2023-02-12 12:35:35',
      scheduledLastEndTime: '2023-02-13 12:35:35',
      children: [],
    },
    {
      groupType: 'branch',
      id: '',
      fakeId: '7020655385673469952',
      parentId: '',
      sort: 1,
      estimatedDuration: { days: 3, hours: 0 },

      scheduledStartTime: '2023-02-13 12:35:35',
      scheduledEndTime: '2023-02-16 12:35:35',
      scheduledLastStartTime: '2023-02-13 12:35:35',
      scheduledLastEndTime: '2023-02-16 12:35:35',
      children: [
        {
          groupType: 'group',
          id: '',
          fakeId: '7020655385673469954',
          parentId: '7020655385673469952',
          sort: 1,
          children: [
            {
              groupType: 'card',
              nodeStatus: 1,
              nodeType: 1,
              id: '',
              fakeId: '7020655385673469953',
              parentId: '7020655385673469954',
              sort: 1,
              name: '卫星对分离机构技术要求',
              dutyUser: { id: '', name: '', techGroup: '' },
              approveUser: { id: '', name: '', techGroup: '' },
              estimatedDuration: { days: 3, hours: 0 },

              scheduledStartTime: '2023-02-13 12:35:35',
              scheduledEndTime: '2023-02-16 12:35:35',
              scheduledLastStartTime: '2023-02-13 12:35:35',
              scheduledLastEndTime: '2023-02-16 12:35:35',
              children: [],
            },
          ],
          estimatedDuration: { days: 3, hours: 0 },

          scheduledStartTime: '2023-02-13 12:35:35',
          scheduledEndTime: '2023-02-16 12:35:35',
          scheduledLastStartTime: '2023-02-13 12:35:35',
          scheduledLastEndTime: '2023-02-16 12:35:35',
        },
        {
          groupType: 'group',
          id: '',
          fakeId: '7020655385673469956',
          parentId: '7020655385673469952',
          sort: 1,
          children: [
            {
              groupType: 'card',
              nodeStatus: 1,
              nodeType: 1,
              id: '',
              fakeId: '7020655385673469955',
              parentId: '7020655385673469956',
              sort: 1,
              name: '卫星对运载技术要求',
              dutyUser: { id: '', name: '', techGroup: '' },
              approveUser: { id: '', name: '', techGroup: '' },
              estimatedDuration: { days: 2, hours: 0 },

              scheduledStartTime: '2023-02-13 12:35:35',
              scheduledEndTime: '2023-02-15 12:35:35',
              scheduledLastStartTime: '2023-02-13 12:35:35',
              scheduledLastEndTime: '2023-02-15 12:35:35',
              children: [],
            },
          ],
          estimatedDuration: { days: 2, hours: 0 },

          scheduledStartTime: '2023-02-13 12:35:35',
          scheduledEndTime: '2023-02-15 12:35:35',
          scheduledLastStartTime: '2023-02-13 12:35:35',
          scheduledLastEndTime: '2023-02-15 12:35:35',
        },
        {
          groupType: 'group',
          id: '',
          fakeId: '7020655390274621441',
          parentId: '7020655385673469952',
          sort: 1,
          children: [
            {
              groupType: 'card',
              nodeStatus: 1,
              nodeType: 1,
              id: '',
              fakeId: '7020655390274621440',
              parentId: '7020655390274621441',
              sort: 1,
              name: '初步力学分析建模',
              dutyUser: { id: '', name: '', techGroup: '' },
              approveUser: { id: '', name: '', techGroup: '' },
              estimatedDuration: { days: 1, hours: 0 },

              scheduledStartTime: '2023-02-13 12:35:35',
              scheduledEndTime: '2023-02-14 12:35:35',
              scheduledLastStartTime: '2023-02-13 12:35:35',
              scheduledLastEndTime: '2023-02-14 12:35:35',
              children: [],
            },
          ],
          estimatedDuration: { days: 1, hours: 0 },

          scheduledStartTime: '2023-02-13 12:35:35',
          scheduledEndTime: '2023-02-14 12:35:35',
          scheduledLastStartTime: '2023-02-13 12:35:35',
          scheduledLastEndTime: '2023-02-14 12:35:35',
        },
      ],
    },
    {
      groupType: 'card',
      nodeStatus: 1,
      nodeType: 1,
      id: '',
      fakeId: '7020655623029133312',
      parentId: '',
      sort: 1,
      name: '构建设计三维建模',
      dutyUser: { id: '', name: '', techGroup: '' },
      approveUser: { id: '', name: '', techGroup: '' },
      estimatedDuration: { days: 2, hours: 0 },

      scheduledStartTime: '2023-02-16 12:35:35',
      scheduledEndTime: '2023-02-18 12:35:35',
      scheduledLastStartTime: '2023-02-16 12:35:35',
      scheduledLastEndTime: '2023-02-18 12:35:35',
      children: [],
    },
    {
      groupType: 'branch',
      id: '',
      fakeId: '7020655711147266048',
      parentId: '',
      sort: 1,
      estimatedDuration: { days: 12, hours: 0 },

      scheduledStartTime: '2023-02-18 12:35:35',
      scheduledEndTime: '2023-03-02 12:35:35',
      scheduledLastStartTime: '2023-02-18 12:35:35',
      scheduledLastEndTime: '2023-03-02 12:35:35',
      children: [
        {
          groupType: 'group',
          id: '',
          fakeId: '7020655711147266050',
          parentId: '7020655711147266048',
          sort: 1,
          children: [
            {
              groupType: 'card',
              nodeStatus: 1,
              nodeType: 1,
              id: '',
              fakeId: '7020655711147266049',
              parentId: '7020655711147266050',
              sort: 1,
              name: '部分设备对总装技术要求or装配技术要求',
              dutyUser: { id: '', name: '', techGroup: '' },
              approveUser: { id: '', name: '', techGroup: '' },
              estimatedDuration: { days: 2, hours: 0 },

              scheduledStartTime: '2023-02-18 12:35:35',
              scheduledEndTime: '2023-02-20 12:35:35',
              scheduledLastStartTime: '2023-02-18 12:35:35',
              scheduledLastEndTime: '2023-02-20 12:35:35',
              children: [],
            },
          ],
          estimatedDuration: { days: 2, hours: 0 },

          scheduledStartTime: '2023-02-18 12:35:35',
          scheduledEndTime: '2023-02-20 12:35:35',
          scheduledLastStartTime: '2023-02-18 12:35:35',
          scheduledLastEndTime: '2023-02-20 12:35:35',
        },
        {
          groupType: 'group',
          id: '',
          fakeId: '7020655711147266052',
          parentId: '7020655711147266048',
          sort: 1,
          children: [
            {
              groupType: 'card',
              nodeStatus: 1,
              nodeType: 1,
              id: '',
              fakeId: '7020655711147266051',
              parentId: '7020655711147266052',
              sort: 1,
              name: '载荷电缆连接关系',
              dutyUser: { id: '', name: '', techGroup: '' },
              approveUser: { id: '', name: '', techGroup: '' },
              estimatedDuration: { days: 3, hours: 0 },

              scheduledStartTime: '2023-02-18 12:35:35',
              scheduledEndTime: '2023-02-21 12:35:35',
              scheduledLastStartTime: '2023-02-18 12:35:35',
              scheduledLastEndTime: '2023-02-21 12:35:35',
              children: [],
            },
          ],
          estimatedDuration: { days: 3, hours: 0 },

          scheduledStartTime: '2023-02-18 12:35:35',
          scheduledEndTime: '2023-02-21 12:35:35',
          scheduledLastStartTime: '2023-02-18 12:35:35',
          scheduledLastEndTime: '2023-02-21 12:35:35',
        },
        {
          groupType: 'group',
          id: '',
          fakeId: '7020655716251734017',
          parentId: '7020655711147266048',
          sort: 1,
          children: [
            {
              groupType: 'card',
              nodeStatus: 1,
              nodeType: 1,
              id: '',
              fakeId: '7020655716251734016',
              parentId: '7020655716251734017',
              sort: 1,
              name: '高频电缆连接关系',
              dutyUser: { id: '', name: '', techGroup: '' },
              approveUser: { id: '', name: '', techGroup: '' },
              estimatedDuration: { days: 0, hours: 4 },

              scheduledStartTime: '2023-02-18 12:35:35',
              scheduledEndTime: '2023-02-18 16:35:35',
              scheduledLastStartTime: '2023-02-18 12:35:35',
              scheduledLastEndTime: '2023-02-18 16:35:35',
              children: [],
            },
          ],
          estimatedDuration: { days: 0, hours: 4 },

          scheduledStartTime: '2023-02-18 12:35:35',
          scheduledEndTime: '2023-02-18 16:35:35',
          scheduledLastStartTime: '2023-02-18 12:35:35',
          scheduledLastEndTime: '2023-02-18 16:35:35',
        },
        {
          groupType: 'group',
          id: '',
          fakeId: '7020655718390829057',
          parentId: '7020655711147266048',
          sort: 1,
          children: [
            {
              groupType: 'card',
              nodeStatus: 1,
              nodeType: 1,
              id: '',
              fakeId: '7020655718390829056',
              parentId: '7020655718390829057',
              sort: 1,
              name: '低频电缆网接点表',
              dutyUser: { id: '', name: '', techGroup: '' },
              approveUser: { id: '', name: '', techGroup: '' },
              estimatedDuration: { days: 4, hours: 0 },

              scheduledStartTime: '2023-02-18 12:35:35',
              scheduledEndTime: '2023-02-22 12:35:35',
              scheduledLastStartTime: '2023-02-18 12:35:35',
              scheduledLastEndTime: '2023-02-22 12:35:35',
              children: [],
            },
          ],
          estimatedDuration: { days: 4, hours: 0 },

          scheduledStartTime: '2023-02-18 12:35:35',
          scheduledEndTime: '2023-02-22 12:35:35',
          scheduledLastStartTime: '2023-02-18 12:35:35',
          scheduledLastEndTime: '2023-02-22 12:35:35',
        },
        {
          groupType: 'group',
          id: '',
          fakeId: '7020655720815136768',
          parentId: '7020655711147266048',
          sort: 1,
          children: [
            {
              groupType: 'card',
              nodeStatus: 1,
              nodeType: 1,
              id: '',
              fakeId: '7020655720810942464',
              parentId: '7020655720815136768',
              sort: 1,
              name: '低频电缆点连接器',
              dutyUser: { id: '', name: '', techGroup: '' },
              approveUser: { id: '', name: '', techGroup: '' },
              estimatedDuration: { days: 10, hours: 0 },

              scheduledStartTime: '2023-02-18 12:35:35',
              scheduledEndTime: '2023-02-28 12:35:35',
              scheduledLastStartTime: '2023-02-18 12:35:35',
              scheduledLastEndTime: '2023-02-28 12:35:35',
              children: [],
            },
          ],
          estimatedDuration: { days: 10, hours: 0 },

          scheduledStartTime: '2023-02-18 12:35:35',
          scheduledEndTime: '2023-02-28 12:35:35',
          scheduledLastStartTime: '2023-02-18 12:35:35',
          scheduledLastEndTime: '2023-02-28 12:35:35',
        },
        {
          groupType: 'group',
          id: '',
          fakeId: '7020655749227352065',
          parentId: '7020655711147266048',
          sort: 1,
          children: [
            {
              groupType: 'card',
              nodeStatus: 1,
              nodeType: 1,
              id: '',
              fakeId: '7020655749227352064',
              parentId: '7020655749227352065',
              sort: 1,
              name: '卫星热控对总装技术要求',
              dutyUser: { id: '', name: '', techGroup: '' },
              approveUser: { id: '', name: '', techGroup: '' },
              estimatedDuration: { days: 12, hours: 0 },

              scheduledStartTime: '2023-02-18 12:35:35',
              scheduledEndTime: '2023-03-02 12:35:35',
              scheduledLastStartTime: '2023-02-18 12:35:35',
              scheduledLastEndTime: '2023-03-02 12:35:35',
              children: [],
            },
          ],
          estimatedDuration: { days: 12, hours: 0 },

          scheduledStartTime: '2023-02-18 12:35:35',
          scheduledEndTime: '2023-03-02 12:35:35',
          scheduledLastStartTime: '2023-02-18 12:35:35',
          scheduledLastEndTime: '2023-03-02 12:35:35',
        },
      ],
    },
    {
      groupType: 'card',
      nodeStatus: 1,
      nodeType: 1,
      id: '',
      fakeId: '7020656376397434880',
      parentId: '',
      sort: 1,
      name: '总装设计三维建模',
      dutyUser: { id: '', name: '', techGroup: '' },
      approveUser: { id: '', name: '', techGroup: '' },
      estimatedDuration: { days: 3, hours: 0 },

      scheduledStartTime: '2023-03-02 12:35:35',
      scheduledEndTime: '2023-03-05 12:35:35',
      scheduledLastStartTime: '2023-03-02 12:35:35',
      scheduledLastEndTime: '2023-03-05 12:35:35',
      children: [],
    },
    {
      groupType: 'branch',
      id: '',
      fakeId: '7020656434647928832',
      parentId: '',
      sort: 1,
      estimatedDuration: { days: 3, hours: 0 },

      scheduledStartTime: '2023-03-05 12:35:35',
      scheduledEndTime: '2023-03-08 12:35:35',
      scheduledLastStartTime: '2023-03-05 12:35:35',
      scheduledLastEndTime: '2023-03-08 12:35:35',
      children: [
        {
          groupType: 'group',
          id: '',
          fakeId: '7020656434647928834',
          parentId: '7020656434647928832',
          sort: 1,
          children: [
            {
              groupType: 'card',
              nodeStatus: 1,
              nodeType: 1,
              id: '',
              fakeId: '7020656434647928833',
              parentId: '7020656434647928834',
              sort: 1,
              name: '工装设计',
              dutyUser: { id: '', name: '', techGroup: '' },
              approveUser: { id: '', name: '', techGroup: '' },
              estimatedDuration: { days: 2, hours: 0 },

              scheduledStartTime: '2023-03-05 12:35:35',
              scheduledEndTime: '2023-03-07 12:35:35',
              scheduledLastStartTime: '2023-03-05 12:35:35',
              scheduledLastEndTime: '2023-03-07 12:35:35',
              children: [],
            },
          ],
          estimatedDuration: { days: 2, hours: 0 },

          scheduledStartTime: '2023-03-05 12:35:35',
          scheduledEndTime: '2023-03-07 12:35:35',
          scheduledLastStartTime: '2023-03-05 12:35:35',
          scheduledLastEndTime: '2023-03-07 12:35:35',
        },
        {
          groupType: 'group',
          id: '',
          fakeId: '7020656434647928836',
          parentId: '7020656434647928832',
          sort: 1,
          children: [
            {
              groupType: 'card',
              nodeStatus: 1,
              nodeType: 1,
              id: '',
              fakeId: '7020656434647928835',
              parentId: '7020656434647928836',
              sort: 1,
              name: '卫星高频电缆分支长度',
              dutyUser: { id: '', name: '', techGroup: '' },
              approveUser: { id: '', name: '', techGroup: '' },
              estimatedDuration: { days: 1, hours: 0 },

              scheduledStartTime: '2023-03-05 12:35:35',
              scheduledEndTime: '2023-03-06 12:35:35',
              scheduledLastStartTime: '2023-03-05 12:35:35',
              scheduledLastEndTime: '2023-03-06 12:35:35',
              children: [],
            },
            {
              groupType: 'card',
              nodeStatus: 1,
              nodeType: 1,
              id: '',
              fakeId: '7020656743612944384',
              parentId: '7020656434647928836',
              sort: 1,
              name: '高频、射频电缆制作',
              dutyUser: { id: '', name: '', techGroup: '' },
              approveUser: { id: '', name: '', techGroup: '' },
              estimatedDuration: { days: 2, hours: 0 },

              scheduledStartTime: '2023-03-06 12:35:35',
              scheduledEndTime: '2023-03-08 12:35:35',
              scheduledLastStartTime: '2023-03-06 12:35:35',
              scheduledLastEndTime: '2023-03-08 12:35:35',
              children: [],
            },
          ],
          estimatedDuration: { days: 3, hours: 0 },

          scheduledStartTime: '2023-03-05 12:35:35',
          scheduledEndTime: '2023-03-08 12:35:35',
          scheduledLastStartTime: '2023-03-05 12:35:35',
          scheduledLastEndTime: '2023-03-08 12:35:35',
        },
        {
          groupType: 'group',
          id: '',
          fakeId: '7020656445788000257',
          parentId: '7020656434647928832',
          sort: 1,
          children: [
            {
              groupType: 'card',
              nodeStatus: 1,
              nodeType: 1,
              id: '',
              fakeId: '7020656445788000256',
              parentId: '7020656445788000257',
              sort: 1,
              name: '卫星低频电缆分支长度',
              dutyUser: { id: '', name: '', techGroup: '' },
              approveUser: { id: '', name: '', techGroup: '' },
              estimatedDuration: { days: 1, hours: 0 },

              scheduledStartTime: '2023-03-05 12:35:35',
              scheduledEndTime: '2023-03-06 12:35:35',
              scheduledLastStartTime: '2023-03-05 12:35:35',
              scheduledLastEndTime: '2023-03-06 12:35:35',
              children: [],
            },
            {
              groupType: 'card',
              nodeStatus: 1,
              nodeType: 1,
              id: '',
              fakeId: '7020656853608566784',
              parentId: '7020656445788000257',
              sort: 1,
              name: '低频电缆制作',
              dutyUser: { id: '', name: '', techGroup: '' },
              approveUser: { id: '', name: '', techGroup: '' },
              estimatedDuration: { days: 2, hours: 0 },

              scheduledStartTime: '2023-03-06 12:35:35',
              scheduledEndTime: '2023-03-08 12:35:35',
              scheduledLastStartTime: '2023-03-06 12:35:35',
              scheduledLastEndTime: '2023-03-08 12:35:35',
              children: [],
            },
          ],
          estimatedDuration: { days: 3, hours: 0 },

          scheduledStartTime: '2023-03-05 12:35:35',
          scheduledEndTime: '2023-03-08 12:35:35',
          scheduledLastStartTime: '2023-03-05 12:35:35',
          scheduledLastEndTime: '2023-03-08 12:35:35',
        },
        {
          groupType: 'group',
          id: '',
          fakeId: '7020656447805460481',
          parentId: '7020656434647928832',
          sort: 1,
          children: [
            {
              groupType: 'card',
              nodeStatus: 1,
              nodeType: 1,
              id: '',
              fakeId: '7020656447805460480',
              parentId: '7020656447805460481',
              sort: 1,
              name: '卫星构建布局报告',
              dutyUser: { id: '', name: '', techGroup: '' },
              approveUser: { id: '', name: '', techGroup: '' },
              estimatedDuration: { days: 1, hours: 0 },

              scheduledStartTime: '2023-03-05 12:35:35',
              scheduledEndTime: '2023-03-06 12:35:35',
              scheduledLastStartTime: '2023-03-05 12:35:35',
              scheduledLastEndTime: '2023-03-06 12:35:35',
              children: [],
            },
            {
              groupType: 'card',
              nodeStatus: 1,
              nodeType: 2,
              id: '',
              fakeId: '7020656949603602432',
              parentId: '7020656447805460481',
              sort: 1,
              name: '卫星构建布局',
              dutyUser: { id: '', name: '', techGroup: '' },
              approveUser: { id: '', name: '', techGroup: '' },
              estimatedDuration: { days: 1, hours: 0 },

              scheduledStartTime: '2023-03-06 12:35:35',
              scheduledEndTime: '2023-03-07 12:35:35',
              scheduledLastStartTime: '2023-03-06 12:35:35',
              scheduledLastEndTime: '2023-03-07 12:35:35',
              children: [],
            },
          ],
          estimatedDuration: { days: 2, hours: 0 },

          scheduledStartTime: '2023-03-05 12:35:35',
          scheduledEndTime: '2023-03-07 12:35:35',
          scheduledLastStartTime: '2023-03-05 12:35:35',
          scheduledLastEndTime: '2023-03-07 12:35:35',
        },
      ],
    },
    {
      groupType: 'card',
      nodeStatus: 1,
      nodeType: 1,
      id: '',
      fakeId: '7020657069296455680',
      parentId: '',
      sort: 1,
      name: '卫星热控对结构技术要求',
      dutyUser: { id: '', name: '', techGroup: '' },
      approveUser: { id: '', name: '', techGroup: '' },
      estimatedDuration: { days: 3, hours: 0 },

      scheduledStartTime: '2023-03-08 12:35:35',
      scheduledEndTime: '2023-03-11 12:35:35',
      scheduledLastStartTime: '2023-03-08 12:35:35',
      scheduledLastEndTime: '2023-03-11 12:35:35',
      children: [],
    },
    {
      groupType: 'card',
      nodeStatus: 1,
      nodeType: 1,
      id: '',
      fakeId: '7020657136203993088',
      parentId: '',
      sort: 1,
      name: '结构设计详细建模',
      dutyUser: { id: '', name: '', techGroup: '' },
      approveUser: { id: '', name: '', techGroup: '' },
      estimatedDuration: { days: 4, hours: 0 },

      scheduledStartTime: '2023-03-11 12:35:35',
      scheduledEndTime: '2023-03-15 12:35:35',
      scheduledLastStartTime: '2023-03-11 12:35:35',
      scheduledLastEndTime: '2023-03-15 12:35:35',
      children: [],
    },
    {
      groupType: 'card',
      nodeStatus: 1,
      nodeType: 1,
      id: '',
      fakeId: '7020657194957803520',
      parentId: '',
      sort: 1,
      name: '力学分析详细建模',
      dutyUser: { id: '', name: '', techGroup: '' },
      approveUser: { id: '', name: '', techGroup: '' },
      estimatedDuration: { days: 4, hours: 0 },

      scheduledStartTime: '2023-03-15 12:35:35',
      scheduledEndTime: '2023-03-19 12:35:35',
      scheduledLastStartTime: '2023-03-15 12:35:35',
      scheduledLastEndTime: '2023-03-19 12:35:35',
      children: [],
    },
    {
      groupType: 'card',
      nodeStatus: 1,
      nodeType: 1,
      id: '',
      fakeId: '7020657254886019072',
      parentId: '',
      sort: 1,
      name: '结构设计详细建模',
      dutyUser: { id: '', name: '', techGroup: '' },
      approveUser: { id: '', name: '', techGroup: '' },
      estimatedDuration: { days: 2, hours: 0 },

      scheduledStartTime: '2023-03-19 12:35:35',
      scheduledEndTime: '2023-03-21 12:35:35',
      scheduledLastStartTime: '2023-03-19 12:35:35',
      scheduledLastEndTime: '2023-03-21 12:35:35',
      children: [],
    },
    {
      groupType: 'card',
      nodeStatus: 1,
      nodeType: 2,
      id: '',
      fakeId: '7020657307969130496',
      parentId: '',
      sort: 1,
      name: '产品生产基线建立',
      dutyUser: { id: '', name: '', techGroup: '' },
      approveUser: { id: '', name: '', techGroup: '' },
      estimatedDuration: { days: 0, hours: 0 },

      scheduledStartTime: '2023-03-21 12:35:35',
      scheduledEndTime: '2023-03-21 12:35:35',
      scheduledLastStartTime: '2023-03-21 12:35:35',
      scheduledLastEndTime: '2023-03-21 12:35:35',
      children: [],
    },
    {
      groupType: 'card',
      nodeStatus: 1,
      nodeType: 1,
      id: '',
      fakeId: '7020657382157979648',
      parentId: '',
      sort: 1,
      name: '结构投产',
      dutyUser: { id: '', name: '', techGroup: '' },
      approveUser: { id: '', name: '', techGroup: '' },
      estimatedDuration: { days: 3, hours: 0 },

      scheduledStartTime: '2023-03-21 12:35:35',
      scheduledEndTime: '2023-03-24 12:35:35',
      scheduledLastStartTime: '2023-03-21 12:35:35',
      scheduledLastEndTime: '2023-03-24 12:35:35',
      children: [],
    },
    {
      groupType: 'card',
      nodeStatus: 1,
      nodeType: 1,
      id: '',
      fakeId: '7020657420208705536',
      parentId: '',
      sort: 1,
      name: '设备验收测试',
      dutyUser: { id: '', name: '', techGroup: '' },
      approveUser: { id: '', name: '', techGroup: '' },
      estimatedDuration: { days: 7, hours: 0 },

      scheduledStartTime: '2023-03-24 12:35:35',
      scheduledEndTime: '2023-03-31 12:35:35',
      scheduledLastStartTime: '2023-03-24 12:35:35',
      scheduledLastEndTime: '2023-03-31 12:35:35',
      children: [],
    },
    {
      groupType: 'card',
      nodeStatus: 1,
      nodeType: 1,
      id: '',
      fakeId: '7020657471618289664',
      parentId: '',
      sort: 1,
      name: '设备研制与质量总结',
      dutyUser: { id: '', name: '', techGroup: '' },
      approveUser: { id: '', name: '', techGroup: '' },
      estimatedDuration: { days: 8, hours: 0 },

      scheduledStartTime: '2023-03-31 12:35:35',
      scheduledEndTime: '2023-04-08 12:35:35',
      scheduledLastStartTime: '2023-03-31 12:35:35',
      scheduledLastEndTime: '2023-04-08 12:35:35',
      children: [],
    },
    {
      groupType: 'card',
      nodeStatus: 1,
      nodeType: 2,
      id: '',
      fakeId: '7020657598751838208',
      parentId: '',
      sort: 1,
      name: '正样产品验收交付',
      dutyUser: { id: '', name: '', techGroup: '' },
      approveUser: { id: '', name: '', techGroup: '' },
      estimatedDuration: { days: 0, hours: 0 },

      scheduledStartTime: '2023-04-08 12:35:35',
      scheduledEndTime: '2023-04-08 12:35:35',
      scheduledLastStartTime: '2023-04-08 12:35:35',
      scheduledLastEndTime: '2023-04-08 12:35:35',
      children: [],
    },
    {
      groupType: 'card',
      nodeStatus: 1,
      nodeType: 1,
      id: '',
      fakeId: '7020657699528380416',
      parentId: '',
      sort: 1,
      name: '参加整星总装、质测、精测、力学试验',
      dutyUser: { id: '', name: '', techGroup: '' },
      approveUser: { id: '', name: '', techGroup: '' },
      estimatedDuration: { days: 2, hours: 0 },

      scheduledStartTime: '2023-04-08 12:35:35',
      scheduledEndTime: '2023-04-10 12:35:35',
      scheduledLastStartTime: '2023-04-08 12:35:35',
      scheduledLastEndTime: '2023-04-10 12:35:35',
      children: [],
    },
    {
      groupType: 'card',
      nodeStatus: 1,
      nodeType: 1,
      id: '',
      fakeId: '7020657844269617152',
      parentId: '',
      sort: 1,
      name: '发射场工作',
      dutyUser: { id: '', name: '', techGroup: '' },
      approveUser: { id: '', name: '', techGroup: '' },
      estimatedDuration: { days: 3, hours: 0 },

      scheduledStartTime: '2023-04-10 12:35:35',
      scheduledEndTime: '2023-04-13 12:35:35',
      scheduledLastStartTime: '2023-04-10 12:35:35',
      scheduledLastEndTime: '2023-04-13 12:35:35',
      children: [],
    },
  ]
}
