import { ref } from 'vue'

import { ElMessage, ElMessageBox } from 'element-plus'

import type { BSatelliteExt } from '@/api/generated/sat-basic'
import { satelliteExtApi } from '@/utils/generatedRequest'

export function useSatelliteExtManage() {
  const loading = ref(false)
  const tableData = ref<BSatelliteExt[]>([])

  // 获取卫星扩展配置列表
  const getData = async (query?: Partial<BSatelliteExt>) => {
    loading.value = true
    try {
      const response =
        await satelliteExtApi.bSatelliteExtControllerList(query)
      if (response.data.status && response.data.info) {
        tableData.value = response.data.info
      }
    } catch (error) {
      console.error(error)
    } finally {
      loading.value = false
    }
  }

  // 根据 ID 查询卫星扩展配置详情
  const getSatelliteExtById = async (id: string): Promise<BSatelliteExt | null> => {
    try {
      const response =
        await satelliteExtApi.bSatelliteExtControllerGetById(id)
      if (response.data.status && response.data.info) {
        return response.data.info
      }
      return null
    } catch (error) {
      console.error(error)
      return null
    }
  }

  // 删除卫星扩展配置
  const deleteSatelliteExt = async (row: BSatelliteExt) => {
    try {
      await ElMessageBox.confirm(
        `此操作将删除该卫星扩展配置，是否继续?`,
        '提示',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
        }
      )

      const response = await satelliteExtApi.bSatelliteExtControllerDelete(
        row.id!
      )
      if (response.data.status) {
        ElMessage.success('删除成功')
        return true
      } else {
        return false
      }
    } catch (error: any) {
      if (error !== 'cancel') {
        console.error(error)
      }
      return false
    }
  }

  // 批量删除卫星扩展配置
  const deleteSatelliteExtList = async (dataIds: string[]) => {
    try {
      await ElMessageBox.confirm(
        `此操作将删除 ${dataIds.length} 个卫星扩展配置，是否继续?`,
        '提示',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
        }
      )

      let successCount = 0
      for (const dataId of dataIds) {
        const response =
          await satelliteExtApi.bSatelliteExtControllerDelete(dataId)
        if (response.data.status) {
          successCount++
        }
      }

      if (successCount === dataIds.length) {
        ElMessage.success('全部删除成功')
        return true
      } else {
        ElMessage.warning(
          `成功删除 ${successCount} 个，失败 ${dataIds.length - successCount} 个`
        )
        return false
      }
    } catch (error: any) {
      return false
    }
  }

  // 保存卫星扩展配置
  const saveSatelliteExt = async (data: BSatelliteExt) => {
    try {
      const response = await satelliteExtApi.bSatelliteExtControllerSave(data)
      if (response.data.status) {
        ElMessage.success('保存成功')
        return true
      } else {
        return false
      }
    } catch (error) {
      console.error(error)
      return false
    }
  }

  // 更新卫星扩展配置
  const updateSatelliteExt = async (data: BSatelliteExt) => {
    try {
      const response =
        await satelliteExtApi.bSatelliteExtControllerUpdate(data)
      if (response.data.status) {
        ElMessage.success('更新成功')
        return true
      } else {
        return false
      }
    } catch (error) {
      console.error(error)
      return false
    }
  }

  return {
    loading,
    tableData,
    getData,
    getSatelliteExtById,
    deleteSatelliteExt,
    deleteSatelliteExtList,
    saveSatelliteExt,
    updateSatelliteExt,
  }
}
