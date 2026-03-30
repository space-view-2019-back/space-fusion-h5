import { ParamAssignInfo } from '@common/api/sat-basic/constellation'

import {
  computed,
  nextTick,
  onBeforeMount,
  onBeforeUnmount,
  ref,
  watch,
} from 'vue'

import {
  getAuthRangeParamApi,
  getErrorParamApi,
} from '@/api/sat-telemetry/TelemetryFrameModel'
import { useAppStore, useRealTimeTelemetryStore } from '@/store'
import Emits from '@/utils/eventbus'

const RTTStore = useRealTimeTelemetryStore()

const app = useAppStore()

/**
 * 获取收藏参数
 */
export const useQueryAuthedParamGroup = () => {
  // 获取当前卫星错误参数
  const getErrorParam = async () => {
    if (!app.satellite?.id) {
      return
    }
    try {
      RTTStore.setErrorParam([])
      const res = await getErrorParamApi(app.satellite.id)
      RTTStore.setErrorParam(res.info)
    } catch (error) {
      console.log(error)
    }
  }

  // 获取用户收藏的参数
  const getParamAssignInfo = async () => {
    if (!app.satellite?.id) {
      return
    }
    try {
      const res = await getAuthRangeParamApi(app.satellite.id)
      if (res.status) {
        RTTStore.setAuthParam(res.info)
        // 判断收藏参数是否已选
        res.info.forEach((i) => {
          if (RTTStore.packNodes[i.v]) {
            RTTStore.packNodes[i.v].c = i.c
          }
        })
      }
    } catch (error) {
      console.log(error)
    }
  }

  watch(
    [() => app.satellite?.id],
    () => {
      if (!app.satellite?.id) {
        return
      }

      app.getParamAssignInfo()
      getErrorParam()
      getParamAssignInfo()
    },
    {
      immediate: true,
    }
  )

  onBeforeMount(() => {
    getErrorParam()
    getParamAssignInfo()
    app.getSatelliteGroup()
    Emits.$on('saveAuthedParamInfo', () => {
      getParamAssignInfo()
    })
  })

  onBeforeUnmount(() => {
    Emits.$off('saveAuthedParamInfo')
    RTTStore.clearCache()
  })
}

/**
 * 当前卫星参数
 */
export interface SatelliteParam extends ParamAssignInfo {
  label: string
  value: string
  check: boolean
  type?: 'user' | 'error' | 'system' | 'computed'
  p?: string
}

/**
 * 当前卫星参数
 */
export const useSatelliteParam = () => {
  // 卫星参数
  const satelliteParam = ref()
  // 卫星复选框参数
  const satelliteParamList = ref<SatelliteParam[]>([])

  // 初始化用户选择参数
  onBeforeMount(() => {
    RTTStore.initUserSelectParam()
    setPackNodes()
  })

  const setPackNodes = () => {
    RTTStore.initUserSelectParam()
    const ids = Object.keys(RTTStore.localParamsId)
    const packType = RTTStore.packType

    nextTick(() => {
      satelliteParamList.value.forEach((item: any) => {
        if (ids.includes(item.value)) {
          item.check = true
          RTTStore.setPackNodes(item.v, item)
          RTTStore.setPackType(packType)
        }
      })
    })
  }

  const getParamData = async () => {
    satelliteParamList.value = [
      {
        label: '本圈报警',
        value: '-1000',
        check: true,
        l: '本圈报警',
        v: '-1000',
        k: '-1000',
        atv: 0,
        type: 'error',
        c: RTTStore.errorParam,
      },
      // @ts-ignore
      ...RTTStore.authParam.map((i) => ({
        ...i,
        label: i.l,
        value: i.v,
        check:
          RTTStore.localParamsId[i.v] || paramGroup.value[i.v]?.check || false,
        type: 'user',
      })),
      // @ts-ignore
      ...app.satelliteParamList
        .filter((i) => i.v != '-101')
        .map((i) => ({
          ...i,
          label: i.l,
          value: i.v,
          type: 'system',
          check:
            RTTStore.localParamsId[i.v] ||
            paramGroup.value[i.v]?.check ||
            false,
        })),
      // @ts-ignore
      ...app.satelliteParamList
        .filter((i) => i.v == '-101')
        .map((i) => ({
          ...i,
          label: i.l,
          value: i.v,
          type: 'computed',
          check: false,
        })),
    ]

    RTTStore.setPackNodes(
      satelliteParamList.value[0].v,
      satelliteParamList.value[0]
    )

    RTTStore.setSatelliteParamList(satelliteParamList.value)

    setPackNodes()
    if (!RTTStore.currentTab) {
      defaultCheck()
    }
  }

  // 默认选中本圈报警
  const defaultCheck = () => {
    if (!satelliteParamList.value[0]) {
      return
    }
    if (!app.satellite?.id) {
      return
    }
    // 判断内存中是否存在当前卫星的参数
    const localData = localStorage.getItem(RTTStore.localCurrentTabKey)

    if (localData) {
      const data = JSON.parse(localData)
      if (data[app.satellite.id]) {
        const item = data[app.satellite.id]
        RTTStore.setPackType(item.type)
        RTTStore.setCurrentTab(item.tab)
        return
      }
    }

    const item = satelliteParamList.value[0]
    item.check = true
    RTTStore.setCurrentTab(item.v)
    RTTStore.setPackNodes(item.v, item)
    RTTStore.setPackType(item.type)
  }

  // 删除参数
  const removeParam = (targetKey: any) => {
    const target = satelliteParamList.value.find((i) => i.value == targetKey)
    if (target) {
      target.check = false
    }
  }

  // 已选参数
  const paramGroup = computed(() => {
    return RTTStore.packNodes
  })

  // 全选
  const setCheckAll = (check: boolean) => {
    RTTStore.removeParamAll()
    satelliteParamList.value.forEach((i) => {
      i.check = check
      if (check) {
        // @ts-ignore
        RTTStore.setPackNodes(i.v, i)
      }
    })
  }

  let timer = 0
  watch(
    [
      () => app.satelliteParamList,
      () => RTTStore.errorParam,
      () => RTTStore.authParam,
    ],
    () => {
      clearTimeout(timer)
      timer = setTimeout(async () => {
        console.log('执行getParamData -----------')
        getParamData()
      }, 100)
    }
  )

  // 切换卫星删除所有已选参数
  watch([() => app.satellite?.id], () => {
    RTTStore.removeParamAll()
  })

  return {
    satelliteParam,
    satelliteParamList,
    removeParam,
    setCheckAll,
  }
}
