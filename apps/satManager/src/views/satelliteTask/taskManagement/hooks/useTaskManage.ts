import { useAppStore, useUserStore } from '@common/store'

import { onMounted, ref, watch } from 'vue'

import { ElMessage, ElMessageBox } from 'element-plus'

import { dataTransmissionTaskApi } from '@/utils/generatedRequest'
import { imagingTaskApi } from '@/utils/generatedRequest'
import { satelliteStationApi, telemetryPlanApi } from '@/utils/generatedRequest'

const appStore = useAppStore()
const userStore = useUserStore()

export function useTaskManage() {
  const loading = ref(false)
  const tableData = ref<any[]>([])
  const satelliteList = ref<any[]>([])

  // Search params
  const searchQuery = ref({
    satelliteId: '',
    taskType: 1 as number, // 1=测控任务, 2=数传任务, 3=成像任务
  })

  const getData = async () => {
    if (!appStore.satellite?.id) return
    loading.value = true
    tableData.value = []
    try {
      const { taskType } = searchQuery.value
      const satelliteId = appStore.satellite?.id
      let res

      switch (taskType) {
        case 1: // 测控任务
          res =
            await satelliteStationApi.satelliteStationControllerGetStationBySatelliteIdAndFunction(
              satelliteId,
              '测控'
            )
          // res = await satelliteStationApi.telemetryPlanControllerListPaging({
          //   telemetryPlan: {
          //     satelliteId,
          //   },
          //   page: {
          //     current: 1,
          //     size: 100,
          //   },
          // })
          break
        case 2: // 数传任务
          res =
            await dataTransmissionTaskApi.dataTransmissionTaskControllerListPaging(
              {
                dataTransmissionTask: {
                  satelliteId,
                },
                page: {
                  current: 1,
                  size: 100,
                },
              }
            )
          break
        case 3: // 成像任务
          res = await imagingTaskApi.imagingTaskControllerListPaging({
            imagingTask: {
              satelliteId,
            },
            page: {
              current: 1,
              size: 100,
            },
          })
          break
      }

      if (res?.data?.status) {
        tableData.value = res.data.data?.records || []
      }
    } catch (error) {
      console.error('Failed to load data', error)
      ElMessage.error('获取数据失败')
    } finally {
      loading.value = false
    }
  }

  watch([() => appStore.satellite], () => {
    getData()
  })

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
            ids: [row.id],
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

  return {
    loading,
    tableData,
    satelliteList,
    searchQuery,
    getData,
    deleteItem,
  }
}
