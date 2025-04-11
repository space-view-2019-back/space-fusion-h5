import * as DD from 'dingtalk-jsapi'
import { useStorage } from '@vueuse/core'

import { defineStore } from 'pinia'

import { saveToken } from '@monorepo/auth'

import { dingSnsAuthApi } from '@/api/sat-basic/ding'
import { SystemVo } from '@/api/sat-basic/System'
import { SYSTEM_ID_KEY, SYSTEM_LIST_KEY } from '@/enums/CacheEnum'

export const useAppStore = defineStore('app', () => {
  /**
   * 系统id
   */
  const systemId = useStorage<string>(SYSTEM_ID_KEY, '')
  /**
   * 设置系统id
   */
  const setSystemId = (id: string) => {
    systemId.value = id
  }

  // 系统列表
  const systemList = useStorage<SystemVo[]>(SYSTEM_LIST_KEY, [])
  const setSystemList = (list: SystemVo[]) => {
    systemList.value = list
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
            alert(res.info)
            // @ts-ignore
            saveToken(res.info)
            resolve()
          })
          .catch((err) => {
            alert('钉钉登录失败')
            reject()
          })
      })
    })
  }

  return {
    systemId,
    setSystemId,
    systemList,
    setSystemList,
    DDLogin,
  }
})
