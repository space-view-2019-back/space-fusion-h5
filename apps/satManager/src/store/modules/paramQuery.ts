import { ref } from 'vue'

import { defineStore } from 'pinia'

import type { authQueryListRES } from '@/api/sat-basic/authRange'
import { store } from '@/store'
import { randomWarmColor } from '@/utils/globalFunction'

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

  // 数据索引
  const dataIndex = ref(0)
  const setDataIndex = (index: number) => {
    dataIndex.value = index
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
    dataIndex,
    setDataIndex,
    tableExpand,
    setTableExpand,
    currentGroup,
    setCurrentGroup,
    configList,
    setConfigList,
    currentConfig,
    setCurrentConfig,
  }
})

export function useParamQueryHook() {
  return useParamQueryStore(store)
}
