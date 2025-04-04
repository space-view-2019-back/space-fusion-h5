import { debounce } from 'lodash-es'

import { onBeforeUnmount, ref, watch } from 'vue'

import { ElLoading } from 'element-plus'

import {
  cancelMeetingApi,
  getMeetingDetailApi,
  getMeetingListApi,
} from '@/api/oa-official-manage/managementMeetings'
import eventbus from '@/utils/eventbus'

export const useSearchConference = () => {
  const searchData = ref<any>({
    current: 1,
    size: 10,
    whetherAboutMe: true,
  })

  watch(
    [() => searchData.value],
    () => {
      getList()
    },
    {
      deep: true,
    }
  )

  const total = ref(0)

  const loading = ref(false)

  eventbus.$on('searchConference', (data: any) => {
    searchData.value = { ...searchData.value, ...data }
    getList()
  })

  const tableData = ref<any[]>([])
  const getList = debounce(async () => {
    const query = {
      subject: searchData.value.topic,
      startTime: searchData.value.startTime,
      endTime: searchData.value.endTime,
      status: searchData.value.status,
      sender: searchData.value.sender,
      current: searchData.value.current,
      size: searchData.value.size,
      whetherAboutMe: searchData.value.whetherAboutMe,
    }
    const loadingInstance = ref()

    if (document.getElementById('table-container') as HTMLElement) {
      loadingInstance.value = ElLoading.service({
        target: document.getElementById('table-container') as HTMLElement,
      })
    }
    console.log('getList', query)
    try {
      loading.value = true
      const res = await getMeetingListApi(query)

      if (res.status) {
        // @ts-ignore
        tableData.value = res.info.records
        total.value = res.info.total || 0
      }
    } catch (error) {
      console.log('getList', error)
    } finally {
      loading.value = false
      if (loadingInstance.value) {
        setTimeout(() => {
          loadingInstance.value.close()
        }, 100)
      }
    }
  }, 100)

  getList()

  const cancelMeeting = async (id: number) => {
    try {
      loading.value = true
      const res = await cancelMeetingApi(id)
      console.log('cancelMeeting', res)
    } catch (error) {
      console.log('cancelMeeting', error)
    } finally {
      loading.value = false
    }
  }

  const getMeetingDetail = async (id: number) => {
    try {
      loading.value = true
      const res = await getMeetingDetailApi(id)
      // @ts-ignore
      eventbus.$emit('openConferenceDetails', res.info.bmeeting)
    } catch (error) {
      console.log('getMeetingDetail', error)
    } finally {
      loading.value = false
    }
  }

  eventbus.$on('refreshConferenceList', () => {
    getList()
  })

  onBeforeUnmount(() => {
    eventbus.$off('searchConference')
    eventbus.$off('refreshConferenceList')
  })

  return {
    getList,
    cancelMeeting,
    tableData,
    getMeetingDetail,
    searchData,
    total,
    loading,
  }
}

const statusMap: { [key: string]: string } = {
  0: '未发起',
  1: '审批中',
  20: '审批完成',
  30: '已拒绝',
  99: '撤销',
}

export const getStatusTagType = (row: any) => {
  const lable = statusMap[row.status]

  const sysTime = new Date(row.serverSystemTime).getTime()

  const endTime = new Date(row.endTime).getTime()
  const startTime = new Date(row.startTime).getTime()
  if (sysTime > endTime) {
    return {
      lable: '已结束',
      type: 'info',
      status: 'end',
    }
  }
  if (row.status == 20) {
    if (sysTime < startTime) {
      return {
        lable,
        type: 'success',
        status: 'noStart',
      }
    }

    if (sysTime > startTime && sysTime < endTime) {
      return {
        lable: '已预约',
        type: 'primary',
        status: 'primary',
      }
    }
  }

  if (row.status == 30) {
    return {
      lable: '已拒绝',
      type: 'error',
      status: 'error',
    }
  }

  if (row.status == 99) {
    return {
      lable: '撤销',
      type: 'warning',
      status: 'warning',
    }
  }

  if (row.status == 1) {
    return {
      lable: '审批中',
      type: 'primary',
      status: 'primary',
    }
  }

  if (row.status == 0) {
    return {
      lable: '未发起',
      type: 'info',
      status: 'info',
    }
  }

  return {
    lable: '-',
    type: '-',
    status: '-',
  }
}

export const getMeetingStatus = (status: string) => {
  return statusMap[status] || ''
}
