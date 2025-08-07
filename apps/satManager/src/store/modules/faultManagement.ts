import { ref, shallowRef } from 'vue'

import { defineStore } from 'pinia'

export const useFaultManagementStore = defineStore('faultManagement', () => {
  /* 抽屉开关状态 */
  const drawerVisible = ref(false)
  const filterText = ref('')
  const activeTab = ref('参数规则')
  /* 当前选择的包id */
  const currentPkgId = ref('')
  /* 只读状态 */
  const readonly = ref(false)
  /* 已配置规则表格类型筛选值 */
  const typeValue = ref('')
  /* 当前在第几步 */
  const currentStep = ref(1)
  /* 当前私有指令 */
  const currentPrivateIns = ref<any>({})
  /* 当前参数 */
  const currentParam = ref<any>({})
  /* 当前模式：create-新建、draft-草稿、modify-编辑 */
  const currentMode = ref('')
  /* 请求参数包的卫星id */
  const cacheSatelliteId = ref('')
  /* 卫星id和包映射 */
  const satIdPackageNameBParamsMaps = ref<any>('')
  /* 参数树 */
  const packageNameTree = ref<any[]>([])

  /* 用户可选列表key: mobile, label: nickname */
  const userOptions = ref<any[]>([])
  /* 主分支数据 */
  const flowMainData = ref<any>({})
  /* 是否存在保存但未提交的数据 */
  const hasFlowDataDraft = ref(false)
  /* key-指令类型 value-指令Arr 的Map */
  const insTypeInsListMap = ref<any>(null)
  /* 规则类型列表 */
  const ruleTypeList = ref<any>(null)
  /* 分类可选列表 */
  const categoryOptions = ref<any>(null)
  /* 类型编码和参数个数映射标 */
  const codeParamSizeMaps = ref<any>(null)

  const setDrawerVisible = (value: boolean) => {
    drawerVisible.value = value
  }
  const setFilterText = (value: string) => {
    filterText.value = value
  }
  const setActiveTab = (value: string) => {
    activeTab.value = value
  }
  const setCurrentPkgId = (value: string) => {
    currentPkgId.value = value
  }
  const setReadonly = (value: boolean) => {
    readonly.value = value
  }
  const setTypeValue = (value: string) => {
    typeValue.value = value
  }
  const setCurrentStep = (value: number) => {
    currentStep.value = value
  }
  const setCurrentPrivateIns = (value: any) => {
    currentPrivateIns.value = value
  }
  const setCurrentParam = (value: any) => {
    currentParam.value = value
  }
  const setCurrentMode = (value: string) => {
    currentMode.value = value
  }
  const setFlowMainData = (value: any) => {
    flowMainData.value = value
  }
  const setHasFlowDataDraft = (value: boolean) => {
    hasFlowDataDraft.value = value
  }
  const setCacheSatelliteId = (value: string) => {
    cacheSatelliteId.value = value
  }
  const setSatIdPackageNameBParamsMaps = (value: any) => {
    satIdPackageNameBParamsMaps.value = value
  }
  const setPackageNameTree = (value: any[]) => {
    packageNameTree.value = value
  }

  const setUserOptions = (value: any[]) => {
    userOptions.value = value
  }
  const setInsTypeInsListMap = (value: any) => {
    insTypeInsListMap.value = value
  }
  const setRuleTypeList = (value: any) => {
    ruleTypeList.value = value
  }
  const setCategoryOptions = (value: any) => {
    categoryOptions.value = value
  }
  const setCodeParamSizeMaps = (value: any) => {
    codeParamSizeMaps.value = value
  }

  const initData = () => {
    setCurrentStep(1)
  }

  const destroyData = () => {
    setFilterText('')
    setTypeValue('')
    setCurrentMode('')
    setCacheSatelliteId('')
    setPackageNameTree(null as any)
    setUserOptions([])
    setFlowMainData({})
    setSatIdPackageNameBParamsMaps(null)
    setInsTypeInsListMap(null)
    setRuleTypeList(null)
    setCategoryOptions(null)
    setCodeParamSizeMaps(null)
  }

  return {
    drawerVisible,
    filterText,
    activeTab,
    readonly,
    currentPkgId,
    typeValue,
    currentStep,
    currentPrivateIns,
    currentParam,
    currentMode,
    cacheSatelliteId,
    satIdPackageNameBParamsMaps,
    packageNameTree,
    userOptions,
    flowMainData,
    hasFlowDataDraft,
    insTypeInsListMap,
    ruleTypeList,
    categoryOptions,
    codeParamSizeMaps,
    setDrawerVisible,
    setFilterText,
    setActiveTab,
    setReadonly,
    setCurrentPkgId,
    setTypeValue,
    setCurrentStep,
    setCurrentPrivateIns,
    setCurrentParam,
    setCurrentMode,
    setFlowMainData,
    setHasFlowDataDraft,
    setCacheSatelliteId,
    setSatIdPackageNameBParamsMaps,
    setPackageNameTree,
    setUserOptions,
    setInsTypeInsListMap,
    setRuleTypeList,
    setCategoryOptions,
    setCodeParamSizeMaps,
    initData,
    destroyData,
  }
})
