import { reactive, ref } from 'vue'

import {
  compareTimeOnly,
  duration,
  formatByDefault,
  getStartOfDay,
  plusDay,
} from '@/utils/dateUtils'

export const tableOptions = [
  {
    label: '星上时间',
    key: '星上时间',
  },
  {
    label: '入库时间',
    key: '入库时间',
  },
  {
    label: '工程值',
    key: '工程值',
  },
  {
    label: '源码值',
    key: '源码值',
  },
]

export const useTablePage = () => {
  const tablePage = ref<{
    total: number
    currentPage: number
    pageCount: number
    totalResult: number
    pageSize: number
    pageSizes: { label: string; value: number }[]
  }>({
    // 全部
    total: 0,
    currentPage: 1,
    pageCount: 0,
    totalResult: 0,
    pageSize: 1,
    pageSizes: [
      { label: '1天/页', value: 1 },
      { label: '2天/页', value: 2 },
    ],
  })

  /**
   * 计算总页数
   */
  const computePageCount = (timeRange: string[]) => {
    /* 如果是00:00:00开始的，天数 */
    const days = duration(timeRange[0], timeRange[1], 'days', true)
    if (Number.isInteger(days)) {
      /* 如果是整数天 */
      if (timeRange[1].includes('00:00:00')) {
        tablePage.value.pageCount = days
      } else {
        tablePage.value.pageCount = days + 1
      }
    } else {
      /* 如果是非整数天 */
      if (timeRange[1].includes('00:00:00')) {
        tablePage.value.pageCount = Math.floor(days) + 1
      } else if (compareTimeOnly(timeRange[0], timeRange[1])) {
        /* 开始日期的时间早于结束日期的时间 */
        tablePage.value.pageCount = Math.floor(days) + 1
      } else if (!compareTimeOnly(timeRange[0], timeRange[1])) {
        /* 开始日期的时间晚于结束日期的时间 */
        tablePage.value.pageCount = Math.floor(days) + 2
      }
    }

    console.log(tablePage.value.pageCount, '--tablePage.value.pageCount--')
  }

  /**
   * 根据页码计算当前需要查询的时间范围
   */
  const computeTimeRangeByPage = (timeRange: string[]) => {
    const current = tablePage.value.currentPage
    /* 根据当前页数计算时间 */
    let startDate = null
    let endDate = null
    const searchStartDate = new Date(timeRange[0])
    const searchEndDate = new Date(timeRange[1])
    const size = tablePage.value.pageSize
    tablePage.value.currentPage = current
    const pageCount = Math.ceil(
      tablePage.value.pageCount / tablePage.value.pageSize
    )

    /* 获取总天数 */
    if (current === 1) {
      /* 如果当前为第一页 */
      startDate = searchStartDate

      endDate = getStartOfDay(plusDay(startDate, size))
      if (searchEndDate.getTime() < endDate.getTime()) {
        /* 如果endTime晚于查询结束时间 */
        endDate = searchEndDate
      }
    } else if (current === pageCount) {
      /* 如果当前为最后一页 */
      const date = plusDay(searchStartDate, size * (current - 1))
      startDate = getStartOfDay(date)
      endDate = searchEndDate
    } else {
      /* 如果为中间页 */
      const date = plusDay(searchStartDate, size * (current - 1))
      startDate = getStartOfDay(date)
      endDate = plusDay(startDate, size)
    }
    return [formatByDefault(startDate), formatByDefault(endDate)]
  }

  return {
    tablePage,
    computePageCount,
    computeTimeRangeByPage,
  }
}

export const useTableOptions = () => {
  /**
   * 暂时内容
   */
  const tableOptions = [
    {
      label: '星上时间',
      key: '星上时间',
    },
    {
      label: '入库时间',
      key: '入库时间',
    },
    {
      label: '工程值',
      key: '工程值',
    },
    {
      label: '源码值',
      key: '源码值',
    },
  ]

  const searchQuery = reactive<{ showTypes: string[] }>({
    showTypes: ['星上时间', '工程值'],
  })

  const getParaValue = (rowData: any, param: any) => {
    const paramData = rowData[param.v]
    if (!paramData) {
      return '-'
    }

    let paraValue = ''
    const { showTypes } = searchQuery
    const { rawValue, paramValueDetail } = paramData
    if (showTypes.includes('工程值')) {
      paraValue = paramValueDetail
      if (showTypes.includes('源码值')) {
        paraValue += `(0x${rawValue})`
      }
    } else {
      if (showTypes.includes('源码值')) {
        paraValue += `0x${rawValue}`
      }
    }

    const errorFlagMap: { [key: number]: string } = {
      1: '阈值错误',
      2: '阈值错误',
      3: '阈值错误',
      4: '随时间变化错误',
      5: '随时间变化错误',
      6: '随时间变化错误',
      7: '关联计算错误',
    }
    const errorFlag = paramData.errorFlag
    if (errorFlag) {
      paraValue += `(${errorFlagMap[errorFlag]})`
    }
    return paraValue || '-'
  }

  /**
   * 为异常的参数工程值添加标识
   */
  const getParaValueStyle = (rowData: any, param: any) => {
    const paramId = param.v
    const paramData = rowData[paramId]
    if (!paramData) {
      return ''
    }
    const errorFlag = paramData.errorFlag
    const style = {
      whiteSpace: '',
      textAlign: '',
      color: '',
    }
    style.whiteSpace = 'pre-wrap'
    style.textAlign = param.l === '指令上注信息' ? 'left' : 'center'
    if (errorFlag) {
      style.color = 'rgba(255, 0, 0, 0.63)'
    }
    return style
  }
  return {
    searchQuery,
    getParaValue,
    tableOptions,
    getParaValueStyle,
  }
}
