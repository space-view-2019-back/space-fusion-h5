import { getParamAssignInfoApi, queryAuthedSatelliteGroup } from '@ait/api'
import {
  ParamAssignInfo,
  queryAuthedSatelliteGroupRES,
  Satellite,
  SatelliteParamCascadeSelect,
} from '@ait/api/types/UserModelTypes'
import { ParamGroupRes } from '@common/api/sat-basic/types/ParamTypes'
import { useStorage } from '@vueuse/core'

import { ref, shallowRef } from 'vue'

import { defineStore } from 'pinia'

export const aitMultipleRealTimeTelemetryStore = defineStore(
  'aitMultipleRealTimeTelemetry',
  () => {
    // 已选的包参数
    const selectedPackages = ref<ParamGroupRes[]>([])
    const setSelectedPackages = (params: ParamGroupRes[]) => {
      selectedPackages.value = params
    }

    // 数据显示类型
    const showType = ref<'paramValue' | 'rawValue' | 'paramValueAndRawValue'>(
      'paramValue'
    )
    const setShowType = (
      type: 'paramValue' | 'rawValue' | 'paramValueAndRawValue'
    ) => {
      showType.value = type
    }

    // 遥测帧长度（控制帧监视表格动态列数量）
    const telemetryFrameLength = ref<number>(30)
    const setTelemetryFrameLength = (length: number) => {
      telemetryFrameLength.value = length
    }

    // 分包监视订阅类型：true=实时(4), false=延时(41)
    const subpackageTelemetryRealtime = ref<boolean>(true)
    const setSubpackageTelemetryRealtime = (isRealtime: boolean) => {
      subpackageTelemetryRealtime.value = isRealtime
    }

    const satelliteIdsLocalKey = 'aitSatelliteIds'
    const satelliteIds = useStorage<string[]>(satelliteIdsLocalKey, [])
    const setSatelliteIds = (data: string[]) => {
      satelliteIds.value = data
    }

    const selectedSatelliteList = ref<any[]>([])
    const setSelectedSatelliteList = (params: any[]) => {
      selectedSatelliteList.value = params
    }

    // 卫星ID MAP
    const satelliteIdMap = ref<{ [key: string]: any }>({})

    const setSatelliteIdMap = (satelliteList: any) => {
      const deepData = (data: any) => {
        data.forEach((i: any) => {
          satelliteIdMap.value[i.value] = i
          if (i.children) {
            deepData(i.children)
          }
        })
      }
      deepData(satelliteList)
    }

    // 动态更新标记
    const refreshCounter = ref<number>(0)
    const setRefreshCounter = (counter: number) => {
      refreshCounter.value = counter
    }

    // 当前窗口
    const currentWindow = ref<any>(null)
    const setCurrentWindow = (window: any) => {
      currentWindow.value = window
    }

    // 有卫星订阅的遥测包
    // { 卫星ID: { 包ID: [参数ID] } }
    const subscribedPackages = ref<{ [key: string]: string[] }>({})
    const setSubscribedPackages = (packages: { [key: string]: string[] }) => {
      subscribedPackages.value = packages
    }

    // 当前卫星
    const satellite = ref<Satellite>()

    /**
     * 获取当前卫星参数
     */
    const satelliteParamList = shallowRef<ParamAssignInfo[]>([])
    const packageIdNameMaps = shallowRef<Record<string, string>>({})
    const getParamAssignInfo = async () => {
      const _satelliteParamList: ParamAssignInfo[] = []
      const _packageIdNameMaps: Record<string, string> = {}
      const processBatch = (res: any) => {
        const batchProcess = () => {
          res.info.forEach((i: any) => {
            i.c.forEach((obj: any) => {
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
          const res = await getParamAssignInfoApi(satellite.value.id)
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

    // 获取卫星星座信息
    // 获取信息
    function getSatelliteGroup() {
      return new Promise<queryAuthedSatelliteGroupRES>((resolve, reject) => {
        queryAuthedSatelliteGroup('' as string)
          .then((data: any) => {
            if (!data) {
              getParamAssignInfo()
              reject()
              return
            }
            setSatelliteGroup(data.info || {}, 'public')
            resolve(data.info)
          })
          .catch((error: any) => {
            setSatelliteGroup({}, 'public')
            reject(error)
          })
      })
    }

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

    // 卫星参数级联选择对象
    const satelliteGroupCascader = ref<SatelliteParamCascadeSelect[]>([])

    // 星座卫星参数
    const satelliteGroup = ref<queryAuthedSatelliteGroupRES>({ 其他星座: [] })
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

    return {
      selectedPackages,
      setSelectedPackages,
      showType,
      setShowType,
      telemetryFrameLength,
      setTelemetryFrameLength,
      subpackageTelemetryRealtime,
      setSubpackageTelemetryRealtime,
      refreshCounter,
      setRefreshCounter,
      currentWindow,
      setCurrentWindow,
      subscribedPackages,
      setSubscribedPackages,
      satelliteIdMap,
      setSatelliteIdMap,
      satelliteIds,
      setSatelliteIds,
      selectedSatelliteList,
      setSelectedSatelliteList,
      satelliteGroup,
      setSatelliteGroup,
      satelliteGroupCascader,
      satelliteIdNameMap,
      satelliteParamList,
      packageIdNameMaps,
      getParamAssignInfo,
      getSatelliteGroup,
    }
  }
)
