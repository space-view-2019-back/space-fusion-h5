<template>
  <div>
    <Dialog
      v-model:visible="visible"
      width="90%"
      :close-on-click-modal="false"
      title="详情"
    >
      <div class="flex">
        <ConferenceForm
          class="w-1/2"
          ref="formRef"
          :form="form"
          :meetingTemplate="[]"
          :roomdata="roomDetails"
        />
        <div class="max-h-[calc(80vh-160px)] w-1/2 overflow-y-auto px-3">
          <FlowTimeLine />
        </div>
      </div>
      <template #footer>
        <div class="mt-4 flex w-full gap-2">
          <Popconfirm title="确定删除会议室吗？" @confirm="handleDelete">
            <template #reference>
              <Button class="mr-auto" type="danger">删除会议</Button>
            </template>
          </Popconfirm>
          <Button class="ml-auto" @click="visible = false">取消</Button>
          <Button type="primary" @click="handleSubmit">确定</Button>
        </div>
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, reactive, ref } from 'vue'

import { Button, Dialog, Popconfirm } from '@monorepo/ui'

import { getMeetingDetailApi } from '@/api/oa-official-manage/managementMeetings'
import {
  DoubleStreamType,
  NotifyWay,
  SaveMeetingData,
  Status,
  UnionDebugType,
} from '@/api/oa-official-manage/managementMeetings/types'
import { MeetingRoomItemTransform } from '@/api/oa-official-manage/types/meetingRoomType'
import { useMeetingSystemStore } from '@/store/modules/meetingSystem'
import eventbus from '@/utils/eventbus'

import ConferenceForm from './ConferenceForm.vue'
import FlowTimeLine from './FlowTimeLine.vue'

const visible = ref(false)
const type = ref<'add' | 'update'>('add')

const MSStore = useMeetingSystemStore()

// 表单数据
const form = reactive<any>({
  applyCopyUserIds: '', // 抄送人
  endTime: '', // 会议结束时间
  hostUserId: '', // 主持人
  meetingJoinUserIdsList: [], // 参会人
  meetingRoomId: '', // 会议室id
  notifyWay: 0, // 提醒方式
  startTime: '', // 会议开始时间
  subject: '', // 会议主题
  topic: '', // 会议议题
  warnWays: '15', // 提醒时机
  chargeDeptId: '', // 承办部门
  whetherReportApply: false, // 是否需要报批
  whetherInSecret: false, // 是否涉密会议
  whetherNoPaper: false, // 是否无纸化会议
  whetherSuperiorLeadersVisit: false, // 是否上级领导来访
  collaboratorUserIds: '', // 协作人员
  whetherVideo: false, // 是否内网视频会议
  remark: '', // 备注
  unionDebugType: UnionDebugType.NoRecord, // 联调类型
  doubleStreamType: DoubleStreamType.ReceiveDoubleStream, // 视频双流类型
})

const formRef = ref<any>(null)

// 提交表单
const handleSubmit = () => {
  formRef.value.validate((valid: boolean) => {
    if (valid) {
      console.log('提交表单:', form)
      visible.value = false
    }
  })
}

const getMeetingDetail = async () => {}

const roomDetails = ref<MeetingRoomItemTransform>()
const openConferenceDetails = (data?: any) => {
  console.log('openConferenceDetails', data)
  visible.value = true
  if (data) {
    type.value = 'update'
    roomDetails.value = MSStore.meetingList.find(
      (item: any) => item.id == data.meetingRoomId
    )

    const parseDatas = [
      'applyCopyUserIds',
      'meetingJoinUserIdsList',
      'collaboratorUserIds',
    ]

    Object.keys(form).forEach((key) => {
      if (key == 'meetingJoinUserIdsList') {
        // 兼容后端字段
        form[key] = JSON.parse(data['meetingJoinUserIds'])
      } else if (parseDatas.includes(key)) {
        form[key] = JSON.parse(data[key])
      } else if (data[key] !== undefined) {
        form[key] = data[key]
      }
    })

    console.log(form, 'form')
  } else {
    type.value = 'add'
    resetForm()
  }
}

const resetForm = () => {
  form.externalMeeting = '否'
  form.leaderApproval = '否'
  form.meetingTitle = ''
  form.meetingAgenda = ''
  form.videoConference = '否'
  form.contactTime = ''
  form.paperless = '否'
  form.confidential = '否'
  form.bilingual = '否'
  form.isSelected = false
  form.needReport = '否'
  form.roomDetails = {
    id: 1,
    roomName: '第一会议室',
    capacity: 100,
    equipment: ['投影仪', '外网视频会议', '局域网电话', '无纸化会议'],
    ip: '12.35.457.112',
    dateTime: '2025-03-24 8:00 至 2025-03-24 10:00',
    duration: '2小时',
    location: '卫星大厦 3楼 315室，318室',
    manager: ['张鑫', '刘天'],
    approver: ['王小明'],
    cc: ['张三', '赵钱', '刘天'],
    serviceStaff: ['张三', '赵钱', '刘天'],
    status: true,
  }
  form.department = ''
  form.host = ''
  form.participants = []
  form.cc = []
  form.notificationMethod = 'dingding'
  form.reminder = '提前15分钟'
  form.remark = ''

  setTimeout(() => {
    formRef.value?.clearValidate()
  }, 50)
}

const handleDelete = () => {
  console.log('删除会议')
}

onMounted(() => {
  eventbus.$on('openConferenceDetails', openConferenceDetails)
})
onBeforeUnmount(() => {
  eventbus.$off('openConferenceDetails')
})

defineExpose({
  visible,
  openConferenceDetails,
})
</script>

<style lang="scss" scoped>
:deep(.el-dialog) {
  margin-top: 10vh;
  // background-color: var(--bg-page);
}
:deep(.el-form) {
  max-height: calc(80vh - 160px);
  overflow-y: auto;
}
</style>
