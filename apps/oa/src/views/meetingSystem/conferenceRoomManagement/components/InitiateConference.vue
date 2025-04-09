<template>
  <div>
    <Dialog
      v-model:visible="visible"
      :close-on-click-modal="false"
      title="发起会议"
      fullscreen
      destroy-on-close
      @close="handleClose"
    >
      <ConferenceForm
        ref="formRef"
        :form="form"
        :userSelectList="userSelectList"
        :meetingTemplate="meetingTemplate"
        :meetingDeviceConfigList="meetingDeviceConfigList"
        :userMaps="userMaps"
      />
      <template #footer>
        <div class="mt-4 flex w-full gap-2">
          <Button class="ml-auto" @click="visible = false">取消</Button>
          <Button type="primary" @click="handleSubmit">确定</Button>
        </div>
      </template>
    </Dialog>

    <!-- 提交流程确认 -->
    <Dialog
      v-model:visible="visibleExamineProcess"
      modal
      title="提交"
      description=" "
      submit-text="确认"
      :class="[saveMeetingLoading ? 'vxe-loading' : '']"
      width="30%"
    >
      <ExamineProcess
        :hideType="!form.whetherVideo && 5"
        :templateList="newMeetingTemplate"
        :visible="visibleExamineProcess"
        @cancel="visibleExamineProcess = false"
        @confirm="submitConfirm"
        class="dialog-examine-process"
      />
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { cloneDeep } from 'lodash-es'

import { onBeforeUnmount, onMounted, PropType, reactive, ref } from 'vue'

import { ElMessage } from 'element-plus'

import { Button, Dialog } from '@monorepo/ui'

import { MeetingDeviceConfig } from '@/api/oa-official-manage/meetingCommom'
import { saveMeetingApi } from '@/api/oa-official-manage/meetingRoom'
import {
  DoubleStreamTypeEnum,
  MeetingRoomItemTransform,
  UnionDebugTypeEnum,
  WarnWaysEnum,
} from '@/api/oa-official-manage/types/meetingRoomType'
import { selectUserListRES } from '@/api/sat-basic/types/UserModelTypes'
import { useMeetingSystemStore, useUserStore } from '@/store'
import eventbus from '@/utils/eventbus'
import ExamineProcess from '@/views/documentManage/components/ExamineProcess.vue'

import { useMeeting } from '../hooks/meeting'
import ConferenceForm from './ConferenceForm.vue'

const { meetingTemplate } = useMeeting()

const userStore = useUserStore()

const props = defineProps({
  userSelectList: {
    type: Array as PropType<selectUserListRES>,
    default: () => [],
  },
  meetingDeviceConfigList: {
    type: Array as PropType<MeetingDeviceConfig[]>,
    default: () => [],
  },
  userMaps: {
    type: Object as PropType<Record<string, string>>,
    default: () => ({}),
  },
})

const visible = ref(false)
const visibleExamineProcess = ref(false)

const meetingSystemStore = useMeetingSystemStore()

