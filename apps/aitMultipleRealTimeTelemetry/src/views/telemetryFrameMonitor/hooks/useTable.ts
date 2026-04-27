import { inject, provide, ref } from 'vue'

import { generateMockFrameResponse, getDefaultMockData } from './mockData'

// provide/inject key
const FRAME_TABLE_KEY = Symbol('frameTable')

/**
 * 后端数据接口类型
 * data 支持两种格式：
 * 1. 对象数组：[{W0: '75', W1: '00', ...}, ...]
 * 2. 二维数组：[['75', '00', '4C', ...], ['76', '01', '4D', ...], ...]
 */
export interface FrameMonitorResponse {
  title: string[] // 动态列标题：['W0', 'W1', 'W2', ...]
  data: Record<string, any>[] | any[][] // 数据行
}

/**
 * 动态列配置类型
 */
export interface DynamicColumn {
  field: string
  title: string
  width: number
}

/**
 * 创建表格 hook 实例
 */
const createFrameTableHook = () => {
  // 表格容器引用
  const tableContainerRef = ref<HTMLElement>()
  const tableRef = ref()

  // 使用静态高度，避免 useElementSize 频繁触发响应式更新
  const tableHeight = ref(0)

  // 动态列配置（根据后端返回的 title 动态生成）
  const dynamicColumns = ref<DynamicColumn[]>([])

  // 表格数据
  const tableData = ref<any[]>([])

  // 手动计算表格高度（仅在需要时调用）
  const recalculateTable = () => {
    if (tableContainerRef.value) {
      tableHeight.value = tableContainerRef.value.clientHeight
    }
    // 同时刷新表格布局
    if (tableRef.value) {
      tableRef.value.recalculate()
    }
  }

  // 处理后端返回数据，动态生成列和数据
  const handleFrameData = (response: FrameMonitorResponse) => {
    // 根据标题动态生成列配置
    dynamicColumns.value = response.title.map((title) => ({
      field: title,
      title: title,
      width: 80,
    }))

    // 判断数据格式并转换
    let processedData: Record<string, any>[]

    if (Array.isArray(response.data) && response.data.length > 0) {
      const firstItem = response.data[0]

      // 判断是否为二维数组
      if (Array.isArray(firstItem)) {
        // 二维数组转对象数组
        processedData = (response.data as any[][]).map((row, rowIndex) => {
          const obj: Record<string, any> = {}
          response.title.forEach((key, index) => {
            obj[key] = row[index] ?? ''
          })
          // 添加时间戳和状态
          obj.timestamp = new Date(
            Date.now() - rowIndex * 1000
          ).toLocaleString()
          obj.frameStatus = Math.random() > 0.05 ? '正常' : '异常'
          return obj
        })
      } else {
        // 已是对象数组，添加时间戳和状态
        processedData = (response.data as Record<string, any>[]).map(
          (row, rowIndex) => ({
            timestamp: new Date(Date.now() - rowIndex * 1000).toLocaleString(),
            frameStatus: Math.random() > 0.05 ? '正常' : '异常',
            ...row,
          })
        )
      }
    } else {
      processedData = []
    }

    tableData.value = processedData
  }

  // 数据获取方法（实际项目中替换为真实 API 调用）
  const fetchFrameData = async (rowCount?: number, columnCount?: number) => {
    // 使用 mock 数据
    const mockResponse =
      rowCount || columnCount
        ? generateMockFrameResponse(rowCount || 50, columnCount || 16)
        : getDefaultMockData()

    handleFrameData(mockResponse)
  }

  // 初始化（与遥测帧监视页中「多窗口 + 内嵌表」联调，默认不预拉取 mock）
  const initTable = () => {
    setTimeout(() => {
      recalculateTable()
    }, 100)
  }

  return {
    // 状态
    tableContainerRef,
    tableRef,
    tableHeight,
    dynamicColumns,
    tableData,

    // 方法
    handleFrameData,
    fetchFrameData,
    initTable,
    recalculateTable,
  }
}

/**
 * 提供表格 hook（在父组件中调用）
 */
export const provideFrameTable = () => {
  const hook = createFrameTableHook()
  provide(FRAME_TABLE_KEY, hook)
  return hook
}

/**
 * 注入表格 hook（在子组件中调用）
 */
export const useFrameTable = () => {
  const hook = inject<ReturnType<typeof createFrameTableHook>>(FRAME_TABLE_KEY)
  if (!hook) {
    throw new Error('useFrameTable must be used after provideFrameTable')
  }
  return hook
}
