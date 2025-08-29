import { useWorkFlowStore } from '@/store'
import { AccessStatusEnum, NodeTypeEnum } from '@/views/flow/types'

import { Branch, Card } from '.'
import { useNodeUtil } from './useNode'

const workFlowStore = useWorkFlowStore()

export function useProcess() {
  return {
    computedAccessTime,
  }
}

/**
 * 分支内部添加节点时，获取新节点的开始时间和结束时间
 */
function computedBranchInnerNodeTime(branch: Branch, card: Card) {
  const findGroup = branch!.children.find(
    (group) => group.id === card?.parentId
  )
  const findCardIndex = findGroup!.children.findIndex((e) => e.id === card.id)
  let startTime = ''
  let endTime = ''
  const preAccessNode = findGroup!.children
    .slice(0, findCardIndex + 1)
    .findLast((e) => {
      return (
        e.accessStatus === AccessStatusEnum.ACCESS &&
        e.nodeType !== NodeTypeEnum.MILEPOST
      )
    })
  if (preAccessNode) {
    startTime = preAccessNode.scheduledEndTime
  } else {
    startTime = branch.scheduledStartTime
  }
  const postAccessNode = findGroup!.children
    .slice(findCardIndex + 1)
    .find((e) => {
      return (
        e.accessStatus === AccessStatusEnum.ACCESS &&
        e.nodeType !== NodeTypeEnum.MILEPOST
      )
    })

  if (postAccessNode) {
    endTime = postAccessNode.scheduledLastStartTime
  } else {
    endTime = branch.scheduledLastEndTime
  }
  return {
    startTime,
    endTime,
  }
}

/**
 * 传入流程和节点targetId（targetId为null时为根节点），返回startTime和endTime
 * startTime是从流程的startTime往后推的
 * endTime是从流程的endTime往前推的
 */
function computedAccessTime(flow: any, targetId: string | null) {
  let startTime = ''
  let endTime = ''
  if (!targetId) {
    // 根节点添加时,(这里的根节点指的是开始下面的第一个添加按钮)
    startTime = workFlowStore.getConfig!.startTime!
    // 结束时间应该为后一个节点的预计最晚开始时间，如果找不到，就找流程的结束时间
    // endTime = startTime
    const findFirstAccessNode = flow?.find(
      (node: Card | Branch) => node.accessStatus === AccessStatusEnum.ACCESS
    )
    if (findFirstAccessNode) {
      endTime = (findFirstAccessNode as Card | Branch).scheduledLastStartTime
    } else {
      endTime = workFlowStore.getProcessInfo!.processEndTime!
    }
  } else {
    // 非根节点添加时
    const { getCardAndBranchByCardId } = useNodeUtil()
    const { branch, card } = getCardAndBranchByCardId(flow, targetId)
    if (branch) {
      //如果是分支内部添加
      if (branch.accessStatus === AccessStatusEnum.ACCESS) {
        // 分支是接入状态时
        const times = computedBranchInnerNodeTime(branch!, card!)
        startTime = times.startTime
        endTime = times.endTime
      } else {
        // 分支是未接入状态时，相当于求上一个节点的startTime和endTime
        const findIndex = flow.findIndex((e: any) => e.id === branch.id)
        const preTargetId = findIndex > 0 ? flow[findIndex - 1].id : null
        const times = computedAccessTime(flow, preTargetId)
        startTime = times.startTime
        endTime = times.endTime
      }
    } else {
      // 分支外部
      const findIndex = flow.findIndex((e: any) => e.id === targetId)
      const findPreFirstAccessNode = flow
        .slice(0, findIndex + 1)
        .findLast((e: any) => {
          return (
            e.accessStatus === AccessStatusEnum.ACCESS &&
            e.nodeType !== NodeTypeEnum.MILEPOST
          )
        })
      if (findPreFirstAccessNode) {
        startTime = (findPreFirstAccessNode as Card | Branch).scheduledEndTime
      } else {
        // 没有找到说明前边节点都是未接入，使用流程开始时间
        startTime = workFlowStore.getConfig?.startTime
      }
      // endTime = startTime
      const findPostFirstAccessNode = flow
        .slice(findIndex + 1)
        .find((e: any) => {
          return e.accessStatus === AccessStatusEnum.ACCESS
        })
      if (findPostFirstAccessNode) {
        endTime = (findPostFirstAccessNode as Card | Branch)
          .scheduledLastStartTime
      } else {
        // 没有找到说明后边没有节点或全部是未接入节点，结束时间跟流程的结束时间一样
        endTime = workFlowStore.getProcessInfo!.processEndTime!
      }
    }
  }

  if (!endTime) {
    endTime = startTime
  }
  return {
    startTime,
    endTime,
  }
}
