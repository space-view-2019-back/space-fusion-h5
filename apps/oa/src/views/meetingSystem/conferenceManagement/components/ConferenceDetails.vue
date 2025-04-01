<template>
  <div>
    <Dialog
      v-model:visible="visible"
      width="90%"
      :close-on-click-modal="false"
      title="详情"
    >
      <div class="flex">
        <ConferenceForm class="w-1/2" ref="formRef" :form="form" />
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

import eventbus from '@/utils/eventbus'

import ConferenceForm from './ConferenceForm.vue'
import FlowTimeLine from './FlowTimeLine.vue'

const visible = ref(false)
const type = ref<'add' | 'update'>('add')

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

// 提交表单
const handleSubmit = () => {
  formRef.value.validate((valid: boolean) => {
    if (valid) {
      console.log('提交表单:', form)
      visible.value = false
    }
  })
}

const openConferenceDetails = (data?: any) => {
  console.log('openConferenceDetails', data)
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
