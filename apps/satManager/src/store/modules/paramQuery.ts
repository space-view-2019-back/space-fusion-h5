import type { authQueryListRES } from '@common/api/sat-basic/authRange'

import { ref } from 'vue'

import { defineStore } from 'pinia'

import { store } from '@/store'

interface TabNode {
  label: string
  value: string
}

export const useParamQueryStore = defineStore('paramQuery', () => {
  const currentTab = ref<string>('参数查询')

  /**
   * 当前Tab页面
   */
  function setCurrentTab(tab: string) {
    currentTab.value = tab
  }

  /**
   * 当前配置列表
   */
  const currentConfig = ref<authQueryListRES>()
  const setCurrentConfig = (config: authQueryListRES | undefined) => {
    currentConfig.value = config
  }

  /**
   * 存放遥测帧标签下遥测包的Tabs
   */
  const packageList = ref<TabNode[]>([])
  const setPackageList = (list: TabNode[]) => {
    packageList.value = list
  }

  const showDataQueryType = ref<'table' | 'chart' | 'chartList' | 'interval'>(
    'table'
  )
  const setShowDataQueryType = (
    type: 'table' | 'chart' | 'chartList' | 'interval'
  ) => {
    showDataQueryType.value = type
    if (type == 'table') {
      tableExpand.value = true
    }
  }

  const contentHeight = ref(0)
  const setContentHeight = (height: number) => {
    contentHeight.value = height
  }

  // 内容宽度
  const contentWidth = ref(0)
  const setContentWidth = (width: number) => {
    contentWidth.value = width
  }

  // 显示 | 隐藏配置内容
  const showDataConfigContent = ref(true)
  const setShowDataConfigContent = () => {
    showDataConfigContent.value = !showDataConfigContent.value
  }

  // 图表表格展开
  const tableExpand = ref<boolean>(true)
  const setTableExpand = () => {
    tableExpand.value = !tableExpand.value
  }

  // 表格数据
  const tableData = ref<any[]>([])
  // 当前分组
  const currentGroup = ref<any>('全部')
  // 设置当前分组
  const setCurrentGroup = (group: any) => {
    currentGroup.value = group
  }

  const setTableData = (data: any) => {
    tableData.value = data
  }

  // 配置列表
  const configList = ref<authQueryListRES[]>([])
  const setConfigList = (list: authQueryListRES[]) => {
    configList.value = list
  }

  // 图表数据 Map，key 为参数 ID，value 为对应的数据数组
  const chartDataMap = ref<Map<string, any>>(new Map())
  
  // 设置图表数据
  const setChartDataMap = (dataMap: Record<string, any>) => {
    // 先清空原有数据
    chartDataMap.value.clear()
    // 设置新数据
    Object.entries(dataMap).forEach(([key, value]) => {
      chartDataMap.value.set(key, value)
    })
  }

  // 清空图表数据
  const clearChartDataMap = () => {
    chartDataMap.value.clear()
  }

  return {
    currentTab,
    setCurrentTab,
    packageList,
    setPackageList,
    showDataQueryType,
    setShowDataQueryType,
    contentHeight,
    setContentHeight,
    showDataConfigContent,
    setShowDataConfigContent,
    contentWidth,
    setContentWidth,
    tableData,
    setTableData,

    tableExpand,
    setTableExpand,
    currentGroup,
    setCurrentGroup,
    configList,
    setConfigList,
    currentConfig,
    setCurrentConfig,
    chartDataMap,
    setChartDataMap,
    clearChartDataMap,
  }
})

export function useParamQueryHook() {
  return useParamQueryStore(store)
}
