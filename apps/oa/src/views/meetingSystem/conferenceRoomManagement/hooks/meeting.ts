import { onBeforeMount, ref, watch } from 'vue'

import { ElMessage, ElMessageBox } from 'element-plus'

import { getTemplateConfigApi } from '@oa/api/space-cloud-office-platform/documentManage'
import { saveMeetingApi } from '@oa/api/space-cloud-office-platform/managementMeetings'
import {
  DoubleStreamType,
  SaveMeetingData,
  UnionDebugType,
} from '@oa/api/space-cloud-office-platform/managementMeetings/types'
import { useAppStore, useUserStore } from '@oa/store'
import { useMeetingSystemStoreHook } from '@oa/store/modules/meetingSystem'

export const useMeeting = () => {
  const app = useAppStore()
  const user = useUserStore()
  const MSStore = useMeetingSystemStoreHook()

  const meetingForm = ref<SaveMeetingData>({
    applyCopyUserIds: '', // 抄送人
    endTime: '2025-04-01 10:00:00', // 会议结束时间
    hostUserId: user.userInfo?.userId || '', // 主持人
    meetingJoinUserIdsList: user.userInfo?.userId
      ? [user.userInfo?.userId]
      : [], // 参会人
    meetingRoomId: '', // 会议室id
    notifyWay: 0, // 提醒方式
    startTime: '2025-04-01 09:00:00', // 会议开始时间
    subject: '', // 会议主题
    processDTO: {
      nodeVos: [],
    },
    topic: '', // 会议议题
    warnWays: '1', // 提醒时机
    whetherReportApply: false, // 是否需要报批
    whetherInSecret: false, // 是否涉密会议
    whetherNoPaper: false, // 是否无纸化会议
    whetherSuperiorLeadersVisit: false, // 是否上级领导来访
    collaboratorUserIds: '', // 协作人员
    whetherVideo: false, // 是否内网视频会议
    unionDebugType: UnionDebugType.NoRecord, // 联调类型
    doubleStreamType: DoubleStreamType.ReceiveDoubleStream, // 视频双流类型
  })

  const saveMeetingLoading = ref(false)
  function addSeconds(timeStr: string) {
    return timeStr.replace(
      /^(\d{4}-\d{2}-\d{2} \d{2}:\d{2})(?::\d{2})?$/,
      (match: string, p1: string) => {
        return p1.includes(':') ? p1 + ':00' : match
      }
    )
  }
  const saveMeeting = async (fun?: () => void) => {
    try {
      saveMeetingLoading.value = true
      console.log(meetingForm.value, 'meetingForm.value')
      const query = {
        ...meetingForm.value,
      }

      // 抄送人
      if (
        meetingForm.value.applyCopyUserIds &&
        Array.isArray(meetingForm.value.applyCopyUserIds)
      ) {
        query.applyCopyUserIds = JSON.stringify(
          meetingForm.value.applyCopyUserIds.map(
            (item: any) => item[item.length - 1]
          )
        )
      }
      // 主持人
      if (
        meetingForm.value.hostUserId &&
        Array.isArray(meetingForm.value.hostUserId)
      ) {
        query.hostUserId =
          meetingForm.value.hostUserId[meetingForm.value.hostUserId.length - 1]
      }

      if (meetingForm.value.warnWays) {
        // @ts-ignore
        query.warnWays = JSON.stringify([meetingForm.value.warnWays])
      }

      console.log(meetingForm.value.meetingJoinUserIdsList, 'meetingForm.value')

      // 参会人
      if (
        meetingForm.value.meetingJoinUserIdsList &&
        Array.isArray(meetingForm.value.meetingJoinUserIdsList)
      ) {
        query.meetingJoinUserIdsList =
          meetingForm.value.meetingJoinUserIdsList.map((item: any) => {
            if (Array.isArray(item)) {
              return item[item.length - 1]
            }
            return item
          })
      }

      // 协作人员
      if (
        meetingForm.value.collaboratorUserIds &&
        Array.isArray(meetingForm.value.collaboratorUserIds)
      ) {
        query.collaboratorUserIds = JSON.stringify(
          meetingForm.value.collaboratorUserIds.map(
            (item: any) => item[item.length - 1]
          )
        )
      }
      if (!meetingForm.value.collaboratorUserIds) {
        query.collaboratorUserIds = JSON.stringify([])
      }

      query.startTime = addSeconds(query.startTime)
      query.endTime = addSeconds(query.endTime)

      const res = await saveMeetingApi(query)
      if (res.status) {
        ElMessage.success('发起会议成功')
        fun?.()
      } else {
        const msg = res.info || '发起会议失败'
        if (String(msg).includes('已被锁定')) {
          await ElMessageBox.alert(
            `${msg}，请联系会议室审批人了解锁定详情。`,
            '时间段已锁定',
            { type: 'warning' }
          )
        } else {
          ElMessage.error(msg)
        }
      }
    } catch (error) {
      ElMessage.error('发起会议失败')
    } finally {
      saveMeetingLoading.value = false
    }
  }

  // 会议模板
  const meetingTemplate = ref<any[]>([])
  const getTemplateConfig = async () => {
    if (!user.userInfo?.userId) {
      return setTimeout(() => {
        getTemplateConfig()
      }, 300)
    }

    const res = await getTemplateConfigApi({
      templateType: 2,
      // @ts-ignore
      systemId: app.systemId || '',
      loginId: user.userInfo.userId || '',
    })
    if (res.status) {
      meetingTemplate.value = res.info
    }
  }

  onBeforeMount(() => {
    getTemplateConfig()
  })

  return {
    saveMeeting,
    saveMeetingLoading,
    meetingForm,
    meetingTemplate,
  }
}
