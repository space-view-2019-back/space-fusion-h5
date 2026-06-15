import { PackParam, ParamAssignInfo } from '@common/api/sat-basic/constellation'

import { computed, nextTick, ref, watch } from 'vue'

import { useHealthyReportStore } from '@/store'

import type { RelatedParamConfig, SelectedParamConfig } from '../types'
import { matchesParamSearchKeyword } from '../utils/paramPinyinMatch'

export const useParamSelect = () => {
  const healthyReportStore = useHealthyReportStore()

  /** 遥测包列表（从 store 共享） */
  const satelliteParamList = computed(
    () => healthyReportStore.satelliteParamList
  )

  /** 当前选中的遥测包 */
  const currentPackage = ref<ParamAssignInfo | null>(null)

  /** 左侧：遥测包搜索（仅影响包列表） */
  const packageSearchText = ref('')

  /** 右侧：参数搜索（跨包搜索匹配参数） */
  const paramSearchText = ref('')

  /** 是否处于参数跨包搜索模式 */
  const isParamSearchMode = computed(() => !!paramSearchText.value.trim())

  /** 左侧遥测包：按包名过滤（支持拼音/子串） */
  const filteredSatelliteParamList = computed(() => {
    const kw = packageSearchText.value
    if (!kw.trim()) return satelliteParamList.value
    return satelliteParamList.value.filter((pack) =>
      matchesParamSearchKeyword(pack.l, kw)
    )
  })

  /** 参数搜索时左侧仅展示含匹配参数的遥测包 */
  const displayPackageList = computed(() => {
    const base = filteredSatelliteParamList.value
    const kw = paramSearchText.value.trim()
    if (!kw) return base
    return base.filter((pack) =>
      pack.c.some((item) => matchesParamSearchKeyword(item.l, kw))
    )
  })

  const paramList = computed(() => {
    const kw = paramSearchText.value.trim()

    if (kw) {
      const list: Array<
        PackParam & { checked?: boolean; packId?: string; packName?: string }
      > = []
      filteredSatelliteParamList.value.forEach((pack) => {
        pack.c.forEach((item) => {
          if (matchesParamSearchKeyword(item.l, kw)) {
            list.push({
              ...item,
              checked: selectedParamIds.value.includes(item.v),
              packId: pack.v,
              packName: pack.l,
            })
          }
        })
      })
      return list
    }

    const pack = currentPackage.value
    if (!pack) return []

    return pack.c.map((item) => ({
      ...item,
      checked: selectedParamIds.value.includes(item.v),
    }))
  })

  /** 已选参数 ID 列表 */
  const selectedParamIds = ref<string[]>([])

  /** 已选参数配置列表 */
  const selectedParamConfigs = ref<SelectedParamConfig[]>([])

  /** 已选参数总数 */
  const selectedParamCunt = computed(() => selectedParamIds.value.length)

  /** 遥测参数总数 */
  const paramCunt = computed(() =>
    satelliteParamList.value.reduce(
      (total, item) => total + (item.c?.length || 0),
      0
    )
  )

  /** 根据 paramId 从遥测包中查找原始 PackParam */
  const findPackParamById = (paramId: string): PackParam | null => {
    for (const pack of satelliteParamList.value) {
      const found = pack.c.find((item) => item.v === paramId)
      if (found) return found
    }
    return null
  }

  /** 创建默认配置行（携带所属包信息） */
  const createDefaultConfig = (
    param: PackParam,
    packId?: string,
    packName?: string
  ): SelectedParamConfig => {
    const paraCode = param.l.split('_')[0]
    const paraName = param.l
    return {
      paramId: param.v,
      paraName,
      paraCode,
      totalType: 1,
      min: '',
      max: '',
      stateOption: null,
      packageId: packId || param.k || '',
      packageName: packName || param.p || '',
      paramList: [],
    }
  }

  /** 切换遥测包 */
  const switchPackage = (pack: ParamAssignInfo) => {
    if (isParamSearchMode.value) return
    currentPackage.value = {
      ...pack,
      c: pack.c.map((item: PackParam) => ({
        ...item,
        checked: selectedParamIds.value.includes(item.v),
      })),
    }
  }

  /** 全选/取消全选某个包 */
  const togglePackageAll = (pack: ParamAssignInfo, checked: boolean) => {
    if (checked) {
      const newIds = pack.c
        .map((item: PackParam) => item.v)
        .filter((id) => !selectedParamIds.value.includes(id))
      selectedParamIds.value = [...selectedParamIds.value, ...newIds]

      // 为新增参数创建配置（携带包信息）
      const newConfigs = pack.c
        .filter(
          (item: PackParam) =>
            !selectedParamConfigs.value.some((c) => c.paramId === item.v)
        )
        .map((item: PackParam) => createDefaultConfig(item, pack.v, pack.l))
      selectedParamConfigs.value = [
        ...selectedParamConfigs.value,
        ...newConfigs,
      ]
    } else {
      const packIds = pack.c.map((item: PackParam) => item.v)
      selectedParamIds.value = selectedParamIds.value.filter(
        (id) => !packIds.includes(id)
      )
      selectedParamConfigs.value = selectedParamConfigs.value.filter(
        (c) => !packIds.includes(c.paramId)
      )
    }

    // 更新包的 checked 状态
    nextTick(() => {
      if (currentPackage.value && currentPackage.value.v === pack.v) {
        currentPackage.value = {
          ...currentPackage.value,
          checked,
          c: currentPackage.value.c.map((item: PackParam) => ({
            ...item,
            checked,
          })),
        }
      }
    })
  }

  /** 选中/取消单个参数 */
  const toggleParam = (
    param: PackParam & { checked?: boolean },
    checked: boolean
  ) => {
    if (checked) {
      if (!selectedParamIds.value.includes(param.v)) {
        selectedParamIds.value.push(param.v)
        if (!selectedParamConfigs.value.some((c) => c.paramId === param.v)) {
          const packId =
            (param as PackParam & { packId?: string }).packId || param.k
          const packName =
            (param as PackParam & { packName?: string }).packName || param.p
          selectedParamConfigs.value.push(
            createDefaultConfig(param, packId, packName)
          )
        }
      }
    } else {
      selectedParamIds.value = selectedParamIds.value.filter(
        (id) => id !== param.v
      )
      selectedParamConfigs.value = selectedParamConfigs.value.filter(
        (c) => c.paramId !== param.v
      )
    }

    // 更新所属包的半选/全选状态
    nextTick(() => {
      const packId = param.k || (param as PackParam & { packId?: string }).packId
      const pack = satelliteParamList.value.find((p) => p.v === packId)
      if (!pack) return

      const packParamIds = pack.c.map((item: PackParam) => item.v)
      const selectedInPack = selectedParamIds.value.filter((id) =>
        packParamIds.includes(id)
      )
      pack.checked =
        selectedInPack.length === packParamIds.length && packParamIds.length > 0

      if (currentPackage.value?.v === pack.v) {
        currentPackage.value = {
          ...currentPackage.value,
          checked: pack.checked,
          c: currentPackage.value.c.map((item: PackParam) => ({
            ...item,
            checked: selectedParamIds.value.includes(item.v),
          })),
        }
      }
    })
  }

  /** 从已选列表中移除参数 */
  const removeSelectedParam = (paramId: string) => {
    selectedParamIds.value = selectedParamIds.value.filter(
      (id) => id !== paramId
    )
    selectedParamConfigs.value = selectedParamConfigs.value.filter(
      (c) => c.paramId !== paramId
    )

    // 同步更新当前包中该参数的 checked 状态
    nextTick(() => {
      if (!currentPackage.value) return
      currentPackage.value = {
        ...currentPackage.value,
        c: currentPackage.value.c.map((item: PackParam) => ({
          ...item,
          checked: selectedParamIds.value.includes(item.v),
        })),
      }
    })
  }

  /** 清空所有已选参数 */
  const clearAllSelected = () => {
    selectedParamIds.value = []
    selectedParamConfigs.value = []

    // 重置所有包的 checked 状态
    nextTick(() => {
      satelliteParamList.value = satelliteParamList.value.map((pack) => ({
        ...pack,
        checked: false,
      }))
      if (currentPackage.value) {
        currentPackage.value = {
          ...currentPackage.value,
          checked: false,
          c: currentPackage.value.c.map((item: PackParam) => ({
            ...item,
            checked: false,
          })),
        }
      }
    })
  }

  /** 为某主参数添加关联参数 */
  const addRelatedParams = (
    rowParamId: string,
    params: RelatedParamConfig[]
  ) => {
    const row = selectedParamConfigs.value.find((c) => c.paramId === rowParamId)
    if (row) {
      row.paramList = [...row.paramList, ...params]
    }
  }

  /** 为某主参数设置关联参数（替换） */
  const setRelatedParams = (
    rowParamId: string,
    params: RelatedParamConfig[]
  ) => {
    const row = selectedParamConfigs.value.find((c) => c.paramId === rowParamId)
    if (row) {
      row.paramList = params
    }
  }

  /** 移除某主参数的关联参数 */
  const removeRelatedParam = (rowParamId: string, relatedParamId: string) => {
    const row = selectedParamConfigs.value.find((c) => c.paramId === rowParamId)
    if (row) {
      row.paramList = row.paramList.filter((p) => p.paramId !== relatedParamId)
    }
  }

  /** 搜索时若当前包不在过滤结果中，自动切到第一个匹配包 */
  watch(
    [filteredSatelliteParamList, packageSearchText],
    () => {
      const kw = packageSearchText.value.trim()
      if (!kw) return
      const list = filteredSatelliteParamList.value
      const cur = currentPackage.value
      if (!list.length) return
      if (!cur || !list.some((p) => p.v === cur.v)) {
        switchPackage(list[0])
      }
    },
    { flush: 'post' }
  )

  return {
    satelliteParamList,
    filteredSatelliteParamList,
    displayPackageList,
    isParamSearchMode,
    currentPackage,
    paramList,
    packageSearchText,
    paramSearchText,
    selectedParamIds,
    selectedParamConfigs,
    selectedParamCunt,
    paramCunt,
    findPackParamById,
    switchPackage,
    togglePackageAll,
    toggleParam,
    removeSelectedParam,
    clearAllSelected,
    addRelatedParams,
    setRelatedParams,
    removeRelatedParam,
  }
}
