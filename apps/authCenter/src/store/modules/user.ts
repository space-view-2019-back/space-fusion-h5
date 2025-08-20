import { cloneDeep } from 'lodash-es'

import { ref } from 'vue'

import { defineStore } from 'pinia'

import { clearToken, saveToken } from '@monorepo/auth'

import { userInfoRES } from '@/api/sat-basic/types/UserModelTypes'
import { doLoginByMobile, doLogout } from '@/api/sat-basic/UserModel'
import { getInfo } from '@/api/sat-basic/UserModel'
import { USER_INFO_KEY } from '@/enums/CacheEnum'
import { resetRouter } from '@/router'
import { store } from '@/store'

export const useUserStore = defineStore('user', () => {
  const userInfo = ref<userInfoRES | null>(null)
  const setUserInfo = (_userInfo: userInfoRES | null) => {
    userInfo.value = cloneDeep(_userInfo)
    localStorage.setItem(USER_INFO_KEY, JSON.stringify(userInfo.value))
  }

  const isDDLogin = ref(false)
  const setIsDDLogin = (_isDDLogin: boolean) => {
    isDDLogin.value = _isDDLogin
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
          resolve()
        })
        .catch((err: any) => {
          console.log(err)
          reject(err)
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
        localStorage.removeItem(USER_INFO_KEY)
        location.reload() // 清空路由
        resolve()
      })
    })
  }

  // remove token
  function resetToken() {
    console.log('resetToken')
    return new Promise<void>((resolve) => {
      clearToken()
      localStorage.removeItem(USER_INFO_KEY)
      resetRouter()
      resolve()
    })
  }

  return {
    login,
    logout,
    resetToken,
    userInfo,
    setUserInfo,
    getUserInfo,
    isDDLogin,
    setIsDDLogin,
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
