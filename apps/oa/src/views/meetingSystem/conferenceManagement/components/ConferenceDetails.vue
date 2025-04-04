<template>
  <div>
    <Dialog
      v-model:visible="visible"
      width="90%"
      :close-on-click-modal="false"
      title="详情"
    >
      <div class="flex" id="conference-details">
        <ConferenceForm
          class="w-1/2"
          ref="formRef"
          :form="form"
          :meetingTemplate="[]"
          :roomdata="roomDetails"
          conferenceRoomItemType="Details"
        />
        <div class="max-h-[calc(80vh-160px)] w-1/2 overflow-y-auto px-3">
          <FlowTimeLine
            :templateList="processNodeList"
            :visible="visible"
            :processInfo="processInfo"
            @apply-node="getSendDetail"
          />
        </div>
      </div>
      <template #footer>
        <div class="mt-4 flex w-full gap-2">
          <Popconfirm
            v-if="isEnd"
            title="确定取消会议吗？"
            @confirm="handleCancelMeetingConfirm"
          >
            <template #reference>
              <Button class="mr-auto" type="danger">取消会议</Button>
            </template>
          </Popconfirm>
          <Button class="ml-auto" @click="visible = false">关闭</Button>
          <Button
            v-if="isEnd"
            class="ml-auto"
            @click="handleSubmit"
            type="primary"
          >
            确定
          </Button>
        </div>
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'

import { ElLoading } from 'element-plus'
import { ElMessage } from 'element-plus'

import { Button, Dialog, Popconfirm } from '@monorepo/ui'

import { getSendDetailApi } from '@/api/oa-official-manage/documentManage'
import {
  getMeetingDetailApi,
  removeProcessApi,
} from '@/api/oa-official-manage/managementMeetings'
import { cancelMeetingApi } from '@/api/oa-official-manage/managementMeetings'
import {
  DoubleStreamType,
  NotifyWay,
  SaveMeetingData,
  Status,
  UnionDebugType,
} from '@/api/oa-official-manage/managementMeetings/types'
import { listPageApi } from '@/api/oa-official-manage/meetingRoom'
import { MeetingRoomItemTransform } from '@/api/oa-official-manage/types/meetingRoomType'
import { useUserStore } from '@/store'
import { useMeetingSystemStore } from '@/store/modules/meetingSystem'
import eventbus from '@/utils/eventbus'
import { ProcessStatus } from '@/views/documentManage/enum'

import { getStatusTagType } from '../hooks'
import { useMeeting } from '../hooks/meeting'
import ConferenceForm from './ConferenceForm.vue'
import FlowTimeLine from './FlowTimeLine.vue'

const visible = ref(false)
const type = ref<'add' | 'update'>('add')

const MSStore = useMeetingSystemStore()
const User = useUserStore()
const {
  setMeetingForm,
  saveMeeting,
  meetingForm: form,
  restMeetingForm,
} = useMeeting()

const isEnd = computed(() => {
  return getStatusTagType(form.value).status == 'end'
})

// 表单数据
// const form = reactive<any>({
//   id: '',
//   applyCopyUserIds: '', // 抄送人
//   endTime: '', // 会议结束时间
//   hostUserId: '', // 主持人
//   meetingJoinUserIdsList: [], // 参会人
//   meetingRoomId: '', // 会议室id
//   notifyWay: 0, // 提醒方式
//   startTime: '', // 会议开始时间
//   subject: '', // 会议主题
//   topic: '', // 会议议题
//   warnWays: '["15"]', // 提醒时机
//   chargeDeptId: '', // 承办部门
//   whetherReportApply: false, // 是否需要报批
//   whetherInSecret: false, // 是否涉密会议
//   whetherNoPaper: false, // 是否无纸化会议
//   whetherSuperiorLeadersVisit: false, // 是否上级领导来访
//   collaboratorUserIds: '', // 协作人员
//   whetherVideo: false, // 是否内网视频会议
//   remark: '', // 备注
//   unionDebugType: UnionDebugType.NoRecord, // 联调类型
//   doubleStreamType: DoubleStreamType.ReceiveDoubleStream, // 视频双流类型
//   unionDebugTime: '', // 视频双流联调时间
// })

