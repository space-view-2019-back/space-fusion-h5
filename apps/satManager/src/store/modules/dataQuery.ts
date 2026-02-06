import { ref } from 'vue'

import { defineStore } from 'pinia'

import { store } from '@/store'

interface TabNode {
  label: string
  value: string
}

export const useDataQueryStore = defineStore('dataQuery', () => {
  const currentTab = ref<string>('参数查询')

  /**
   * 当前Tab页面
   */
  function setCurrentTab(tab: string) {
    currentTab.value = tab
  }

  /**
   * 存放遥测帧标签下遥测包的Tabs
   */
  const packageList = ref<TabNode[]>([])
  const setPackageList = (list: TabNode[]) => {
    packageList.value = list
  }

  const showDataQueryType = ref<'table' | 'chart' | 'chartList'>('table')
  const setShowDataQueryType = (type: 'table' | 'chart' | 'chartList') => {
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
  const currentGroup = ref<any>({
    label: '全部',
    value: '全部',
  })
  // 设置当前分组
  const setCurrentGroup = (group: any) => {
    currentGroup.value = group
  }

  function getRandomNum(min: number, max: number) {
    let result
    if (min <= max) {
      result = Math.floor(Math.random() * (max - min + 1) + min)
    } else {
      result = Math.floor(Math.random() * (min - max + 1) + max)
    }
    return result
  }
  // 随机生成暖色
  function randomWarmColor() {
    const r = getRandomNum(200, 230)
    const g = getRandomNum(0, 230)
    const b = getRandomNum(0, 200)
    return {
      r,
      g,
      b,
    }
  }
  const setTableData = () => {
    tableData.value = [
      {
        label: '全部',
        value: '全部',
      },
    ].map((item) => {
      return {
        ...item,
        tableData: [
          {
            id: 10001,
            name: 'Test1',
            role: 'Develop',
            sex: 'Man',
            age: 28,
            address: 'test abc',
            color: '',
            data: [220, 132, 101, 134, 90, 230, 210, 100],
          },
          {
            id: 10002,
            name: 'Test2',
            role: 'Test',
            sex: 'Women',
            age: 22,
            address: 'Guangzhou',
            color: '',
            data: [220, 182, 191, 234, 290, 330, 310, 100],
          },
          {
            id: 10003,
            name: 'Test3',
            role: 'PM',
            sex: 'Man',
            age: 32,
            address: 'Shanghai',
            color: '',
            data: [150, 232, 201, 154, 190, 330, 410, 100],
          },
          {
            id: 10004,
            name: 'Test4',
            role: 'Designer',
            sex: 'Women',
            age: 24,
            address: 'Shanghai',
            color: '',
            data: [320, 332, 301, 334, 390, 330, 320, 100],
          },
        ].map((item) => {
          const color = randomWarmColor()
          return {
            ...item,
            color,
            tableColor: '',
          }
        }),
      }
    })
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
    dataIndex,
    setDataIndex,
    tableExpand,
    setTableExpand,
    currentGroup,
    setCurrentGroup,
    chartDataMap,
    setChartDataMap,
    clearChartDataMap,
  }
})

export function useDataQueryStoreHook() {
  return useDataQueryStore(store)
}
