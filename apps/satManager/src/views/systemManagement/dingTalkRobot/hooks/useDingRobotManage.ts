import { ref } from 'vue'

import { ElMessage, ElMessageBox } from 'element-plus'

import type {
  DingBootVo,
  QueryDingBootDTO,
  SaveDingBootDTO,
} from '@/api/generated/sat-information'
import { dingRobotApi, satelliteApi } from '@/utils/generatedRequest'

export function useDingRobotManage() {
  const loading = ref(false)
  const tableData = ref<DingBootVo[]>([])
  const satelliteList = ref<any[]>([])
  const msgTypeList = ref<any[]>([])

  // 获取卫星列表
  const getSatelliteList = async () => {
    try {
      const response = await satelliteApi.satelliteControllerList({})
      if (response.data.status && response.data.info) {
        satelliteList.value = response.data.info || []
      }
    } catch (error) {
      console.error(error)
    }
  }

  // 获取消息类型列表
  const getMsgTypeList = async () => {
    try {
      const response = await dingRobotApi.dingRobotControllerMsgTypeList()
      if (response.data.status && response.data.info) {
        msgTypeList.value = response.data.info || []
      }
    } catch (error) {
      console.error(error)
    }
  }

  // 获取钉钉机器人列表
  const getData = async (query: QueryDingBootDTO) => {
    loading.value = true
    try {
      const response = await dingRobotApi.dingRobotControllerList(query)
      if (response.data.status && response.data.info) {
        tableData.value = response.data.info
      }
    } catch (error) {
      console.error(error)
    } finally {
      loading.value = false
    }
  }

  // 删除钉钉机器人
  const deleteDingRobot = async (row: DingBootVo) => {
    try {
      await ElMessageBox.confirm(
        `此操作将删除【${row.name}】钉钉机器人，是否继续?`,
        '提示',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
        }
      )

      const response = await dingRobotApi.dingRobotControllerRemove(row.id!)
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

  // 批量删除钉钉机器人
  const deleteDingRobotList = async (dataIds: string[]) => {
    try {
      await ElMessageBox.confirm(
        `此操作将删除 ${dataIds.length} 个钉钉机器人配置，是否继续?`,
        '提示',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
        }
      )

      let successCount = 0
      for (const dataId of dataIds) {
        const response = await dingRobotApi.dingRobotControllerRemove(dataId)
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

  // 保存或更新钉钉机器人
  const saveDingRobot = async (data: SaveDingBootDTO) => {
    try {
      const response = await dingRobotApi.dingRobotControllerSave(data)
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

  return {
    loading,
    tableData,
    satelliteList,
    msgTypeList,
    getSatelliteList,
    getMsgTypeList,
    getData,
    deleteDingRobot,
    deleteDingRobotList,
    saveDingRobot,
  }
}
