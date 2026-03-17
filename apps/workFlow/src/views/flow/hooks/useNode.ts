import {
  getNodeUpdateTime,
  operationApi,
  removeNodeApi,
  saveNodeApi,
  saveOrUpdateApi,
} from '@/api/node'

import { Branch, Card, Group } from '.'
import { GroupTypeEnum } from '../types'

export function useNode() {
  async function saveOrUpdateNode(params: any) {
    const { status } = await saveOrUpdateApi(params)
    return status
  }

  // 添加流程节点
  async function saveNode(params: any) {
    const { status, info } = await saveNodeApi(params)
    return { status, info }
  }

  // 删除流程节点
  async function removeNodeById(id: string) {
    const { status, info } = await removeNodeApi(id)
    return { status, info }
  }

  // 流程操作
  async function operation(node: any, description?: string) {
    const { status, info } = await operationApi({
      description,
      nodeId: node.id,
      nodeStatus: node.nodeStatus,
    })
    return { status, info }
  }

  // 判断节点是否是最新的
  async function isNodeLatest(
    node: Card
  ): Promise<{ isLatest: boolean; updateTime: string } | undefined> {
    try {
      const { id, updateTime: oldTime } = node
      const { status, info } = await getNodeUpdateTime(id!)
      if (status) {
        const isLatest = info && info === oldTime
        return { isLatest, updateTime: info }
      }
    } catch (error) {
      console.log(error)
    }
  }

  return {
    saveOrUpdateNode,
    saveNode,
    removeNodeById,
    operation,
    isNodeLatest,
  }
}

export function useNodeUtil() {
  /**
   * 根据card的id寻找flow中card和branch
   */
  function getCardAndBranchByCardId(
    tree: any[],
    cardId: string | null
  ): {
    card: Card | null
    branch: Branch | null
    group: Group | null
  } {
    let card = null
    let branch = null
    let group = null
    for (let i = 0; i < tree.length; i++) {
      if (!cardId) break
      let nodeFlag = false
      const node = tree[i]
      if (node.id === cardId) {
        card = node
        break
      } else if (node.children.length) {
        for (let j = 0; j < node.children.length; j++) {
          let branchFlag
          const tempGroup = node.children[j]
          for (let k = 0; k < tempGroup.children.length; k++) {
            if (tempGroup.children[k].id === cardId) {
              card = tempGroup.children[k]
              branch = node
              group = tempGroup
              branchFlag = true
              break
            }
          }
          if (branchFlag) {
            nodeFlag = true
            break
          }
        }
      }
      if (nodeFlag) {
        break
      }
    }
    return { branch, card, group }
  }

  /**
   * 根据card的parentId找branch
   */
  function getBranchByCardParentId(tree: any[], cardParentId: string) {
    return tree.find((node) => {
      if (node.groupType === GroupTypeEnum.BRANCH) {
        let flag = false
        node.children.find((group: any) => {
          if (group.id === cardParentId) {
            flag = true
          }
        })
        return flag
      }
    })
  }

  /**
   * 根据branch的Id找branch
   */
  function getBranchByBranchId(tree: any[], branchId: string) {
    const branch = tree.find((node) => {
      return node.id === branchId
    })
    if (branch && branch.groupType === 'branch') {
      return branch
    }
  }

  return {
    getBranchByCardParentId,
    getBranchByBranchId,
    getCardAndBranchByCardId,
  }
}
