import { useStorage } from '@vueuse/core'

import { Ref, ref, shallowRef } from 'vue'

import { useRoute } from 'vue-router'

import { defineStore } from 'pinia'

import {
  getParamAssignInfoApi,
  ParamAssignInfo,
} from '@/api/sat-basic/constellation'
import { SystemVo } from '@/api/sat-basic/System'
import { SystemTypeEnum } from '@/api/sat-basic/types/ResourceTypes'
import {
  queryAuthedSatelliteGroupRES,
  Satellite,
  SatelliteParamCascadeSelect,
} from '@/api/sat-basic/types/UserModelTypes'
import { queryAuthedSatelliteGroup } from '@/api/sat-basic/UserModel'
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

  return {
    systemId,
    setSystemId,
    systemList,
    setSystemList,
  }
})
