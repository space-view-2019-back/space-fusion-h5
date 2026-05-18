import * as DD from 'dingtalk-jsapi'
import { QuerySourceEnum } from '@common/api/sat-basic/constellation'
import { useStorage } from '@vueuse/core'

import { Ref, ref, shallowRef } from 'vue'

import { useRoute } from 'vue-router'

import { defineStore } from 'pinia'

import { saveToken } from '@monorepo/auth'

import {
  getParamAssignInfoApi,
  ParamAssignInfo,
} from '../../api/sat-basic/constellation'
import { dingSnsAuthApi } from '../../api/sat-basic/ding'
import {
  assignListApi,
  getSystemTimeApi,
  SystemVo,
} from '../../api/sat-basic/System'
import { SystemTypeEnum } from '../../api/sat-basic/types/ResourceTypes'
import {
  AuthMenuItem,
  queryAuthedSatelliteGroupRES,
  Satellite,
  SatelliteParamCascadeSelect,
} from '../../api/sat-basic/types/UserModelTypes'
import { queryAuthedSatelliteGroup } from '../../api/sat-basic/UserModel'
import { SYSTEM_ID_KEY, SYSTEM_LIST_KEY } from '../../enums/CacheEnum'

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

  const showApplyCount = ref(true)
  const setShowApplyCount = (value: boolean) => {
    showApplyCount.value = value
  }
  /**
   * 选择系统id,
   * 用于在菜单管理、团队管理等页面中，临时切换系统
   */
  const selectSystemId = ref('')
  const setSelectSystemId = (id: string) => {
    selectSystemId.value = id
  }

  // 系统列表
  const systemList = useStorage<SystemVo[]>(SYSTEM_LIST_KEY, [])
  const setSystemList = (list: SystemVo[]) => {
    systemList.value = list
  }

  const getAssignList = async () => {
    const { status, info } = await assignListApi()
    if (status) {
      systemList.value = info
      return info
    }
  }

  // 菜单列表 permissionStore的menus转移到这里了
  const menus = ref<AuthMenuItem[]>([])
  const setMenus = (list: AuthMenuItem[]) => {
    menus.value = list
  }

  // 判断是否是手机端
  const isMobile = ref(false)
  const setIsMobile = (value: boolean) => {
    isMobile.value = value
  }

  // 侧边栏是否可见
  const sideBarVisible = ref(true)
  const toggleSideBarVisible = () => {
    sideBarVisible.value = !sideBarVisible.value
  }

  // 导航栏是否显示星座、卫星选择器
  const constellationPageHeaderVisible = ref(false)
  const setConstellationPageHeaderVisible = (value: boolean) => {
    constellationPageHeaderVisible.value = value
  }

  // 存储容器宽度和高度
  const containerSize = ref({ width: 0, height: 0 })
  const setContainerSize = ({
    width,
    height,
  }: {
    width: Ref<number>
    height: Ref<number>
  }) => {
    containerSize.value.width = width.value
    containerSize.value.height = height.value
  }

  // 卫星多选
  const satelliteMultiSelect = ref<boolean>(false)
  const setSatelliteMultiSelect = (value: boolean) => {
    satelliteMultiSelect.value = value
  }

  // 卫星多选弹窗 禁用卫星折叠板
  const satelliteMultiSelectModal = ref<boolean>(false)
  const setSatelliteMultiSelectModal = (value: boolean) => {
    satelliteMultiSelectModal.value = value
  }

  // 卫星多选列表
  const localKey = 'satelliteMultiSelectList'
  const satelliteMultiSelectList = useStorage<Satellite[]>(localKey, [])
  const setSatelliteMultiSelectList = (list: Satellite[]) => {
    satelliteMultiSelectList.value = list
    localStorage.setItem(localKey, JSON.stringify(list))
  }

  // 当前卫星
  const satellite = ref<Satellite>()
  const setSatellite = (_satellite: Satellite) => {
    satellite.value = _satellite
    // getParamAssignInfo()
  }

  // 当前星座
  const constellation = ref<string>('')
  const setConstellation = (_constellation: string) => {
    constellation.value = _constellation
  }

  // 星座卫星参数
  const satelliteGroup = ref<queryAuthedSatelliteGroupRES>({ 其他星座: [] })
  // 卫星参数级联选择对象
  const satelliteGroupCascader = ref<SatelliteParamCascadeSelect[]>([])
  // 卫星id与名称星座映射
  const satelliteIdNameMap = shallowRef<
    Record<
      string,
      {
        cnName: string
        constellation: string
      }
    >
  >({})

  const setSatelliteGroup = (
    data: queryAuthedSatelliteGroupRES,
    type: 'public' | 'ais' = 'public'
  ) => {
    satelliteGroup.value = data
    const _data = Object.keys(data).map((i) => ({
      label: i,
      key: i,
      value: data[i][0]?.constellationId || i,
      cIds: data[i].map((j) => j.id),
      children: data[i].map((j) => {
        satelliteIdNameMap.value[j.id] = {
          cnName: j.cnName,
          constellation: i,
        }
        return {
          label: j.cnName,
          key: `${j.cnName}@${j.id}`,
          id: j.id,
          value: j.id,
        }
      }),
    }))
    if (type === 'public') {
      satelliteGroupCascader.value = _data
    } else {
      satelliteGroupCascader.value = _data
    }
  }

  // 侧边栏宽度
  const sidebarWidth = ref(0)
  const setSidebarWidth = (width: number) => {
    sidebarWidth.value = width
  }

  // 获取卫星星座信息
  // 获取信息
  function getSatelliteGroup(showDesc: boolean = false) {
    const route = useRoute()
    console.log(route, 'menuId, systemType')
    const { id: menuId, systemType } = route.meta

    const type = systemType === SystemTypeEnum.SAT_MANGER ? 'public' : 'ais'
    return new Promise<queryAuthedSatelliteGroupRES>((resolve, reject) => {
      queryAuthedSatelliteGroup(menuId as string)
        .then((data: any) => {
          if (!data) {
            getParamAssignInfo(showDesc)
            reject()
            return
          }
          setSatelliteGroup(data.info || {}, type)
          resolve(data.info)
        })
        .catch((error: any) => {
          setSatelliteGroup({}, type)
          reject(error)
        })
    })
  }

  /**
   * 获取当前卫星参数
   */
  const satelliteParamList = shallowRef<ParamAssignInfo[]>([])
  const packageIdNameMaps = shallowRef<Record<string, string>>({})

  const getParamAssignInfo = async (
    showDesc: boolean = false,
    querySource: QuerySourceEnum = QuerySourceEnum.DEFAULT
  ) => {
    const _satelliteParamList: ParamAssignInfo[] = []
    const _packageIdNameMaps: Record<string, string> = {}
    const processBatch = (res: any) => {
      const batchProcess = () => {
        res.info.forEach((i: any) => {
          i.c?.forEach((obj: any) => {
            obj.optionsStr = obj.k
            obj.k = i.v // 异步给每个对象添加自定义属性
            obj.p = i.l
            _packageIdNameMaps[obj.v] = obj.l
          })
          _satelliteParamList.push(i)
        })
      }
      batchProcess() // 开始处理
    }

    if (satellite.value?.id) {
      try {
        const res = await getParamAssignInfoApi(
          satellite.value.id,
          false,
          showDesc,
          querySource
        )
        if (res.status) {
          processBatch(res)
          packageIdNameMaps.value = _packageIdNameMaps
          satelliteParamList.value = _satelliteParamList
        }
      } catch {
        packageIdNameMaps.value = {}
        satelliteParamList.value = []
      }
    }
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

  // 获取系统时间
  const systemTime = ref<string>('')
  const setSystemTime = (time: string) => {
    systemTime.value = time
  }

  // 获取系统时间
  const getSystemTime = async () => {
    const { status, info } = await getSystemTimeApi()
    if (status) {
      setSystemTime(info as string)
    }
    return info
  }

  return {
    systemId,
    setSystemId,
    selectSystemId,
    setSelectSystemId,
    systemList,
    setSystemList,
    getAssignList,
    sideBarVisible,
    toggleSideBarVisible,
    constellationPageHeaderVisible,
    setConstellationPageHeaderVisible,
    containerSize,
    setContainerSize,
    showApplyCount,
    setShowApplyCount,
    satelliteGroup,
    setSatelliteGroup,
    getSatelliteGroup,
    getParamAssignInfo,
    satellite,
    setSatellite,
    constellation,
    setConstellation,
    sidebarWidth,
    setSidebarWidth,
    satelliteGroupCascader,
    satelliteIdNameMap,
    satelliteParamList,
    packageIdNameMaps,
    isMobile,
    setIsMobile,
    DDLogin,
    menus,
    setMenus,
    satelliteMultiSelect,
    setSatelliteMultiSelect,
    satelliteMultiSelectList,
    setSatelliteMultiSelectList,
    systemTime,
    getSystemTime,
    satelliteMultiSelectModal,
    setSatelliteMultiSelectModal,
  }
})
