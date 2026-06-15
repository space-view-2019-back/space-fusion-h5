import type { ParamAssignInfo } from '@common/api/sat-basic/constellation'

import { ref } from 'vue'

import { defineStore } from 'pinia'

import { store } from '@/store'

/** 关联参数配置项（继承父节点统计类型，状态类携带 stateOption） */
export interface RelatedParamItem {
  paramId: string
  paraCode: string
  paraName: string
  totalType?: number // 继承父节点统计类型：1=区间类, 2=计数类, 3=状态类
  stateOption?: StateOption[] // 状态类：多选选中项数组
}

/** 状态类选中项（存储 value + label，清空时整体置 null） */
export interface StateOption {
  value: string
  label: string
}

/** 主参数配置项 */
export interface ParamConfigItem {
  paramId: string
  paraCode: string
  paraName: string
  totalType: number // 1=区间类, 2=计数类, 3=状态类
  min: string | number // 区间类为数字，计数类为字符串
  max: string | number // 区间类为数字
  stateOption: StateOption | null // 状态类：选中项，清空时为 null
  packageId?: string // 遥测包 ID
  packageName?: string // 遥测包名称
  relatedParams: RelatedParamItem[]
  paramList?: RelatedParamItem[]
}

/** 按遥测包分组的参数配置项 */
export interface PackageParamConfigGroup {
  packageId: string
  packageName: string
  params: ParamConfigItem[]
}

export const useHealthyReportStore = defineStore('healthyReport', () => {
  /** 卫星遥测包参数列表（共享，避免重复请求） */
  const satelliteParamList = ref<ParamAssignInfo[]>([])

  const setSatelliteParamList = (list: ParamAssignInfo[]) => {
    satelliteParamList.value = list
  }

  /** 参数配置列表（扁平） */
  const paramConfigs = ref<ParamConfigItem[]>([])

  /** 按遥测包分组的参数配置列表 */
  const groupedParamConfigs = ref<PackageParamConfigGroup[]>([])

  const setParamConfigs = (configs: ParamConfigItem[]) => {
    paramConfigs.value = configs
    // 自动按 packageId 分组
    const groupMap = new Map<string, ParamConfigItem[]>()
    configs.forEach((c) => {
      const key = c.packageId || '__unknown__'
      if (!groupMap.has(key)) groupMap.set(key, [])
      groupMap.get(key)!.push(c)
    })
    groupedParamConfigs.value = Array.from(groupMap.entries()).map(
      ([packageId, params]) => ({
        packageId,
        packageName:
          params[0]?.packageName ||
          groupedParamConfigs.value.find((g) => g.packageId === packageId)
            ?.packageName ||
          packageId,
        params,
      })
    )
  }

  const setGroupedParamConfigs = (groups: PackageParamConfigGroup[]) => {
    groupedParamConfigs.value = groups
    // 反向扁平化
    paramConfigs.value = groups.flatMap((g) => g.params)
  }

  const clearParamConfigs = () => {
    paramConfigs.value = []
    groupedParamConfigs.value = []
  }

  return {
    satelliteParamList,
    setSatelliteParamList,
    paramConfigs,
    groupedParamConfigs,
    setParamConfigs,
    setGroupedParamConfigs,
    clearParamConfigs,
  }
})

export const useHealthyReportStoreWithOut = () => {
  return useHealthyReportStore(store)
}
