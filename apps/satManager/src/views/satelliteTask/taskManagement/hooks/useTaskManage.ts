import { useAppStore, useUserStore } from '@common/store'
import dayjs from 'dayjs'

import { onMounted, ref, watch } from 'vue'

import { ElMessage, ElMessageBox } from 'element-plus'

import { QueryTelemetryPlanVOMissionTypeEnum } from '@/api/generated/sat-basic/models/query-telemetry-plan-vo'
import { useTaskManageStore } from '@/store'
import { dataTransmissionTaskApi } from '@/utils/generatedRequest'
import { imagingTaskApi } from '@/utils/generatedRequest'
import {
  instructionApi,
  stationApi,
  taskPlanApi,
  telemetryPlanApi,
} from '@/utils/generatedRequest'

const appStore = useAppStore()
const taskManageStore = useTaskManageStore()

export const shortcuts = ref([
  {
    text: '最近7天',
    value: [dayjs().subtract(7, 'day').toISOString(), dayjs().toISOString()],
  },
  {
    text: '最近1个月',
    value: [dayjs().subtract(1, 'month').toISOString(), dayjs().toISOString()],
  },
  {
    text: '最近3个月',
    value: [dayjs().subtract(3, 'month').toISOString(), dayjs().toISOString()],
  },
  {
    text: '最近半年',
    value: [dayjs().subtract(6, 'month').toISOString(), dayjs().toISOString()],
  },
])

export const pageSizeOptions = ref([10, 20, 50, 100])

let timer: null | number = null
export function useTaskManage() {
  const loading = ref(false)
  const tableData = ref<any[]>([])
  const satelliteList = ref<any[]>([])

  // 分页参数Map
  const pageParamMap: Record<number, { current: number; size: number }> = {
    1: {
      current: 1,
      size: 10,
    },
    2: {
      current: 1,
      size: 10,
    },
    3: {
      current: 1,
      size: 10,
    },
  }

  // Search params
  const searchQuery = ref({
    satelliteId: '',
    taskType: 1 as number, // 1=测控任务, 2=数传任务, 3=成像任务
    timeRange: [
      dayjs().subtract(30, 'day').format('YYYY-MM-DD HH:mm:ss'),
      dayjs().subtract(-1, 'day').format('YYYY-MM-DD HH:mm:ss'),
    ] as string[],
    page: {
      current: pageParamMap[1].current,
      size: pageParamMap[1].size,
      total: 0,
    },
  })

  const getData = async () => {
    if (timer) {
      clearTimeout(timer)
    }
    timer = setTimeout(async () => {
      if (!appStore.satellite?.id || !searchQuery.value.timeRange.length) return
      loading.value = true
      try {
        const { taskType, timeRange } = searchQuery.value
        const satelliteId = appStore.satellite?.id

        pageParamMap[taskType || 1].current = searchQuery.value.page.current
        pageParamMap[taskType || 1].size = searchQuery.value.page.size

        let res

        switch (taskType) {
          case 1: // 测控任务
            // 地面站信息
            getStationList('测控')
            // res = await satelliteStationApi.telemetryPlanControllerListPaging({
            //   telemetryPlan: {
            //     satelliteId,
            //   },
            //   page: {
            //     current: 1,
            //     size: 100,
            //   },
            // })

            res = (await taskPlanApi.taskPlanControllerListPage({
              satelliteIds: [satelliteId || ''],
              startTime: timeRange[0],
              endTime: timeRange[1],
              page: {
                current: String(searchQuery.value.page.current),
                size: String(searchQuery.value.page.size),
              },
              missionType: QueryTelemetryPlanVOMissionTypeEnum.TELEMETRY_PLAN,
            })) as any
            break
          case 2: // 数传任务
            getStationList('数传')

            res =
              await dataTransmissionTaskApi.dataTransmissionTaskControllerListPaging(
                {
                  dataTransmissionTask: {
                    satelliteId,
                    scheduledEndTime: timeRange[1],
                    scheduledStartTime: timeRange[0],
                  },
                  page: {
                    current: String(searchQuery.value.page.current),
                    size: String(searchQuery.value.page.size),
                  },
                }
              )
            break
          case 3: // 成像任务
            res = await imagingTaskApi.imagingTaskControllerListPaging({
              imagingTask: {
                satelliteId,
                scheduledEndTime: timeRange[1],
                scheduledStartTime: timeRange[0],
              },
              page: {
                current: String(searchQuery.value.page.current),
                size: String(searchQuery.value.page.size),
              },
            })
            break
        }

        if (res?.data?.status) {
          // @ts-ignore
          // 直接赋值新数组，由于表格已配置 row-key，Vue 会进行高效的 diff 更新
          tableData.value = res.data.info?.records || []
          searchQuery.value.page.total = res.data.info?.total || 0
        } else {
          // 如果请求失败，清空数据
          tableData.value = []
        }
      } catch (error) {
        console.error('Failed to load data', error)
        ElMessage.error('获取数据失败')
        tableData.value = []
      } finally {
        loading.value = false
      }
    }, 30)
  }

  watch(
    [
      () => appStore.satellite?.id,
      () => searchQuery.value.taskType,
      () => searchQuery.value.timeRange,
      () => searchQuery.value.page.current,
      () => searchQuery.value.page.size,
    ],
    () => {
      getData()
    }
  )

  const deleteItem = async (row: any) => {
    try {
      await ElMessageBox.confirm('是否确认删除?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      })

      let res
      const { taskType } = searchQuery.value

      switch (taskType) {
        case 1: // 测控任务
          res = await telemetryPlanApi.telemetryPlanControllerBatchRemove({
            dataIds: [row.id],
            satelliteId: appStore.satellite?.id || '',
          })
          break
        case 2: // 数传任务
          res =
            await dataTransmissionTaskApi.dataTransmissionTaskControllerDelete(
              row.id || ''
            )
          break
        case 3: // 成像任务
          res = await imagingTaskApi.imagingTaskControllerDelete(row.id || '')
          break
      }

      if (res?.data?.status) {
        ElMessage.success('删除成功')
        getData()
      }
    } catch (e) {
      // Cancelled or error
      console.error('Failed to delete item', e)
    }
  }

  // 获取运管人员
  const getCaretakerList = async () => {
    const res = await instructionApi.instructionControllerYgUser()
    if (res?.data?.status) {
      taskManageStore.setCaretakerList(res.data.info || [])
    }
  }

  // 获取地面站列表
  const getStationList = async (type: '测控' | '数传' | '成像' | '' = '') => {
    if (!appStore.satellite?.id)
      return setTimeout(() => {
        getStationList(type)
      }, 300)

    const res = await stationApi.stationControllerSelectList({
      functions: type,
      satelliteIds: [appStore.satellite?.id || '测控'],
    })

    if (res?.data?.status) {
      taskManageStore.setStationList(res.data.info || [])
    }
  }

  return {
    loading,
    tableData,
    satelliteList,
    searchQuery,
    pageParamMap,
    getData,
    deleteItem,
    getCaretakerList,
    getStationList,
  }
}
