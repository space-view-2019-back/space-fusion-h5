<template>
  <div>
    <Dialog
      v-model:visible="visible"
      width="1200px"
      :close-on-click-modal="false"
      title="发起会议"
      @close="handleClose"
    >
      <ConferenceForm
        ref="formRef"
        :form="form"
        :userSelectList="userSelectList"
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

import ConferenceForm from './ConferenceForm.vue'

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
const meetingSystemStore = useMeetingSystemStore()

// 表单数据
const form = reactive<any>({
  subject: '', // 会议主题
  topic: '', // 会议指引
  hostUserId: '', // 主持人
  meetingJoinUserIdsList: [], // 参会人员
  collaboratorUserIds: [], // 协作人员
  chargeDeptId: '', // 承办部门
  applyCopyUserIds: [], // 抄送人员
  notifyWay: 1, // 通知方式 - 钉钉通知
  warnWays: WarnWaysEnum.BEFORE_FIFTEEN_MIN, // 通知时机 - 提前15分钟
  whetherInSecret: false, // 涉密会议
  whetherReportApply: false, // 是否报批
  whetherVideo: false, // 内网视频会议
  doubleStreamType: DoubleStreamTypeEnum.NO_DOUBLE_STREAM, // 视频双流联调类型 - 无双流
  unionDebugTime: '', // It should be a Date object ideally, but using empty string for init
  roomDetails: null, // 会议室
  unionDebugType: UnionDebugTypeEnum.NO_RECORD, // 联调记录 - 无需记录
  unionDebugInfo: '', // unionDebugMeetingRecordDTO的json字符串
  unionDebugMeetingRecordDTO: {
    unionDebugTime: '', // 联调时间
    timeRange: [], // 开会时间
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
  receptionInfo: '', // meetingReceptionDTO的json字符串
  meetingReceptionDTO: {
    hostUnit: '五院深圳东方红',
    receptionPerson: '',
    visitReason: '',
    visitorUnit: '',
    visitorName: '',
    visitTime: '',
    receptionLocation: '',
  },
  remark: '', // 备注
})

const formRef = ref<any>(null)

// 关闭弹窗
const handleClose = () => {
  meetingSystemStore.setCurrentMeetingRoomId('')
}

// 提交表单
const handleSubmit = () => {
  console.log('form', form)
  formRef.value.validate(async (valid: boolean) => {
    if (valid) {
      const params = cloneDeep(form)
      /* 院信息中心对接联调 */
      if (
        params.unionDebugType ===
        UnionDebugTypeEnum.ACADEMY_INFO_CENTER_DOCKING_DEBUGGING
      ) {
        params.unionDebugInfo = JSON.stringify(
          params.unionDebugMeetingRecordDTO
        )
      }
      /* 深研院对接联调 */
      if (
        params.unionDebugType ===
        UnionDebugTypeEnum.SHENZHEN_ACADEMY_DOCKING_DEBUGGING
      ) {
        params.unionDebugInfo = JSON.stringify(
          params.unionDebugMeetingRecordDTO
        )
      }
      /* 是否上级领导来访 */
      if (params.whetherSuperiorLeadersVisit) {
        params.receptionInfo = JSON.stringify(params.meetingReceptionDTO)
      }

      params.applyCopyUserIds = getLeafNodes(params.applyCopyUserIds)
      params.collaboratorUserIds = getLeafNodes(params.collaboratorUserIds)
      params.hostUserId = Array.isArray(params.hostUserId)
        ? params.hostUserId[params.hostUserId.length - 1]
        : params.hostUserId
      params.meetingJoinUserIdsList = getLeafNodes(
        params.meetingJoinUserIdsList
      )
      params.meetingRoomId = meetingSystemStore.currentMeetingRoomId
      params.startTime = form.roomDetails.timeRange[0]
      params.endTime = form.roomDetails.timeRange[1]

      console.log('提交表单:', params)

      // const { status } = await saveMeetingApi(params)
      // if (status) {
      //   ElMessage.success('发起会议成功')
      //   visible.value = false
      //   resetForm()
      //   eventbus.$emit('updateRoomList')
      // }
    }
  })
}

/**
 * 写个函数，返回级联数组（二维数组）的叶子节点组成的数组
 */
const getLeafNodes = (arr: string[][] | string[] = []) => {
  if (Array.isArray(arr[0])) {
    return arr.map((e) => e[e.length - 1])
  }
  return arr || []
}

const openInitiateConference = (data: {
  roomDetails: MeetingRoomItemTransform
  timeRange: string
}) => {
  console.log('openInitiateConference', data)
  resetForm()
  form.roomDetails = data.roomDetails

  form.hostUserId = userStore.userInfo?.userId ?? '' // 默认使用当前登录用户
  form.applyCopyUserIds = data.roomDetails.applyCopyUserIds

  visible.value = true
  form.roomDetails.timeRange = data.timeRange.split(' - ')
  form.unionDebugMeetingRecordDTO.timeRange = data.timeRange.split(' - ')
}

const resetForm = () => {
  form.subject = ''
  form.topic = ''
  form.hostUserId = ''
  form.meetingJoinUserIdsList = []
  form.collaboratorUserIds = []
  form.chargeDeptId = ''
  form.applyCopyUserIds = []
  form.notifyWay = 1
  form.warnWays = WarnWaysEnum.BEFORE_FIFTEEN_MIN
  form.whetherInSecret = false
  form.whetherReportApply = false
  form.whetherVideo = false
  form.doubleStreamType = DoubleStreamTypeEnum.NO_DOUBLE_STREAM
  form.unionDebugTime = ''
  form.roomDetails = null
  form.unionDebugType = UnionDebugTypeEnum.NO_RECORD
  form.unionDebugInfo = ''
  form.unionDebugMeetingRecordDTO = {
    unionDebugTime: '',
    timeRange: [],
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
  form.receptionInfo = ''
  form.meetingReceptionDTO = {
    hostUnit: '五院深圳东方红',
    receptionPerson: '',
    visitReason: '',
    visitorUnit: '',
    visitorName: '',
    visitTime: '',
    receptionLocation: '',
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
:deep(.el-dialog) {
  margin-top: 10vh;
}
:deep(.el-form) {
  max-height: calc(80vh - 160px);
  overflow-y: auto;
}
</style>
