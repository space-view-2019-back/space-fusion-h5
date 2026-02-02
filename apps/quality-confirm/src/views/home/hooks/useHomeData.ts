import { useThemeStore } from '@common/store'
import {
  getModelImplementationStatisticsApi,
  getModelStatisticsApi,
  getOnlineModelStatisticsApi,
  getPendingInspectionStatisticsApi,
  ModelImplementationStatisticsResponse,
  ModelStatisticsResponse,
  OnlineModelStatisticsResponse,
  PendingInspectionStatisticsResponse,
} from '@quality/api/wave/dashboard'
import { getAllModelListApi } from '@quality/api/wave/mode'
import Bus from '@quality/utils/eventbus'

import { computed, onBeforeUnmount, ref } from 'vue'

export function useHomeData() {
  const themeStore = useThemeStore()
  const checkData = ref<PendingInspectionStatisticsResponse[]>([])
  const implementData = ref<ModelImplementationStatisticsResponse[]>([])
  const pieData = ref<OnlineModelStatisticsResponse>({
    voList: [],
    totalTableCount: '',
  })
  const barData = ref<ModelStatisticsResponse[]>([])
  const treeData = ref<any[]>([])

  // 主题颜色配置
  const themeColors = computed(() => {
    const isDark = themeStore.theme === 'dark'

    return {
      // 基础颜色
      primary: isDark ? '#409EFF' : '#409EFF',
      success: isDark ? '#5bb1a6' : '#67C23A',
      warning: isDark ? '#e0b83e' : '#E6A23C',
      danger: isDark ? '#f56c6c' : '#F56C6C',
      info: isDark ? '#a0cfff' : '#8A2BE2', // 紫色替代灰色
    }
  })

  // 获取所有型号列表
  const getAllModelList = async () => {
    const res = await getAllModelListApi()
    if (res.status) {
      treeData.value = res.info.map((item: any) => ({
        id: item.id,
        label: item.modelName,
        children: item.children,
      }))
    }
  }

  // 获取首页数据
  const fetchHomeData = () => {
    // 模拟树形数据
    // treeData.value = [
    //   {
    //     id: '1',
    //     label: '型号',
    //     children: [
    //       {
    //         id: '1-1',
    //         label: '总体设计部',
    //         children: [
    //           { id: '1-1-1', label: '神舟十四载人飞船' },
    //           { id: '1-1-2', label: '神舟十五载人飞船' },
    //         ],
    //       },
    //       {
    //         id: '1-2',
    //         label: '通信与导航卫星总体部',
    //         children: [{ id: '1-2-1', label: '某通信卫星' }],
    //       },
    //       {
    //         id: '1-3',
    //         label: '遥感卫星总体部',
    //         children: [{ id: '1-3-1', label: '某遥感卫星' }],
    //       },
    //       { id: '1-4', label: '航天东方红' },
    //       { id: '1-5', label: '深圳东方红' },
    //       { id: '1-6', label: '五院航天器供配电技术中心' },
    //       { id: '1-7', label: '测试' },
    //     ],
    //   },
    // ]

    // 获取所有型号列表
    getAllModelList()

    // 模拟饼图数据
    // const colors = themeColors.value
    // pieData.value = [
    //   { value: 40, name: '总体设计部', itemStyle: { color: colors.primary } },
    //   {
    //     value: 30,
    //     name: '通信与导航卫星总体部',
    //     itemStyle: { color: colors.success },
    //   },
    //   {
    //     value: 20,
    //     name: '遥感卫星总体部',
    //     itemStyle: { color: colors.warning },
    //   },
    //   { value: 15, name: '深圳东方红', itemStyle: { color: colors.danger } },
    //   { value: 19, name: '航天东方红', itemStyle: { color: colors.info } },
    // ]

    // 模拟柱状图数据
    barData.value = {
      categories: [
        '总体设计部',
        '通信与导航卫星总体部',
        '遥感卫星总体部',
        '航天东方红',
        '深圳东方红',
        '五院航天器供配电技术中心',
      ],
      planning: [13, 1, 7, 11, 2, 1], // 策划中
      collecting: [31, 5, 22, 21, 0, 5], // 采集中
      completed: [28, 11, 6, 13, 0, 0], // 已完成
    }

    // 模拟待检查数据
    checkData.value = Array.from({ length: 5 }).map((_, index) => ({
      id: index + 1,
      status: '采集中',
      modelName: `神舟${10 + index}号载人飞船`,
      type: '质量确认',
      count: Math.floor(Math.random() * 10),
    }))

    // 模拟型号实施情况统计数据
    implementData.value = Array.from({ length: 10 }).map((_, index) => ({
      id: index + 1,
      status: '已完成',
      modelName: `神舟${14 + index}号载人飞船`,
      confirmTable: '9/9',
      recordTable: '211/211',
    }))
  }

  Bus.$on('node-click', (row: any) => {
    console.log(row)

    getOnlineModelStatistics(row.id)
    getModelStatistics(row.id)
    getPendingInspectionStatistics(row.id)
    getModelImplementationStatistics(row.id)
  })

  onBeforeUnmount(() => {
    Bus.$off('node-click')
  })

  // 获取型号情况统计
  const getModelStatistics = async (modelId: string) => {
    const res = await getModelStatisticsApi(modelId)
    if (res.status) {
      barData.value = res.info
    }
  }

  // 获取线上型号情况统计
  const getOnlineModelStatistics = async (modelId: string) => {
    const res = await getOnlineModelStatisticsApi(modelId)
    if (res.status) {
      pieData.value = res.info
    }
  }

  // 获取待检查统计
  const getPendingInspectionStatistics = async (modelId: string) => {
    const res = await getPendingInspectionStatisticsApi(modelId)
    if (res.status) {
      checkData.value = res.info
    }
  }

  // 获取型号实施情况统计
  const getModelImplementationStatistics = async (modelId: string) => {
    const res = await getModelImplementationStatisticsApi(modelId)
    if (res.status) {
      implementData.value = res.info
      console.log('implementData.value', implementData.value)
    }
  }

  return {
    checkData,
    implementData,
    pieData,
    barData,
    treeData,
    fetchHomeData,
  }
}
