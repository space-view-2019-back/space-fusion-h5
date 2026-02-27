import * as DD from 'dingtalk-jsapi'
import { cloneDeep } from 'lodash-es'

import { ref, shallowRef } from 'vue'
import { computed } from 'vue'

import { useRouter } from 'vue-router'

import { defineStore } from 'pinia'

import { clearToken, saveToken } from '@monorepo/auth'
import { recursiveTree } from '@monorepo/utils'

import { deptListApi } from '../../api/sat-basic/dept'
import { dingSnsAuthApi } from '../../api/sat-basic/ding'
import { deptListRES } from '../../api/sat-basic/types/deptModel'
import {
  selectUserListRES,
  userInfoRES,
} from '../../api/sat-basic/types/UserModelTypes'
import {
  doLoginByMobile,
  doLogout,
  getInfo,
  getUserSelectList,
} from '../../api/sat-basic/UserModel'
import { ROUTES_KEY, SYSTEM_ID_KEY, USER_INFO_KEY } from '../../enums/CacheEnum'
import { store } from '../../store'
import { useAppStore } from './app'

const router = useRouter()

export const useUserStore = defineStore('user', () => {
  const appStore = useAppStore()

  const userInfo = ref<userInfoRES | null>(null)
  const setUserInfo = (_userInfo: userInfoRES | null) => {
    userInfo.value = cloneDeep(_userInfo)
    localStorage.setItem(USER_INFO_KEY, JSON.stringify(userInfo.value))
  }

  /**
   * 当前系统是否为管理员
   */
  const isSubSystemAdmin = computed(() => {
    const sysCode = appStore.systemList.find(
      (item) => item.id === appStore.systemId
    )?.sysCode
    return userInfo.value?.adminSystemSet.includes(sysCode)
  })
  /**
   * 角色列表
   */
  const roleList = ref<{ label: string; value: string | number }[]>([])
  const setRoleList = (
    _roleList: { label: string; value: string | number }[]
  ) => {
    roleList.value = _roleList
  }

  /**
   * 当前部门
   */
  const currentDept = ref<string>()
  const setCurrentDept = (_currentDept: string) => {
    currentDept.value = _currentDept
  }

  /**
   * 用户来源列表
   */
  const sourceList = ref<{ label: string; value: string | number }[]>([])
  const setSourceList = (
    _sourceList: { label: string; value: string | number }[]
  ) => {
    sourceList.value = _sourceList
  }

  /**
   * 部门列表
   */
  const deptList = shallowRef<deptListRES[]>([])
  const setDeptList = (_deptList: deptListRES[]) => {
    deptList.value = _deptList
  }
  const gteDeptName = (ids: string[]) => {
    const names: string[] = []
    let nextNode: any = {}
    if (Array.isArray(ids)) {
      ids.forEach((id, index) => {
        if (!index) {
          nextNode = deptList.value.find((node) => node['id'] == id)
          names.push(nextNode.deptName)
        } else {
          nextNode = nextNode.children.find(
            (node: deptListRES) => node['id'] == id
          )
          names.push(nextNode.deptName)
        }
      })
    }
    return names
  }

  /**
   * 获取部门列表
   */
  const getDeptList = async () => {
    const { status, info } = await deptListApi()
    if (status) {
      deptList.value = mapDeptList(info, 'init', 0, null)
    }
  }

  /**
   * 获取用户列表和id-nickname映射
   */
  const userList = shallowRef<selectUserListRES>([])
  const idNicknameMap = shallowRef<Record<string, string>>({})
  const getUserListAndMap = async () => {
    const { status, info } = await getUserSelectList()
    if (status) {
      userList.value = info
      const _map: Record<string, string> = {}
      recursiveTree(info as any, (item: any) => {
        _map[item.value] = item.label
      })
      idNicknameMap.value = _map
    }
  }

  /**
   * 根据id获取用户信息
   */
  function getUserInfoById(userId: string) {
    const stack = [...userList.value]

    while (stack.length) {
      const node = stack.pop()
      if (node?.value === userId) {
        return node // 找到立即返回
      }
      if (node?.children?.length) {
        // @ts-ignore
        stack.push(...node.children) // 将子节点压入栈
      }
    }
    return null // 未找到
  }

  /**
   * tree列表
   */
  function mapDeptList(
    deptArray: deptListRES[],
    type: string = '',
    level: number = 0,
    parentId: number | null
  ): any[] {
    return deptArray.map((i, index) => ({
      ...i,
      label: i.deptName,
      value: i.id,
      key: i.id,
      index: type == 'init' ? index + 1 : '',
      type: type == 'init' ? '' : 'childrenNode',
      level,
      parentId,
      children: i.children?.length
        ? mapDeptList(i.children, '', level + 1, i.id) // 递归处理 children
        : [],
    }))
  }

  /**
   * 登录
   */
  function login(mobile: string, smsCode: string, authCode: string) {
    return new Promise<void>((resolve, reject) => {
      doLoginByMobile(mobile, smsCode, authCode)
        .then(async (res: any) => {
          saveToken(res.info)
          await getUserInfo()
          // const permissionStore = usePermissionStore()
          // const dynamicRoutes = await permissionStore.generateRoutes()
          // dynamicRoutes.forEach((route: RouteRecordRaw) =>
          //   router.addRoute(route)
          // )
          resolve()
        })
        .catch((err: any) => {
          console.log(err)
          reject(err)
        })
    })
  }

  /**
   * 钉钉登录
   */
  function DDLogin() {
    return new Promise<void>((resolve, reject) => {
      //进行钉钉登录操作
      DD.ready(() => {
        //获取登录一次性凭证
        DD.runtime.permission
          .requestAuthCode({
            corpId: 'ding04fe3fbe9375715235c2f4657eb6378f', // 企业id
          })
          .then(async (ddRes) => {
            const res = await dingSnsAuthApi(ddRes.code)
            // @ts-ignore
            // localStorage.setItem(TOKEN_KEY, res.info)
            saveToken(res.info)
            await getUserInfo()
            resolve()
          })
          .catch((err) => {
            reject()
          })
      })
    })
  }

  // 获取信息
  async function getUserInfo() {
    return new Promise<userInfoRES | number>((resolve, reject) => {
      getInfo()
        .then((data: any) => {
          // if (!data) {
          //   reject('验证失败，请重新登录')
          //   return
          // }
          if (data.code == 20011) {
            // 需要重新登录
            reject('验证失败，请重新登录')
          } else if (data.code == 200) {
            setUserInfo(data.info)
            resolve(data.code)
          } else {
            setUserInfo(
              JSON.parse(localStorage.getItem(USER_INFO_KEY) as string)
            )
            resolve(data.code)
          }
        })
        .catch((error: any) => {
          reject(error)
        })
    })
  }

  // user logout
  function logout() {
    return new Promise<void>((resolve) => {
      doLogout().then(() => {
        clearToken()
        localStorage.removeItem(ROUTES_KEY)
        localStorage.removeItem(USER_INFO_KEY)
        localStorage.removeItem(SYSTEM_ID_KEY)
        // location.reload() // 清空路由
        resolve()
      })
    })
  }

  // remove token
  function resetToken() {
    console.log('resetToken')
    return new Promise<void>((resolve) => {
      clearToken()
      localStorage.removeItem(ROUTES_KEY)
      localStorage.removeItem(USER_INFO_KEY)
      localStorage.removeItem(SYSTEM_ID_KEY)
      router.replace('/login')
      resolve()
    })
  }

  /**
   * 根据value值查找节点路径
   * @param {Object|Array} data - 数据源
   * @param {String} targetValue - 要查找的目标value值
   * @return {Array} - 从根节点到目标节点的路径（使用label属性）
   */
  function findPathByValue(data: any, targetValue: string) {
    // 用于存储结果路径
    const result: string[] = []

    // 递归查找函数
    function dfs(node: any, path: string[]) {
      // 如果当前节点为空，直接返回false
      if (!node) return false

      // 如果是数组，遍历每个元素
      if (Array.isArray(node)) {
        for (let i = 0; i < node.length; i++) {
          if (dfs(node[i], [...path])) return true
        }
        return false
      }

      // 将当前节点的label添加到路径中
      const currentPath = [...path, node.value]

      // 如果找到目标值，复制路径到结果中并返回true
      if (node.value === targetValue) {
        result.push(...currentPath)
        return true
      }

      // 如果有children属性，递归查找
      if (node.children && node.children.length > 0) {
        for (let i = 0; i < node.children.length; i++) {
          if (dfs(node.children[i], currentPath)) {
            return true
          }
        }
      }

      return false
    }

    // 开始搜索
    dfs(data, [])
    return result
  }

  return {
    isSubSystemAdmin,
    login,
    DDLogin,
    logout,
    resetToken,
    userInfo,
    setUserInfo,
    getUserInfo,
    setRoleList,
    roleList,
    setSourceList,
    sourceList,
    deptList,
    setDeptList,
    getDeptList,
    gteDeptName,
    currentDept,
    setCurrentDept,
    findPathByValue,
    userList,
    idNicknameMap,
    getUserListAndMap,
    getUserInfoById,
  }
})

/**
 * 用于在组件外部（如在Pinia Store 中）使用 Pinia 提供的 store 实例。
 * 官方文档解释了如何在组件外部使用 Pinia Store：
 * https://pinia.vuejs.org/core-concepts/outside-component-usage.html#using-a-store-outside-of-a-component
 */
export function useUserStoreHook() {
  return useUserStore(store)
}
