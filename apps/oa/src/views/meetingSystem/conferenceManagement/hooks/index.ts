import * as DD from 'dingtalk-jsapi'
import {
  cancelMeetingApi,
  excelExportApi,
  getMeetingDetailApi,
  getMeetingListApi,
} from '@oa/api/space-cloud-office-platform/managementMeetings'
import { useAppStore, useMeetingSystemStore } from '@oa/store'
import eventbus from '@oa/utils/eventbus'
import dayjs from 'dayjs'
import { debounce } from 'lodash-es'

import { nextTick, onBeforeUnmount, ref, watch } from 'vue'

import { ElLoading, ElMessage } from 'element-plus'

const MSStore = useMeetingSystemStore()
const appStore = useAppStore()
export const useSearchConference = () => {
  const searchData = ref<any>({
    current: 1,
    size: 100,
    startTime: dayjs().format('YYYY-MM-DD 00:00:00'),
    endTime: dayjs().add(1, 'month').format('YYYY-MM-DD 23:59:59'),
    topic: '',
    statusShowEnums: ['0', '1', '30', '201', '202', '203'],
    chargeDeptId: '',
    whetherAboutMe: true,
    meetingJoinUserIdsList: [],
    boss: false,
    whetherVideo: false,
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
  /**
   * 叶子节点组成的数组
   */
  const getLeafNodes = (arr: string[][] | string[] = []) => {
    if (Array.isArray(arr[0])) {
      return arr.map((e) => {
        if (Array.isArray(e)) {
          return e[e.length - 1]
        }
        return e
      })
    } else {
      return arr || []
    }
  }
  eventbus.$on('searchConference', (data: any) => {
    searchData.value = {
      ...searchData.value,
      ...data,
      startTime: '',
      endTime: '',
    }

    if (data.date) {
      if (data.date[0]) {
        searchData.value.startTime = dayjs(data.date[0]).format(
          'YYYY-MM-DD HH:mm:ss'
        )
      }
      if (data.date[1]) {
        searchData.value.endTime = dayjs(data.date[1]).format(
          'YYYY-MM-DD 23:59:59'
        )
      }
    }

    if (appStore.isMobile) {
      if (data.startTime) {
        searchData.value.startTime = dayjs(data.startTime).format(
          'YYYY-MM-DD HH:mm:ss'
        )
      }
      if (data.endTime) {
        searchData.value.endTime = dayjs(data.endTime).format(
          'YYYY-MM-DD 23:59:59'
        )
      }
    }

    if (data.meetingJoinUserIdsList) {
      searchData.value.meetingJoinUserIdsList = getLeafNodes(
        data.meetingJoinUserIdsList
      )
    }

    getList()
  })

  const tableData = ref<any[]>([])
  const tableContainerRef = ref<HTMLDivElement>()
  const getList = debounce(async () => {
    let ids = []
    if (searchData.value.boss) {
      const leader = MSStore.userSelect.find((i: any) => i.value == '93998580')
      ids = leader.children.map((i: any) => i.value)
    }

    const query = {
      topic: searchData.value.topic,
      subject: searchData.value.subject,
      startTime: searchData.value.startTime,
      endTime: searchData.value.endTime,
      status: searchData.value.status,
      sender: searchData.value.sender,
      current: searchData.value.current,
      size: searchData.value.size,
      whetherAboutMe: searchData.value.whetherAboutMe,
      statusShowEnums: searchData.value.statusShowEnums,
      whetherVideo: searchData.value.whetherVideo,
      meetingRoomIdList: searchData.value.meetingRoomIdList,
      meetingJoinUserIdsList: [...searchData.value.meetingJoinUserIdsList],
      // 领导参会
      leaderMeetingJoinUserIdsList: ids,
      chargeDeptId: searchData.value.chargeDeptId,
    }

    const loadingInstance = ref()

    if (document.getElementById('table-container') as HTMLElement) {
      loadingInstance.value = ElLoading.service({
        target: document.getElementById('table-container') as HTMLElement,
      })
    }
    try {
      loading.value = true
      const res = await getMeetingListApi(query)

      if (res.status) {
        // @ts-ignore
        tableData.value = res.info.records?.map((i) => ({
          ...i,
          meetingRoomDeviceIds: i.meetingRoomDeviceIds
            ? JSON.parse(i.meetingRoomDeviceIds)
            : [],
        }))
        total.value = res.info.total || 0
        // 滚动到顶部
        nextTick(() => {
          if (tableContainerRef.value) {
            tableContainerRef.value.scrollTop = 0
          }
        })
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

  // 清除定时器
  // @ts-ignore
  clearInterval(window.getmeetingSystemListTimer)
  // 定时刷新会议列表
  // @ts-ignore
  window.getmeetingSystemListTimer = setInterval(() => {
    getList()
  }, 1000 * 60)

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

  const getMeetingDetail = async (id: number | string) => {
    try {
      loading.value = true
      const res = await getMeetingDetailApi(id)
      // @ts-ignore
      if (res.status) {
        let applyUserIds = res.info.bmeetingRoom?.applyUserIds
        if (applyUserIds) {
          applyUserIds = JSON.parse(applyUserIds)
        }
        eventbus.$emit('openConferenceDetails', {
          ...res.info.bmeeting,
          meetingRoomApplyUserIds: applyUserIds || [],
        })
      }
    } catch (error) {
      console.log('getMeetingDetail', error)
    } finally {
      loading.value = false
    }
  }

  const DDDowloadFile = async () => {
    try {
      ElMessage.warning('当前浏览器环境不支持下载')
    } catch (err) {
      console.log(err)
    }
  }
  function isMobile() {
    return /(iPhone|iPad|iPod|iOS|Android|Mobile)/i.test(navigator.userAgent)
  }
  const exportMeetingList = async (fun?: () => {}) => {
    try {
      // 钉钉移动端不支持下载
      if (DD.env.platform !== 'notInDingTalk' && isMobile()) {
        DDDowloadFile()
        return
      }

      const res = await excelExportApi(searchData.value)
      if (res) {
        // @ts-ignore
        const url = window.URL.createObjectURL(new Blob([res.data]))

        const link = document.createElement('a')
        link.style.display = 'none'
        link.href = url
        // @ts-ignore
        link.setAttribute('download', decodeURI(res?.headers['file-name']))
        document.body.appendChild(link)
        link.click()
      }
    } catch (error) {
      console.log('exportMeetingList', error)
    } finally {
      if (fun) {
        setTimeout(() => {
          fun()
        }, 500)
      }
    }
  }

  eventbus.$on('refreshConferenceList', () => {
    getList()
  })

  eventbus.$on('exportMeeting', (fun?: any) => {
    exportMeetingList(fun)
  })

  onBeforeUnmount(() => {
    eventbus.$off('searchConference')
    eventbus.$off('exportMeeting')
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
    tableContainerRef,
  }
}

const statusMap: { [key: string]: string } = {
  0: '未发起',
  1: '审批中',
  20: '审批完成',
  30: '已拒绝',
  99: '取消',
}

export const isEnd = (row: any): boolean => {
  let sysTime
  if (row.serverSystemTime) {
    sysTime = new Date(row.serverSystemTime).getTime()
  } else {
    sysTime = new Date(MSStore.systemTime).getTime()
  }

  const endTime = new Date(row.endTime).getTime()
  return sysTime > endTime
}

// 获取会议状态 标签类型
export const getStatusTagType = (
  row: any
): {
  lable: string
  type: string
  status: string
} => {
  const lable = statusMap[row.status]

  let sysTime
  if (row.serverSystemTime) {
    sysTime = new Date(row.serverSystemTime).getTime()
  } else {
    sysTime = new Date(MSStore.systemTime).getTime()
  }

  const endTime = new Date(row.endTime).getTime()
  const startTime = new Date(row.startTime).getTime()

  if (row.status == 20) {
    if (sysTime < startTime) {
      return {
        lable: '已预约',
        type: 'success',
        status: 'noStart',
      }
    }

    if (sysTime > startTime && sysTime < endTime) {
      return {
        lable: '进行中',
        type: 'primary',
        status: 'primary',
      }
    }

    if (sysTime > endTime) {
      return {
        lable: '已结束',
        type: 'info',
        status: 'end',
      }
    }
  }

  if (row.status == 30) {
    return {
      lable: '已拒绝',
      type: 'danger',
      status: 'danger',
    }
  }

  if (row.status == 99) {
    return {
      lable: '已取消',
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
