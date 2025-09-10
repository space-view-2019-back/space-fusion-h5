import { onBeforeUnmount, ref } from 'vue'

import {
  cancelMeetingApi,
  getMeetingDetailApi,
  getMeetingListApi,
} from '@oa/api/space-cloud-office-platform/managementMeetings'
import eventbus from '@oa/utils/eventbus'

export const useSearchConference = () => {
  const searchData = ref<any>({
    current: 1,
    size: 10,
    whetherAboutMe: true,
  })

  const loading = ref(false)

  eventbus.$on('searchConference', (data: any) => {
    searchData.value = { ...searchData.value, ...data }
    getList()
  })

  const tableData = ref<any[]>([])
  const getList = async () => {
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
    console.log('getList', query)
    try {
      loading.value = true
      const res = await getMeetingListApi(query)
      console.log('getList', res)
      if (res.status) {
        tableData.value = res.info.records
        console.log('tableData', tableData.value)
      }
    } catch (error) {
      console.log('getList', error)
    } finally {
      loading.value = false
    }
  }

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

  onBeforeUnmount(() => {
    eventbus.$off('searchConference')
  })

  return {
    getList,
    cancelMeeting,
    tableData,
    getMeetingDetail,
  }
}