const formRef = ref<any>(null)

// 提交表单
const handleSubmit = () => {
  formRef.value.validate((valid: boolean) => {
    console.log(valid, 'valid')

    if (valid) {
      console.log('提交表单:', form)
      visible.value = false
    }
  })
}

const processNodeList = ref<any[]>([])
const processInfo = ref<any>({})
const getSendDetail = async () => {
  const loadingInstance = ref()

  if (document.getElementById('conference-details') as HTMLElement) {
    loadingInstance.value = ElLoading.service({
      target: document.getElementById('conference-details') as HTMLElement,
    })
  }
  try {
    const res = await getSendDetailApi('', form.value.id || '')
    if (res.status) {
      processNodeList.value = res.info.processNodeList
      processInfo.value = res.info
    }
  } catch (error) {
    console.log(error)
  } finally {
    if (loadingInstance.value) {
      setTimeout(() => {
        loadingInstance.value.close()
      }, 100)
    }
  }
}

// 撤销按钮
const showRevoke = computed(() => {
  // 判断是否是本人创建
  return (
    processInfo.value.submitUser?.id == User.userInfo?.userId &&
    // 不是撤销状态
    processInfo.value.processStatus != ProcessStatus.REVOKED &&
    // 不是拒绝状态
    processInfo.value.processStatus != ProcessStatus.REJECTED &&
    // 不是完成状态
    processInfo.value.processStatus != ProcessStatus.COMPLETED
  )
})

const roomDetails = ref<MeetingRoomItemTransform>()
const openConferenceDetails = async (data?: any) => {
  visible.value = true
  if (!MSStore.meetingList.length) {
    await getRoomList()
  }
  if (data) {
    type.value = 'update'

    roomDetails.value = MSStore.meetingList.find(
      (item: any) => item.id == data.meetingRoomId
    )

    const parseDatas = [
      'applyCopyUserIds',
      'meetingJoinUserIdsList',
      'collaboratorUserIds',
      'warnWays',
    ]

    Object.keys(form.value).forEach((key) => {
      if (key == 'meetingJoinUserIdsList') {
        // 兼容后端字段
        form.value[key] = JSON.parse(data['meetingJoinUserIds'])
      } else if (parseDatas.includes(key)) {
        form.value[key] = JSON.parse(data[key])
      } else if (data[key] !== undefined) {
        form.value[key] = data[key]
      }

      if (key == 'warnWays') {
        form.value['warnWayList'] = JSON.parse(data[key])
      }
    })

    // @ts-ignore
    roomDetails.value.timeRange = [data.startTime, data.endTime]
    MSStore.setCurrentMeetingRoomTimeRange([data.startTime, data.endTime])

    console.log(form, 'form')
    console.log(roomDetails.value, 'roomDetails.value')
    getSendDetail()
  } else {
    type.value = 'add'
    resetForm()
  }
}

const resetForm = () => {
  restMeetingForm()
  setTimeout(() => {
    formRef.value?.clearValidate()
  }, 50)
}

const getRoomList = async () => {
  const { status, info } = await listPageApi({
    current: 1,
    size: 100,
  })
  if (status) {
    const data = info.records.map((item) => ({
      ...item,
      responsibleUserIds: JSON.parse(item.responsibleUserIds || '[]'),
      applyUserIds: JSON.parse(item.applyUserIds || '[]'),
      applyCopyUserIds: JSON.parse(item.applyCopyUserIds || '[]'),
      meetingRoomDeviceIds: JSON.parse(item.meetingRoomDeviceIds || '[]'),
      serviceStaffUserIds: JSON.parse(item.serviceStaffUserIds || '[]'),
    }))
    MSStore.setMeetingList(data)
  }
}

const confirmDialogVisible = ref(false)
const confirmDialogLoading = ref(false)
const handleCancelMeetingConfirm = async () => {
  confirmDialogLoading.value = true
  const res = await cancelMeetingApi(form.value.id)
  if (res.status) {
    ElMessage.success('取消会议成功')
    confirmDialogVisible.value = false
    confirmDialogLoading.value = false
    visible.value = false
    eventbus.$emit('refreshConferenceList')
  } else {
    ElMessage.error('取消会议失败')
  }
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
