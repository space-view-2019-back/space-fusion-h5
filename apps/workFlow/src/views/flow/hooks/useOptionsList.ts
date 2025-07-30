import { recursiveTree } from '@monorepo/utils'

import { getUserCascaderListApi } from '@/api/auth'
import { UserCascaderList } from '@/api/auth/types'
import { getSelectListApi } from '@/api/basic'
import { typeEnum } from '@/api/basic/types'
import { useWorkFlowStore } from '@/store'
import { useUserStore } from '@/store/modules/user'

const workFlowStore = useWorkFlowStore()
const userStore = useUserStore()
// 获取可选列表
export function useOptions() {
  async function getOptions(type: typeEnum) {
    const { success, info } = await getSelectListApi(type)
    if (success) {
      switch (type) {
        case 'USER_GROUP_LIST':
          workFlowStore.setUserGroupList(info)
          break
        case 'POSITION_LIST':
          workFlowStore.setPositionList(info)
          break
        case 'ROLE_LIST':
          workFlowStore.setRoleList(info)
          break
        case 'SYSTEM_LIST':
          workFlowStore.setSystemGroupList(info)
          break
        case 'NODE_DELAY_LIST':
          workFlowStore.setNodeDelayList(info)
          break
        default:
          break
      }
    }
  }
  /**
   * 遍历tree, 增加disabled
   */
  function traverseTree(tree: UserCascaderList[]) {
    for (let i = 0; i < tree.length; i++) {
      const node = tree[i]
      if (node?.children?.length > 0) {
        traverseTree(node.children)
      } else if (!node.techGroup) {
        node.disabled = true
      }
    }
  }

  type UserMap = Record<
    string,
    {
      label: string
      value: string
      techGroup: string
      ids: string[]
    }
  >

  function traverseAndStoreUsersFromArray(departmentArray: UserCascaderList[]) {
    const result: UserMap = {} // 存储最终结果的对象

    function traverse(data: UserCascaderList, parentIds: string[] = []) {
      // 判断当前节点是否为用户节点（叶子节点）
      if (!data.children || data.children.length === 0) {
        // 存储用户信息及其ID路径
        result[data.value!] = {
          label: data.label,
          value: data.value,
          techGroup: data.techGroup!,
          ids: [...parentIds, data.value],
        }
      } else {
        // 遍历部门节点的子节点
        data.children.forEach((child: UserCascaderList) => {
          traverse(child, [...parentIds, data.value as string])
        })
      }
    }

    // 遍历顶级节点数组
    departmentArray.forEach((topNode) => {
      traverse(topNode)
    })

    return result
  }

  // 获取所有用户
  async function getAllUser() {
    // 责任人列表
    const { success, info } = await getUserCascaderListApi()
    if (success) {
      traverseTree(info)
      const userIdInfoMaps = traverseAndStoreUsersFromArray(info)
      workFlowStore.setUserIdInfoMaps(Object.freeze(userIdInfoMaps))
      workFlowStore.setUserList(info)
      return info || []
    }
  }
  return { getOptions, getAllUser }
}
