import { getTemplateConfigApi } from '@oa/api/space-cloud-office-platform/documentManage'
import { saveMeetingApi } from '@oa/api/space-cloud-office-platform/managementMeetings'
import {
  DoubleStreamTypeEnum,
  UnionDebugTypeEnum,
  WarnWaysEnum,
} from '@oa/api/space-cloud-office-platform/types/meetingRoomType'
import { useAppStore, useUserStore } from '@oa/store'
import { useMeetingSystemStore } from '@oa/store/modules/meetingSystem'
import eventbus from '@oa/utils/eventbus'
import dayjs from 'dayjs'
import { cloneDeep } from 'lodash-es'

import { onBeforeMount, ref } from 'vue'

import { ElMessage, ElMessageBox } from 'element-plus'

export const useMeeting = (type: 'details' | 'initiate' = 'initiate') => {
  const app = useAppStore()
  const user = useUserStore()
  const MSStore = useMeetingSystemStore()

  const meetingForm = ref<any>({
    id: '',
    subject: '', // 会议主题
    topic: '', // 会议指引
    hostUserId: user.userInfo?.userId, // 主持人
    createUserId: '', // 创建人
    meetingJoinUserIdsList: [], // 参会人员
    collaboratorUserIds: [], // 协作人员
    chargeDeptId: '', // 承办部门
    processId: '', // 流程ID
    applyCopyUserIds: [], // 抄送人员
    notifyWay: 0, // 通知方式 - 钉钉通知
    warnWays: [String(WarnWaysEnum.BEFORE_FIFTEEN_MIN)], // 通知时机 - 提前15分钟
    meetingRoomApplyUserIds: [], // 会议室审批人
    whetherInSecret: false, // 涉密会议
    whetherReportApply: false, // 是否报批
    whetherVideo: false, // 内网视频会议
    doubleStreamType: DoubleStreamTypeEnum.RECEIVE_DOUBLE_STREAM, // 视频双流联调类型 - 无双流
    unionDebugTime: '', // It should be a Date object ideally, but using empty string for init
    roomDetails: {}, // 会议室
    unionDebugInfo: {},
    meetingRoomId: '', // 会议室ID
    receptionInfo: {},
    unionDebugType: UnionDebugTypeEnum.NO_RECORD, // 联调记录 - 无需记录
    startTime: '', // 开始时间
    endTime: '', // 结束时间
    status: '',
    externalHostUserName: '', // 外部主持人
    externalMeetingJoinUserNameList: [], // 外部参会人
    shenzhenAcademy: -1, // 深研院对接联调
    /* 院信息中心对接联调, unionDebugType === ACADEMY_INFO_CENTER_DOCKING_DEBUGGING */
    unionDebugMeetingRecordDTO: {
      unionDebugTime: '', // 联调时间
      startTime: '', // 开始时间
      endTime: '', // 结束时间
      subject: '', // 会议名称
      secretLevel: '公开', // 会议密级
      doubleStreamType: DoubleStreamTypeEnum.RECEIVE_DOUBLE_STREAM, // 双流情况
      roomCount: 0, // 会议室数量
      szRoomInfo: '', // 深圳会议室信息
      counterpartRoomInfo: '', // 对方会议室信息
      szLocationAndRoomName: '', // 深圳会议室地点及名称
      szContactNameAndPhone: '', // 深圳联系人及电话
      counterpartLocationAndRoomName: '', // 对方会议室地点及名称
      counterpartContactAndPhone: '', // 对方联系人及电话
      deviceConnection: false, // 是否连参会人员设备
      participantNumber: 0, // 参会人数
      needDeskSign: false, // 是否需要桌签
      szDongfanghongContactAndPhone: '', // 深圳东方红联系人及电话
    },
    whetherSuperiorLeadersVisit: false, // 上级领导来访
    meetingReceptionDTO: {
      hostUnit: '五院深圳东方红',
      receptionPerson: '',
      visitReason: '',
      visitorUnit: '',
      visitorName: '',
      visitTime: '',
      receptionLocation: '',
    },
    processDTO: {
      nodeVos: [],
    },
    remark: '', // 备注
  })

  const restMeetingForm = () => {
    const defaultChargeDeptId = MSStore.departmentList?.find(
      (item: any) => item.label == user.userInfo?.department
    )?.value

    meetingForm.value = {
      id: '',
      subject: '', // 会议主题
      topic: '', // 会议指引
      hostUserId: type == 'initiate' ? user.userInfo?.userId : '', // 主持人
      meetingRoomId: '', // 会议室Id
      meetingJoinUserIdsList: user.userInfo?.userId
        ? [user.userInfo?.userId]
        : [], // 参会人员
      collaboratorUserIds: [], // 协作人员
      createUserId: '', // 创建人
      chargeDeptId: defaultChargeDeptId || '', // 承办部门
      applyCopyUserIds: [], // 抄送人员
      meetingRoomApplyUserIds: [], // 会议室审批人
      notifyWay: 0, // 通知方式 - 钉钉通知
      warnWays: [String(WarnWaysEnum.BEFORE_FIFTEEN_MIN)], // 通知时机 - 提前15分钟
      processId: '', // 流程ID
      whetherInSecret: false, // 涉密会议
      whetherReportApply: false, // 是否报批
      whetherVideo: false, // 内网视频会议
      doubleStreamType: DoubleStreamTypeEnum.RECEIVE_DOUBLE_STREAM, // 视频双流联调类型 - 无双流
      unionDebugTime: '', // It should be a Date object ideally, but using empty string for init
      roomDetails: {}, // 会议室
      unionDebugType: UnionDebugTypeEnum.NO_RECORD, // 联调记录 - 无需记录
      externalHostUserName: '', // 外部主持人
      externalMeetingJoinUserNameList: [], // 外部参会人
      shenzhenAcademy: -1, // 深研院对接联调
      startTime: '', // 开始时间
      endTime: '', // 结束时间
      status: '',
      /* 院信息中心对接联调, unionDebugType === ACADEMY_INFO_CENTER_DOCKING_DEBUGGING */
      unionDebugMeetingRecordDTO: {
        unionDebugTime: '', // 联调时间
        startTime: '', // 开始时间
        endTime: '', // 结束时间
        subject: '', // 会议名称
        secretLevel: '公开', // 会议密级
        doubleStreamType: DoubleStreamTypeEnum.RECEIVE_DOUBLE_STREAM, // 双流情况
        roomCount: 0, // 会议室数量
        szRoomInfo: '', // 深圳会议室信息
        counterpartRoomInfo: '', // 对方会议室信息
        szLocationAndRoomName: '', // 深圳会议室地点及名称
        szContactNameAndPhone: '', // 深圳联系人及电话
        counterpartLocationAndRoomName: '', // 对方会议室地点及名称
        counterpartContactAndPhone: '', // 对方联系人及电话
        deviceConnection: false, // 是否连参会人员设备
        participantNumber: 0, // 参会人数
        needDeskSign: false, // 是否需要桌签
        szDongfanghongContactAndPhone: '', // 深圳东方红联系人及电话
      },
      unionDebugInfo: {},
      receptionInfo: {},
      whetherSuperiorLeadersVisit: false, // 上级领导来访
      meetingReceptionDTO: {
        hostUnit: '五院深圳东方红',
        receptionPerson: '',
        visitReason: '',
        visitorUnit: '',
        visitorName: '',
        visitTime: '',
        receptionLocation: '',
      },
      processDTO: {
        nodeVos: [],
      },
      remark: '', // 备注
    }
  }

  const saveMeetingLoading = ref(false)

  const setMeetingForm = (data: any) => {
    meetingForm.value = data
  }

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

  const saveMeeting = async (fun?: () => void, type?: 'update' | '') => {
    saveMeetingLoading.value = true

    try {
      const params = cloneDeep(meetingForm.value)
      if (
        params.unionDebugType ===
          UnionDebugTypeEnum.ACADEMY_INFO_CENTER_DOCKING_DEBUGGING ||
        params.unionDebugType ===
          UnionDebugTypeEnum.SHENZHEN_ACADEMY_DOCKING_DEBUGGING
      ) {
        /* 院信息中心对接联调 || 深研院对接联调 */
        // params.unionDebugMeetingRecordDTO.unionDebugTime = params.unionDebugTime
        params.unionDebugMeetingRecordDTO.startTime =
          params.roomDetails.timeRange[0]
        params.unionDebugMeetingRecordDTO.endTime =
          params.roomDetails.timeRange[1]
        params.unionDebugMeetingRecordDTO.subject = params.subject
        params.unionDebugMeetingRecordDTO.doubleStreamType =
          params.doubleStreamType
      }

      params.warnWayList = params.warnWays

      /**
       * 会议室的默认抄送人一定是抄送人
       */
      const _applyCopyUserIds = getLeafNodes(params.applyCopyUserIds)
      const _roomApplyCopyUserIds = getLeafNodes(
        meetingForm.value.roomDetails.applyCopyUserIds
      )
      params.applyCopyUserIdList = [
        ...new Set([..._applyCopyUserIds, ..._roomApplyCopyUserIds]),
      ]

      params.collaboratorUserIdList = getLeafNodes(params.collaboratorUserIds)

      params.hostUserId = Array.isArray(params.hostUserId)
        ? params.hostUserId[params.hostUserId.length - 1]
        : params.hostUserId

      /**
       * 主持人一定是参会人员
       */
      const _meetingJoinUserIdsList = getLeafNodes(
        params.meetingJoinUserIdsList
      )
        .flat()
        .filter((e) => e.length > 13)
      params.meetingJoinUserIdsList = [
        ...new Set([..._meetingJoinUserIdsList, params.hostUserId]),
      ].filter((i) => i)

      // 兼容保存逻辑
      if (type != 'update') {
        params.meetingRoomId = MSStore.currentMeetingRoomId
      }

      params.startTime = meetingForm.value.roomDetails.timeRange[0]
      params.endTime = meetingForm.value.roomDetails.timeRange[1]
      delete params.roomDetails
      const res = await saveMeetingApi(params)
      if (res.status) {
        ElMessage.success(type == 'update' ? '修改会议成功' : '发起会议成功')
        eventbus.$emit('updateRoomList', {
          appointDate: dayjs(params.startTime).format('YYYY-MM-DD'),
          meetingRoomId: params.meetingRoomId,
        })
        eventbus.$emit('resetBlockPicker')
        eventbus.$emit('refreshConferenceList')
        MSStore.setCurrentMeetingRoomId('')
        MSStore.setCurrentMeetingRoomTimeRange([])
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
      console.error(error)
    } finally {
      saveMeetingLoading.value = false
    }
  }

  const updateMeeting = async (fun?: () => void) => {
    saveMeeting(fun, 'update')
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
    if (type == 'initiate') {
      getTemplateConfig()
    }
  })

  return {
    saveMeeting,
    saveMeetingLoading,
    meetingForm,
    meetingTemplate,
    restMeetingForm,
    setMeetingForm,
    updateMeeting,
    getTemplateConfig,
  }
}