// 表单数据
const form = reactive<any>({
  subject: '', // 会议主题
  topic: '', // 会议指引
  hostUserId: '', // 主持人
  meetingJoinUserIds: [], // 参会人员
  collaboratorUserIds: [], // 协作人员
  chargeDeptId: '', // 承办部门
  applyCopyUserIds: [], // 抄送人员
  notifyWay: 0, // 通知方式 - 钉钉通知
  warnWays: [WarnWaysEnum.BEFORE_FIFTEEN_MIN], // 通知时机 - 提前15分钟
  whetherInSecret: false, // 涉密会议
  whetherReportApply: false, // 是否报批
  whetherVideo: false, // 内网视频会议
  doubleStreamType: DoubleStreamTypeEnum.NO_DOUBLE_STREAM, // 视频双流联调类型 - 无双流
  unionDebugTime: '', // It should be a Date object ideally, but using empty string for init
  roomDetails: null, // 会议室
  unionDebugType: UnionDebugTypeEnum.NO_RECORD, // 联调记录 - 无需记录
  startTime: '', // 开始时间
  endTime: '', // 结束时间
  /* 院信息中心对接联调, unionDebugType === ACADEMY_INFO_CENTER_DOCKING_DEBUGGING */
  unionDebugMeetingRecordDTO: {
    unionDebugTime: '', // 联调时间
    startTime: '', // 开始时间
    endTime: '', // 结束时间
    subject: '', // 会议名称
    secretLevel: '', // 会议密级
    doubleStreamType: DoubleStreamTypeEnum.NO_DOUBLE_STREAM, // 双流情况
    roomCount: 0, // 会议室数量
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

const formRef = ref<any>(null)

const setHandleInfos = (ids: string[], item: any, key?: string) => {
  if (Array.isArray(ids)) {
    ids.forEach((id: string) => {
      let _key = userStore.findPathByValue(meetingSystemStore.userSelect, id)
      handleChange(_key, item)
    })
  } else {
    let _key = userStore.findPathByValue(meetingSystemStore.userSelect, ids)
    console.log('-----------_key-------------------', ids, _key, item, key)
    handleChange(_key, item)
  }
}

function findUser(data: any, path: any) {
  let currentLevel = data
  let targetNode = null
  for (const value of path) {
    targetNode = currentLevel.find((node: any) => node.value === value)
    if (!targetNode) {
      return null
    }
    if (targetNode.children) {
      currentLevel = targetNode.children
    } else {
      // 检查是否还有后续路径需要处理
      if (value !== path[path.length - 1]) {
        return null
      }
    }
  }
  return targetNode ? targetNode : null
}

const handleChange = (val: any, item: any) => {
  if (val.length) {
    const user = findUser(meetingSystemStore.userSelect, val)
    if (Array.isArray(item.handleInfos)) {
      item.handleInfos.push({
        ...user,
        id: user.value,
      })
    }
  }
}

// 关闭弹窗
const handleClose = () => {
  meetingSystemStore.setCurrentMeetingRoomId('')
}

const loading = ref(false)
const newMeetingTemplate = ref<any>([])
// 提交表单
const handleSubmit = async () => {
  const _roomDetails = form.roomDetails
  if (_roomDetails.needApply) {
    newMeetingTemplate.value = cloneDeep(meetingTemplate.value)
    // 需要申请
    newMeetingTemplate.value.forEach((item: any) => {
      if (item.applyKey == 'meeting_apply') {
        let ids: any = _roomDetails.applyUserIds
        setHandleInfos(ids, item)
      } else if (item.applyKey == 'meeting_device_complete') {
        if (form.whetherVideo) {
          let ids: any = _roomDetails.serviceStaffUserIds
          setHandleInfos(ids, item)
        }
      } else if (item.applyKey == 'meeting_cc') {
        // let ids: any = _roomDetails.applyCopyUserIds
        // setHandleInfos(ids, item)
      } else if (item.applyKey == 'meeting_submit_user') {
        if (form.whetherVideo) {
          let ids: any = userStore.userInfo?.userId
          if (ids) {
            setHandleInfos(ids, item)
          }
          let ids2 = form.collaboratorUserIds
          if (ids) {
            setHandleInfos(ids2, item)
          }

          item.handleInfos = item.handleInfos.filter(
            (item: any, index: number, self: any) =>
              index === self.findIndex((t: any) => t.id === item.id)
          )
        }
      }
    })
    form.processDTO.nodeVos = newMeetingTemplate
    form.meetingRoomId = _roomDetails.id || ''
    form.startTime = _roomDetails.timeRange[0] || ''
    form.endTime = _roomDetails.timeRange[1] || ''

    formRef.value.validate((valid: boolean) => {
      if (valid) {
        visibleExamineProcess.value = true
      }
    })
  } else {
    submitConfirm()
  }
}

const submitConfirm = () => {
  form.meetingRoomId = form.roomDetails.id || ''
  form.startTime = form.roomDetails.timeRange[0] || ''
  form.endTime = form.roomDetails.timeRange[1] || ''

  formRef.value.validate((valid: boolean) => {
    if (valid) {
      // 不需要申请
      confirm()
    }
  })
}

const saveMeetingLoading = ref(false)

const confirm = async () => {
  saveMeetingLoading.value = true

  try {
    const params = cloneDeep(form)
    if (
      params.unionDebugType ===
        UnionDebugTypeEnum.ACADEMY_INFO_CENTER_DOCKING_DEBUGGING ||
      params.unionDebugType ===
        UnionDebugTypeEnum.SHENZHEN_ACADEMY_DOCKING_DEBUGGING
    ) {
      /* 院信息中心对接联调 || 深研院对接联调 */
      params.unionDebugMeetingRecordDTO.unionDebugTime = params.unionDebugTime
      params.unionDebugMeetingRecordDTO.startTime =
        params.roomDetails.timeRange[0]
      params.unionDebugMeetingRecordDTO.endTime =
        params.roomDetails.timeRange[1]
      params.unionDebugMeetingRecordDTO.subject = params.subject
      params.unionDebugMeetingRecordDTO.doubleStreamType =
        params.doubleStreamType
    }

    params.warnWayList = params.warnWays
    params.applyCopyUserIdList = getLeafNodes(params.applyCopyUserIds)

    params.collaboratorUserIdList = getLeafNodes(params.collaboratorUserIds)

    params.hostUserId = Array.isArray(params.hostUserId)
      ? params.hostUserId[params.hostUserId.length - 1]
      : params.hostUserId
    params.meetingJoinUserIdsList = getLeafNodes(params.meetingJoinUserIds)
    params.meetingRoomId = meetingSystemStore.currentMeetingRoomId
    params.startTime = form.roomDetails.timeRange[0]
    params.endTime = form.roomDetails.timeRange[1]
    delete params.roomDetails
    console.log('params', params)
    const { status } = await saveMeetingApi(params)
    if (status) {
      ElMessage.success('发起会议成功')
      visible.value = false
      visibleExamineProcess.value = false
      resetForm()
      eventbus.$emit('updateRoomList')
      eventbus.$emit('resetBlockPicker')
    }
  } catch (error) {
    console.error(error)
  } finally {
    saveMeetingLoading.value = false
  }
}

/**
 * 写个函数，返回级联数组（二维数组）的叶子节点组成的数组
 */
const getLeafNodes = (arr: string[][] | string[] = []) => {
  if (Array.isArray(arr[0])) {
    return arr.map((e) => e[e.length - 1])
  } else {
    return arr || []
  }
}

const openInitiateConference = (data: {
  roomDetails: MeetingRoomItemTransform
  timeRange: string
}) => {
  console.log('openInitiateConference', data)
  resetForm()
  form.roomDetails = data.roomDetails

  form.hostUserId = userStore.userInfo?.userId ?? '' // 默认使用当前登录用户
  form.meetingJoinUserIds = form.hostUserId ? [form.hostUserId] : []
  // 默认承办部门为发起人所在的部门
  const findDept = props.userSelectList.find(
    (item: any) => item.label === userStore.userInfo?.department
  )
  form.chargeDeptId = findDept?.value ?? ''
  // 默认包含会议室默认抄送人
  form.applyCopyUserIds = form.roomDetails.applyCopyUserIds ?? []

  // 设置会议开始时间和结束时间
  form.startTime = data.timeRange.split(' - ')[0] || ''
  form.endTime = data.timeRange.split(' - ')[1] || ''

  // 设置深圳会议室信息
  if (form.unionDebugMeetingRecordDTO) {
    form.unionDebugMeetingRecordDTO.szRoomInfo = data.roomDetails.name
  }

  visible.value = true
  form.roomDetails.timeRange = data.timeRange.split(' - ')
}

const resetForm = () => {
  form.subject = ''
  form.topic = ''
  form.hostUserId = ''
  form.meetingJoinUserIds = []
  form.collaboratorUserIds = []
  form.chargeDeptId = ''
  // 默认包含会议室默认抄送人
  form.applyCopyUserIds = []
  form.notifyWay = 0
  form.warnWays = [WarnWaysEnum.BEFORE_FIFTEEN_MIN]
  form.whetherInSecret = false
  form.whetherReportApply = false
  form.whetherVideo = false
  form.doubleStreamType = DoubleStreamTypeEnum.NO_DOUBLE_STREAM
  form.unionDebugTime = ''
  form.roomDetails = null
  form.unionDebugType = UnionDebugTypeEnum.NO_RECORD
  form.startTime = ''
  form.endTime = ''
  form.unionDebugMeetingRecordDTO = {
    unionDebugTime: '',
    startTime: '',
    endTime: '',
    subject: '',
    secretLevel: '',
    doubleStreamType: DoubleStreamTypeEnum.NO_DOUBLE_STREAM,
    roomCount: 0,
    szLocationAndRoomName: '',
    szContactNameAndPhone: '',
    counterpartLocationAndRoomName: '',
    counterpartContactAndPhone: '',
    deviceConnection: false,
    participantNumber: 0,
    needDeskSign: false,
    szDongfanghongContactAndPhone: '',
  }
  form.meetingReceptionDTO = {
    hostUnit: '五院深圳东方红',
    receptionPerson: '',
    visitReason: '',
    visitorUnit: '',
    visitorName: '',
    visitTime: '',
    receptionLocation: '',
  }
  form.processDTO = {
    nodeVos: [],
  }
  form.whetherSuperiorLeadersVisit = false
  form.remark = ''
  setTimeout(() => {
    formRef.value?.clearValidate()
  }, 50)
}

const reselectConferenceRoom = (data: {
  roomDetails: MeetingRoomItemTransform
  timeRange: string
}) => {
  form.roomDetails = cloneDeep(data.roomDetails)
  form.roomDetails.timeRange = data.timeRange.split(' - ')
  form.unionDebugMeetingRecordDTO.timeRange = data.timeRange.split(' - ')

  // 设置会议开始时间和结束时间
  form.startTime = data.timeRange.split(' - ')[0] || ''
  form.endTime = data.timeRange.split(' - ')[1] || ''

  // 设置深圳会议室信息
  if (form.unionDebugMeetingRecordDTO) {
    form.unionDebugMeetingRecordDTO.szRoomInfo = data.roomDetails.name
  }
}

onMounted(() => {
  eventbus.$on('openInitiateConference', openInitiateConference)
  eventbus.$on('reselectConferenceRoom', reselectConferenceRoom)
})
onBeforeUnmount(() => {
  eventbus.$off('openInitiateConference')
  eventbus.$off('reselectConferenceRoom')
})

defineExpose({
  visible,
  openInitiateConference,
})
</script>

<style lang="scss" scoped>
// :deep(.el-dialog) {
//   margin-top: 5vh;
// }
:deep(.el-form) {
  max-height: calc(100vh - 140px);
  width: 60%;
  margin-left: 20%;
  overflow-y: auto;
}

.dialog-examine-process {
  :deep(.el-form) {
    height: auto !important;
    width: 60%;
    margin-left: 0 !important;
    overflow-y: auto;
  }
}
</style>
