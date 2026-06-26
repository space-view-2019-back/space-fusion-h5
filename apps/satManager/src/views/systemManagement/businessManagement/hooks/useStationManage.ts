import { cloneDeep, merge } from 'lodash-es'

import { reactive, ref } from 'vue'

import { ElMessage, ElMessageBox } from 'element-plus'

// @ts-ignore
import StationModel from '@/api/sat-basic/StationModel'

export function useStationManage() {
  const loading = ref(false)
  const tableData = ref<any[]>([])
  const providerList = ref<any[]>([])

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

  // 生成随机id
  const generateRandomId = () => {
    return Date.now() + Math.random().toString(36).substring(2, 15)
  }

  const listFilter = (list: any[]) => {
    const arr: any[] = []
    for (let i = 0; i < list.length; i++) {
      list[i]['_id'] = generateRandomId()
      if (
        list[i].stationDetails &&
        list[i].stationDetails.length > 0 &&
        Array.isArray(list[i].stationDetails)
      ) {
        list[i].stationDetails.forEach((v: any) => {
          // Deep clone stationDetails item
          const newObj = cloneDeep(v)
          newObj.statusId = newObj.id
          delete newObj.id
          const newList = cloneDeep(list[i])
          newObj['_id'] = generateRandomId()
          // Parent merges child items
          const newListItem = merge(newList, newObj)
          arr.push(newListItem)
        })
      }
    }
    return arr
  }

  const getData = async (query: any) => {
    loading.value = true
    try {
      const res = await StationModel.getStationList(query)
      if (res.status) {
        const info = res.info || []
        // tableData.value = listFilter(info)
        tableData.value = info
      }
    } catch (error) {
      console.error(error)
    } finally {
      loading.value = false
    }
  }

  const deleteStation = async (ids: string, names: string[] | string) => {
    try {
      const str = Array.isArray(names) ? names.join('，') : names
      await ElMessageBox.confirm(
        `此操作将删除以下地面站: ${str}， 是否继续?`,
        '提示',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
        }
      )

      const dataIds = Array.isArray(ids) ? ids : [ids]

      const res = await StationModel.removeStation({ ids: dataIds })
      if (res.status) {
        ElMessage.success('成功')
        return true
      }
    } catch (error) {
      console.error(error)
    }
    return false
  }
  const enableStatus = async (dataIds: string) => {
    try {
      const res = await StationModel.setStationLowStatus({
        dataIds,
        enabled: true,
      })
      if (res.status) {
        ElMessage.success('成功')
        return true
      }
    } catch (error) {
      console.error(error)
    }
  }

  const disableStatus = async (dataIds: string) => {
    try {
      const res = await StationModel.setStationLowStatus({
        dataIds,
        enabled: false,
      })
      if (res.status) {
        ElMessage.success('成功')
        return true
      }
    } catch (error) {
      console.error(error)
    }
  }

  const updateStatus = async (dataIds: string, enabled: boolean) => {
    try {
      const res = await StationModel.setStationStatus({
        dataIds: [dataIds],
        enabled,
      })
      if (res.status) {
        ElMessage.success('成功')
        return true
      }
    } catch (error) {
      console.error(error)
    }
    return false
  }

  const saveStation = async (data: any) => {
    try {
      const res = await StationModel.saveOrUpdateStation({
        ...data,
        stationDetails: data.stationDetails.map((item: any) => ({
          ...item,
          frequencyChannel: Array.isArray(item.frequencyChannel)
            ? item.frequencyChannel.join(',')
            : item.frequencyChannel,
        })),
      })
      if (res.status) {
        ElMessage.success('成功')
        return true
      }
    } catch (error) {
      console.error(error)
    }
    return false
  }

  return {
    loading,
    tableData,
    providerList,
    getProviderList,
    getData,
    deleteStation,
    updateStatus,
    saveStation,
    enableStatus,
    disableStatus,
  }
}
