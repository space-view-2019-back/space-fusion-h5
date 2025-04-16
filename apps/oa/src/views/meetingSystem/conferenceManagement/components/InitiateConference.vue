<template>
  <Dialog
    v-model:visible="visible"
    :close-on-click-modal="false"
    :title="type === 'add' ? '发起会议' : '编辑会议'"
    destroy-on-close
    fullscreen
    class="reative"
    @close="close"
  >
    <ConferenceForm
      v-if="visible"
      ref="formRef"
      :form="meetingForm"
      :meetingTemplate="meetingTemplate"
      :class="{
        'mobile-conference-form max-h-[84vh] overflow-scroll':
          appStore.isMobile,
        'conference-form': !appStore.isMobile,
      }"
    />
    <template #footer>
      <div
        class="mt-4 flex w-full gap-2"
        :class="{
          'fixed right-0 bottom-4 left-0 bg-(--bg-page) p-[8px]':
            appStore.isMobile,
        }"
      >
        <Button class="ml-auto" @click="visible = false">取消</Button>
        <Button type="primary" @click="handleSubmit">发起</Button>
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
    :width="appStore.isMobile ? '90%' : '30%'"
  >
    <ExamineProcess
      :hideType="!meetingForm.whetherVideo && 5"
      :templateList="newMeetingTemplate"
      :visible="visibleExamineProcess"
      @cancel="visibleExamineProcess = false"
      @confirm="submitConfirm"
      class="dialog-examine-process"
    />
  </Dialog>
</template>

<script setup lang="ts">
import { cloneDeep } from 'lodash-es'

import { nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue'

import { ElLoading, ElMessage } from 'element-plus'

import { Button, Dialog } from '@monorepo/ui'

import { MeetingRoomItemTransform } from '@/api/oa-official-manage/types/meetingRoomType'
import { useUserStore } from '@/store'
import { useAppStore } from '@/store'
import { useMeetingSystemStore } from '@/store/modules/meetingSystem'
import eventbus from '@/utils/eventbus'
import ExamineProcess from '@/views/documentManage/components/ExamineProcess.vue'
import { NodeType } from '@/views/documentManage/enum'

import { useMeeting } from '../hooks/meeting'
import ConferenceForm from './ConferenceForm.vue'

const visible = ref(false)
const visibleExamineProcess = ref(false)
const type = ref<'add' | 'update'>('add')

const appStore = useAppStore()

const {
  meetingForm,
  saveMeeting,
  saveMeetingLoading,
  meetingTemplate,
  restMeetingForm,
} = useMeeting()

const MSStore = useMeetingSystemStore()
const UserStore = useUserStore()

// 表单数据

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
    handleChange(_key, item)
  }
}
// 提交表单
const newMeetingTemplate = ref<any>([])
const handleSubmit = () => {
  if (_roomDetails.value?.needApply) {
    newMeetingTemplate.value = cloneDeep(meetingTemplate.value)
    // 需要申请
    newMeetingTemplate.value.forEach((item: any) => {
      if (item.applyKey == 'meeting_apply') {
        // @ts-ignore
        let ids: any = _roomDetails.value?.applyUserIds
        setHandleInfos(ids, item)
      }

      if (item.applyKey == 'meeting_device_complete') {
        if (meetingForm.value?.whetherVideo) {
          // @ts-ignore
          let ids: any = _roomDetails.value?.serviceStaffUserIds
          setHandleInfos(ids, item)
        }
      }

      if (item.applyKey == 'meeting_submit_user') {
        if (meetingForm.value?.whetherVideo) {
          // @ts-ignore
          let ids: any = UserStore.userInfo?.userId
          if (ids) {
            setHandleInfos(ids, item)
          }

          // @ts-ignore
          let ids2: any = _roomDetails.value?.collaboratorUserIds
          if (ids2) {
            setHandleInfos(ids2, item)
          }

          item.handleInfos = item.handleInfos.filter(
            (item: any, index: number, self: any) =>
              index === self.findIndex((t: any) => t.id === item.id)
          )
        }
      }
    })

    // newMeetingTemplate.value = newMeetingTemplate.value.filter((i: any) => {
    //   if (!meetingForm.value.whetherVideo && i.nodeType == 5) {
    //     return false
    //   }
    //   return true
    // })
    // @ts-ignore
    meetingForm.value.processDTO.nodeVos = newMeetingTemplate
    meetingForm.value.meetingRoomId = _roomDetails.value?.id || ''
    console.log(_roomDetails.value, '----_roomDetails.value----')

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
  console.log(_roomDetails.value, '----_roomDetails.value----')

  // 会议室id
  meetingForm.value.meetingRoomId = _roomDetails.value?.id || ''

  formRef.value.validate((valid: boolean) => {
    if (valid) {
      // 不需要申请
      saveMeeting(() => {
        visible.value = false
        visibleExamineProcess.value = false
        eventbus.$emit('refreshConferenceList')
      })
    }
  })
}

const _roomDetails = ref<MeetingRoomItemTransform>()

const openInitiateConference = (data?: any) => {
  visible.value = true
  _roomDetails.value = undefined
  restMeetingForm()

  eventbus.$on(
    'reselectConferenceRoom',
    (data: { roomDetails: MeetingRoomItemTransform; isNotice: boolean }) => {
      _roomDetails.value = cloneDeep(data.roomDetails)
      if (data.isNotice) {
        ElMessage.success('会议发生变化，默认抄送人院已重置')
      }
    }
  )
}

const close = () => {
  MSStore.setCurrentMeetingRoomId('')
  MSStore.setCurrentMeetingRoomTimeRange([])
  eventbus.$off('reselectConferenceRoom')
}

onMounted(() => {
  eventbus.$on('showInitiateConference', openInitiateConference)
})
onBeforeUnmount(() => {
  eventbus.$off('showInitiateConference')
  eventbus.$off('reselectConferenceRoom')
})

defineExpose({
  visible,
  openInitiateConference,
})
</script>

<style lang="scss" scoped>
:deep(.conference-form) {
  height: calc(100vh - 140px);
  width: 100%;
  padding: 12px 20%;
  overflow-y: auto;
}

:deep(.mobile-conference-form) {
  // height: calc(100vh - 140px);
  height: auto !important;
  width: 100% !important;
  margin-left: 0 !important;
  padding: 0 12px;
  overflow-y: visible !important;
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
