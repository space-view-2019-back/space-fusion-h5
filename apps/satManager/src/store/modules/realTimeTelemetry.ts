import {
  LastTelemetryPlan,
  ParamAssignInfo,
} from '@common/api/sat-basic/constellation'
import { queryAuthedParamGroupRES } from '@common/api/sat-basic/types/UserModelTypes'

import { ref } from 'vue'

import { defineStore } from 'pinia'

import { ErrorParamA } from '@/api/sat-telemetry/TelemetryFrameModel'
import { AuthedParamInfoRES } from '@/api/sat-telemetry/types/TelemetryFrameModelTypes'
import { useAppStore } from '@/store'
import Bus from '@/utils/eventbus'
import { SatelliteParam } from '@/views/telemetry/realTimeTelemetry/hooks/index'

export const useRealTimeTelemetryStore = defineStore(
  'realTimeTelemetry',
  () => {
    const app = useAppStore()

    /**
     * 所有星座卫星参数
     */
    const satelliteGroup = ref<queryAuthedParamGroupRES>({})
    const setSatelliteGroup = (data: queryAuthedParamGroupRES) => {
      satelliteGroup.value = data
    }

    /**
     * Websocket推送的数据
     */

    const webSocketData = ref<any>()
    const setWebSocketData = (data: any) => {
      webSocketData.value = data
    }

    /**
     * 报警参数
     */
    const errorParam = ref<ErrorParamA[]>([])
    const setErrorParam = (data: ErrorParamA[]) => {
      errorParam.value = data
    }

    /**
     * 收藏的参数
     */
    const authParam = ref<ParamAssignInfo[]>([])
    const authParamMap = ref<Record<string, any>>({})
    const setAuthParam = (data: ParamAssignInfo[]) => {
      authParamMap.value = {}
      authParam.value = data
      data.forEach((i) => {
        i.c.forEach((j) => {
          authParamMap.value[j.v] = j
        })
      })
    }

    /**
     * 多选遥测包参数
     */
    const satelliteParamList = ref<SatelliteParam[]>([])
    const setSatelliteParamList = (data: SatelliteParam[]) => {
      satelliteParamList.value = data
    }

    /**
     * 用户查看的曲线参数
     */
    const userChartParam = ref<any>({})
    const localKey = 'userChartParam'
    const setUserChartParam = (data: any) => {
      if (!app.satellite?.id) {
        return
      }

      const params = userChartParam.value[app.satellite.id]
      if (!params) {
        userChartParam.value[app.satellite.id] = [
          {
            l: data.v,
            v: data.v,
            c: [data.data],
          },
        ]
      } else {
        const pack = params.find((i: any) => i.v == data.v)
        if (pack) {
          if (pack.c && pack.c.length > 0) {
            const cNode = pack.c.find((i: any) => i.id == data.data.id)
            if (!cNode) {
              pack.c.unshift(data.data)
            }
          } else {
            pack.c = [data.data]
          }
        } else {
          params.push({
            ...data,
            c: [data.data],
          })
        }
      }

      localStorage.setItem(localKey, JSON.stringify(userChartParam.value))
    }
    const initUserChartParam = () => {
      const data = localStorage.getItem(localKey)
      if (data) {
        userChartParam.value = JSON.parse(data)
      }
    }

    /**
     * 删除图表组
     */
    const removeUserChartParam = (packName: string) => {
      if (!app.satellite?.id) {
        return
      }
      const params = userChartParam.value[app.satellite.id]
      if (params) {
        params.splice(
          params.findIndex((i: any) => i.v == packName),
          1
        )
        localStorage.setItem(localKey, JSON.stringify(userChartParam.value))
      }
    }
    // 删除图表
    const removeChart = (packName: string, label: string) => {
      if (!app.satellite?.id) {
        return
      }
      const params = userChartParam.value[app.satellite.id]
      if (params) {
        const pack = params.find((i: any) => i.v == packName)
        if (pack) {
          pack.c.splice(
            pack.c.findIndex((i: any) => i.v == label),
            1
          )
          if (!pack.c.length) {
            userChartParam.value[app.satellite.id].splice(
              params.findIndex((i: any) => i.v == packName),
              1
            )
            Bus.$emit('restActiveTab')
          }
          localStorage.setItem(localKey, JSON.stringify(userChartParam.value))
        }
      }
    }

    // 当前包类型 系统包 | 报错参数包 | 用户收藏包
    const packType = ref<'user' | 'error' | 'system' | 'computed'>('system')
    const setPackType = (
      type: 'user' | 'error' | 'system' | 'computed' = 'system'
    ) => {
      packType.value = type
    }

    /**
     * 用户已选参数 - 包节点
     */
    const packNodes = ref<{ [key: string]: SatelliteParam }>({})

    const packNodeItems = ref<SatelliteParam[]>([])

    /**
     * 设置参数节点（packNodes）和参数节点列表（packNodeItems）
     * @param label 参数唯一标识（如参数ID）
     * @param nodes 参数对象，包含参数的详细信息
     */
    const setPackNodes = (label: string, nodes: SatelliteParam) => {
      // 查找当前参数在已选参数列表中的索引
      const deleteIndex = packNodeItems.value.findIndex(
        (i: SatelliteParam) => i.v == label
      )
      // 如果 packNodes 已存在该参数，先删除旧的节点和列表项
      if (packNodes.value[label]) {
        delete packNodes.value[label]

        if (deleteIndex != -1) {
          packNodeItems.value.splice(deleteIndex, 1)
        }
      }
      // 添加/更新 packNodes 映射
      packNodes.value[label] = nodes
      // 设置当前参数类型
      setPackType(nodes.type)

      // 如果是“本圈报警”参数，始终插入到列表最前面
      if (nodes.label == '本圈报警') {
        packNodeItems.value.unshift(nodes)
      } else {
        // 其他类型参数，插入到第一个“user”类型参数前面（如有），否则追加到末尾
        const index = packNodeItems.value.findIndex(
          (i: SatelliteParam) => i.type == 'user'
        )
        if (index != -1) {
          packNodeItems.value.splice(index, 0, nodes)
        } else {
          packNodeItems.value.push(nodes)
        }
      }
    }

    /**
     * 删除用户已选参数 - 包节点
     */
    const delPackNodes = (label: string) => {
      const index = packNodeItems.value.findIndex(
        (i: SatelliteParam) => i.v == label
      )
      packNodeItems.value.splice(index, 1)

      delete packNodes.value[label]
    }

    /**
     * 删除所有已选参数
     */
    const removeParamAll = () => {
      packNodeItems.value = []
      packNodes.value = {}
    }

    // 缓存用户选中的参数
    const localParamsIdKey = 'satelliteParam'
    const localCurrentTabKey = 'realTimeTelemetryCurrentTab'
    const localParamsId = ref<{ [key: string]: boolean }>({})

    // 离开页面后要清空store缓存
    const clearCache = () => {
      console.log('执行清空store缓存')

      localParamsId.value = {}
      packNodes.value = {}
      packNodeItems.value = []
      userChartParam.value = {}
    }

    const setErrorType = () => {
      setPackType('error')
      setCurrentTab('-1000')
    }

    const initUserSelectParam = () => {
      if (!app.satellite?.id) {
        return
      }
      const data = localStorage.getItem(localParamsIdKey)
      const tabs = localStorage.getItem(localCurrentTabKey) || ''

      try {
        if (data) {
          const localData = JSON.parse(data)
          if (localData[app.satellite.id]) {
            localParamsId.value = localData[app.satellite.id]
            if (tabs && app.satellite.id) {
              const tab = JSON.parse(tabs)[app.satellite.id]
              setPackType(tab.type)
              setCurrentTab(tab.tab)
            } else {
              setErrorType()
            }
          } else {
            setErrorType()
          }
        } else {
          setErrorType()
        }
      } catch (error) {
        setErrorType()
      }
    }

    /**
     * 删除已选参数
     */
    const removeSelectParam = (paramId: string) => {
      if (!app.satellite?.id) {
        return
      }
      if (localParamsId.value[paramId]) {
        delete localParamsId.value[paramId]
      }
      const data = localStorage.getItem(localParamsIdKey)
      if (data) {
        const localData = JSON.parse(data)
        localData[app.satellite.id] = localParamsId.value
        localStorage.setItem(localParamsIdKey, JSON.stringify(localData))
      } else {
        const localData = {
          [app.satellite.id]: localParamsId.value,
        }
        localStorage.setItem(localParamsIdKey, JSON.stringify(localData))
      }
    }
    const setUserSelectParam = (paramId: string) => {
      if (localParamsId.value[paramId] || !app.satellite?.id) {
        return
      }
      localParamsId.value[paramId] = true
      const data = localStorage.getItem(localParamsIdKey)
      if (data) {
        const localData = JSON.parse(data)
        if (localData[app.satellite.id]) {
          localData[app.satellite.id][paramId] = true
        } else {
          localData[app.satellite.id] = {
            [paramId]: true,
          }
        }
        localStorage.setItem(localParamsIdKey, JSON.stringify(localData))
      } else {
        const localData = {
          [app.satellite.id]: {
            [paramId]: true,
          },
        }
        localStorage.setItem(localParamsIdKey, JSON.stringify(localData))
      }
    }

    /**
     * 跨包参数
     */
    const spanParamsName = ref<string>('')
    const spanParams = ref()
    const paramTitle = '跨包查询 - '
    const setSpanParamsName = (name: string) => {
      if (name) {
        spanParamsName.value = `${paramTitle}${name}`
      } else {
        spanParamsName.value = `${name}`
      }
    }
    const setSpanParams = (data: AuthedParamInfoRES[]) => {
      spanParams.value = data
    }

    /**
     * 用户当前选中的Tba
     */
    const currentTab = ref<string>('')
    const setCurrentTab = (tab: string) => {
      currentTab.value = tab
      if (!app.satellite?.id) {
        return
      }
      const tabs = localStorage.getItem(localCurrentTabKey)
      if (tabs) {
        const localData = JSON.parse(tabs)
        localData[app.satellite.id] = {
          tab: tab,
          type: packType.value,
        }
        localStorage.setItem(localCurrentTabKey, JSON.stringify(localData))
      } else {
        const localData = {
          [app.satellite.id]: {
            tab: tab,
            type: packType.value,
          },
        }
        localStorage.setItem(localCurrentTabKey, JSON.stringify(localData))
      }
    }

    /**
     * 当前卫星圈次信息
     */
    const lastTelemetryPlan = ref<LastTelemetryPlan>()
    const setLastTelemetryPlan = (data: LastTelemetryPlan) => {
      lastTelemetryPlan.value = data
    }

    /**
     * 曲线分组
     */
    const curveGroup = ref<{ [key: string]: any[] }>({})
    const setCurveGroup = (options: any) => {
      curveGroup.value = options
    }
    const pushCurveGroup = (satelliteId: string, data: any) => {
      if (Array.isArray(curveGroup.value[satelliteId])) {
        const index = curveGroup.value[satelliteId].findIndex(
          (i) => i.groupName == data.groupName
        )
        if (index == -1) {
          curveGroup.value[satelliteId].push(data)
        } else {
          // 不能重复添加
          const _i = curveGroup.value[satelliteId][index].params.findIndex(
            (i: any) => i.id == data.params[0].id
          )
          if (_i == -1) {
            curveGroup.value[satelliteId][index].params.push(...data.params)
          }
        }
      } else {
        curveGroup.value[satelliteId] = [data]
      }
    }

    /**
     * 删除分组
     */
    const removeCurve = (curve: string) => {
      delete curveGroup.value[curve]
    }

    /**
     * 表头全选按钮缓存
     */
    const checkAll = ref(false)
    const setCheckAll = (value: boolean) => {
      checkAll.value = value
    }

    // 是否展示遥测参数表格
    const showDataQueryTable = ref<boolean>(true)
    const setShowDataQueryTable = (show: boolean) => {
      showDataQueryTable.value = show
    }

    // 播放倍数 1、2、4、8、16、32
    const playMultiple = ref<number>(1)
    let multipleIndex = 0
    const setPlayMultiple = () => {
      multipleIndex++
      const multipleList = [1, 2, 4, 8, 16, 32]
      if (multipleIndex > multipleList.length - 1) {
        multipleIndex = 0
      } else if (multipleIndex < 0) {
        multipleIndex = multipleList.length - 1
      }
      playMultiple.value = multipleList[multipleIndex]
    }

    // 表格宽度
    const tableWidth = ref<number>(0)
    const setTableWidth = (width: number) => {
      tableWidth.value = width
    }

    // 当前选中的参数
    const scrollParam = ref<any>()
    const setScrollParam = (param: any) => {
      scrollParam.value = param
    }

    /**
     * 规则参数
     */
    const ruleParams = ref<{ [key: string]: string[] }>({})
    const setRuleParams = (data: { [key: string]: string[] }) => {
      ruleParams.value = data
    }

    const expandPackList = ref<boolean>(false)
    const setExpandPackList = (show: boolean) => {
      expandPackList.value = show
    }

    return {
      satelliteGroup,
      setSatelliteGroup,
      packNodes,
      setPackNodes,
      currentTab,
      setCurrentTab,
      curveGroup,
      pushCurveGroup,
      setCurveGroup,
      checkAll,
      setCheckAll,
      removeCurve,
      packNodeItems,
      delPackNodes,
      removeParamAll,
      spanParamsName,
      setSpanParamsName,
      spanParams,
      setSpanParams,
      paramTitle,
      showDataQueryTable,
      setShowDataQueryTable,
      playMultiple,
      setPlayMultiple,
      tableWidth,
      setTableWidth,
      scrollParam,
      setScrollParam,
      lastTelemetryPlan,
      setLastTelemetryPlan,
      errorParam,
      setErrorParam,
      authParam,
      setAuthParam,
      authParamMap,
      webSocketData,
      setWebSocketData,
      packType,
      setPackType,
      userChartParam,
      setUserChartParam,
      initUserChartParam,
      removeUserChartParam,
      ruleParams,
      setRuleParams,
      localParamsId,
      clearCache,
      setUserSelectParam,
      initUserSelectParam,
      removeSelectParam,
      removeChart,
      expandPackList,
      setExpandPackList,
      localCurrentTabKey,
      satelliteParamList,
      setSatelliteParamList,
    }
  }
)
