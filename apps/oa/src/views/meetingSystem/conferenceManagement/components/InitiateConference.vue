<template>
  <div>
    <Dialog
      v-model:visible="visible"
      width="1200px"
      :close-on-click-modal="false"
      :title="type === 'add' ? '发起会议' : '编辑会议'"
    >
      <ConferenceForm
        ref="formRef"
        :form="meetingForm"
        :meetingTemplate="meetingTemplate"
        @change-room-details="handleChangeRoomDetails"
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
        :templateList="newMeetingTemplate"
        :visible="visibleExamineProcess"
        @cancel="visibleExamineProcess = false"
        @confirm="submitConfirm"
      />
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { cloneDeep } from 'lodash-es'

import { onBeforeUnmount, onMounted, reactive, ref } from 'vue'

import { Button, Dialog } from '@monorepo/ui'

import { MeetingRoomItemTransform } from '@/api/oa-official-manage/types/meetingRoomType'
import { useUserStore } from '@/store'
import { useMeetingSystemStore } from '@/store/modules/meetingSystem'
import eventbus from '@/utils/eventbus'
import ExamineProcess from '@/views/documentManage/components/ExamineProcess.vue'
import { NodeType } from '@/views/documentManage/enum'

import { useMeeting } from '../hooks/meeting'
import ConferenceForm from './ConferenceForm.vue'

const visible = ref(false)
const visibleExamineProcess = ref(false)
const type = ref<'add' | 'update'>('add')

const { meetingForm, saveMeeting, saveMeetingLoading, meetingTemplate } =
  useMeeting()

const MSStore = useMeetingSystemStore()
const UserStore = useUserStore()

// 表单数据
const form = reactive<any>({
  externalMeeting: '否',
  leaderApproval: '否',
  meetingTitle: '',
  meetingAgenda: '',
  videoConference: '否',
  contactTime: '',
  paperless: '否',
  confidential: '否',
  bilingual: '否',
  isSelected: false,
  needReport: '否',
  roomDetails: null,
  department: '',
  host: '',
  participants: [],
  cc: [],
  notificationMethod: 'dingding',
  reminder: '提前15分钟',
  remark: '',
})

const formRef = ref<any>(null)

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
    const user = findUser(MSStore.userSelect, val)
    if (Array.isArray(item.handleInfos)) {
      item.handleInfos.push({
        ...user,
        id: user.value,
      })
    }
  }
}

const setHandleInfos = (ids: string[], item: any, key?: string) => {
  if (Array.isArray(ids)) {
    ids.forEach((id: string) => {
      let _key = UserStore.findPathByValue(MSStore.userSelect, id)
      handleChange(_key, item)
    })
  } else {
    let _key = UserStore.findPathByValue(MSStore.userSelect, ids)
    console.log('-----------_key-------------------', ids, _key, item, key)
    handleChange(_key, item)
  }
}
// 提交表单
const newMeetingTemplate = ref<any>([])
const handleSubmit = () => {
  console.log(_roomDetails.value, '_roomDetails.value')
  if (_roomDetails.value?.needApply) {
    newMeetingTemplate.value = cloneDeep(meetingTemplate.value)
    // 需要申请
    newMeetingTemplate.value.forEach((item: any) => {
      if (item.applyKey == 'meeting_apply') {
        // @ts-ignore
        let ids: any = _roomDetails.value?.applyUserIds
        setHandleInfos(ids, item)
      }

      if (item.applyKey == 'meeting_submit_user') {
        // @ts-ignore
        let ids: any = _roomDetails.value?.meetingVoList[0].collaboratorUserIds
        if (ids.includes('[')) {
          setHandleInfos(JSON.parse(ids), item, 'meeting_submit_user')

          console.log(item, '-----------')
        } else {
          setHandleInfos(ids, item)
        }
      }

      if (item.applyKey == 'meeting_device_complete') {
        // @ts-ignore
        let ids: any = _roomDetails.value?.serviceStaffUserIds
        setHandleInfos(ids, item)
      }

      if (item.applyKey == 'meeting_cc') {
        // @ts-ignore
        let ids: any = _roomDetails.value?.applyCopyUserIds
        setHandleInfos(ids, item)
      }

      if (item.applyKey == 'meeting_submit_user') {
        // @ts-ignore
        let ids: any = _roomDetails.value?.meetingVoList[0].promoterUserId
        setHandleInfos(ids, item)

        // @ts-ignore
        let ids2: any = _roomDetails.value?.collaboratorUserIds
        setHandleInfos(ids2, item)
      }
    })

    // @ts-ignore
    meetingForm.value.processDTO.nodeVos = newMeetingTemplate
    // 会议室id
    meetingForm.value.meetingRoomId = _roomDetails.value?.id || ''
    // 开始时间
    meetingForm.value.startTime = _roomDetails.value?.startTime || ''
    // 结束时间
    meetingForm.value.endTime = _roomDetails.value?.endTime || ''

    formRef.value.validate((valid: boolean) => {
      if (valid) {
        // 不需要申请
        visibleExamineProcess.value = true
      }
    })
  } else {
    submitConfirm()
  }
}

const submitConfirm = () => {
  // 会议室id
  meetingForm.value.meetingRoomId = _roomDetails.value?.id || ''
  // 开始时间
  meetingForm.value.startTime = _roomDetails.value?.startTime || ''
  // 结束时间
  meetingForm.value.endTime = _roomDetails.value?.endTime || ''

  formRef.value.validate((valid: boolean) => {
    if (valid) {
      // 不需要申请
      saveMeeting(() => {
        visible.value = false
        visibleExamineProcess.value = false
      })
    }
  })
}

const _roomDetails = ref<MeetingRoomItemTransform>()
eventbus.$on('backToConferenceManagement', (data: MeetingRoomItemTransform) => {
  _roomDetails.value = cloneDeep(data)
  openInitiateConference()
})

const openInitiateConference = (data?: any) => {
  visible.value = true
  if (data) {
    type.value = 'update'
    Object.keys(form).forEach((key) => {
      if (data[key] !== undefined) {
        form[key] = data[key]
      }
    })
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

onMounted(() => {
  eventbus.$on('openInitiateConference', openInitiateConference)
})
onBeforeUnmount(() => {
  eventbus.$off('openInitiateConference')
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
