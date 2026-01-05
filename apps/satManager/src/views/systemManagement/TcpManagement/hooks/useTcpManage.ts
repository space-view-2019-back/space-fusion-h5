import { onBeforeUnmount, ref } from 'vue'

import { ElMessage, ElMessageBox } from 'element-plus'

import type {
  ProviderTcpDTO,
  ProviderTcpVo,
  QueryTcpListDTO,
} from '@/api/generated/sat-information'
// @ts-ignore
import StationModel from '@/api/sat-basic/StationModel'
import { satelliteApi, tcpServiceApi } from '@/utils/generatedRequest'

export function useTcpManage() {
  const loading = ref(false)
  const tableData = ref<ProviderTcpVo[]>([])
  const providerList = ref<any[]>([])
  const satelliteList = ref<any[]>([])

  // 定时器
  let timer: number | null = null
  let currentQuery: QueryTcpListDTO | null = null

  // 获取供应商列表
  const getProviderList = async () => {
    try {
      const res = await StationModel.getProviderList()
      if (res.status) {
        providerList.value = res.info || []
      }
    } catch (error) {
      console.error(error)
    }
  }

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

  // 获取 TCP 列表
  const getData = async (query: QueryTcpListDTO) => {
    currentQuery = query
    loading.value = true
    try {
      const response = await tcpServiceApi.tcpServiceControllerList(query)
      if (response.data.status && response.data.info) {
        tableData.value = response.data.info
      }
    } catch (error) {
      console.error(error)
    } finally {
      loading.value = false
    }
  }

  // 启动定时刷新
  const startAutoRefresh = (query: QueryTcpListDTO) => {
    // 先清除已存在的定时器
    stopAutoRefresh()

    // 设置定时器，每10秒刷新一次
    timer = window.setInterval(() => {
      if (currentQuery) {
        getData(currentQuery)
      }
    }, 10000)
  }

  // 停止定时刷新
  const stopAutoRefresh = () => {
    if (timer) {
      window.clearInterval(timer)
      timer = null
    }
  }

  // 组件销毁时清除定时器
  onBeforeUnmount(() => {
    stopAutoRefresh()
  })

  // 删除 TCP
  const deleteTcp = async (tcpId: string) => {
    try {
      await ElMessageBox.confirm('此操作将删除该 TCP 配置，是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      })

      const response = await tcpServiceApi.tcpServiceControllerRemove(tcpId)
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

  // 批量删除 TCP
  const deleteTcpList = async (tcpIds: string[]) => {
    try {
      await ElMessageBox.confirm(
        `此操作将删除 ${tcpIds.length} 个 TCP 配置，是否继续?`,
        '提示',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
        }
      )

      let successCount = 0
      for (const tcpId of tcpIds) {
        const response = await tcpServiceApi.tcpServiceControllerRemove(tcpId)
        if (response.data.status) {
          successCount++
        }
      }

      if (successCount === tcpIds.length) {
        ElMessage.success('全部删除成功')
        return true
      } else {
        ElMessage.warning(
          `成功删除 ${successCount} 个，失败 ${tcpIds.length - successCount} 个`
        )
        return false
      }
    } catch (error: any) {
      return false
    }
  }

  // 更新状态
  const updateStatus = async (tcpId: string, enable: boolean) => {
    try {
      const response = await tcpServiceApi.tcpServiceControllerOperateStatus({
        tcpId,
        enable,
      })
      if (response.data.status) {
        ElMessage.success(enable ? '启用成功' : '禁用成功')
        return true
      } else {
        return false
      }
    } catch (error) {
      return false
    }
  }

  // 批量启用
  const enableStatus = async (tcpIds: string[]) => {
    let successCount = 0
    for (const tcpId of tcpIds) {
      const success = await updateStatus(tcpId, true)
      if (success) {
        successCount++
      }
    }
    if (successCount === tcpIds.length) {
      ElMessage.success('全部启用成功')
    } else {
      ElMessage.warning(
        `成功启用 ${successCount} 个，失败 ${tcpIds.length - successCount} 个`
      )
    }
    return successCount === tcpIds.length
  }

  // 批量禁用
  const disableStatus = async (tcpIds: string[]) => {
    let successCount = 0
    for (const tcpId of tcpIds) {
      const success = await updateStatus(tcpId, false)
      if (success) {
        successCount++
      }
    }
    if (successCount === tcpIds.length) {
      ElMessage.success('全部禁用成功')
    } else {
      ElMessage.warning(
        `成功禁用 ${successCount} 个，失败 ${tcpIds.length - successCount} 个`
      )
    }
    return successCount === tcpIds.length
  }

  // 保存或更新 TCP
  const saveTcp = async (data: ProviderTcpDTO) => {
    try {
      const response =
        await tcpServiceApi.tcpServiceControllerSaveOrUpdate(data)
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
    providerList,
    satelliteList,
    getProviderList,
    getSatelliteList,
    getData,
    startAutoRefresh,
    stopAutoRefresh,
    deleteTcp,
    deleteTcpList,
    updateStatus,
    enableStatus,
    disableStatus,
    saveTcp,
  }
}
