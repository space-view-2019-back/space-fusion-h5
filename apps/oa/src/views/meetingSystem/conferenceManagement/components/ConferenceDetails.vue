<template>
  <div>
    <Dialog
      v-model:visible="visible"
      :close-on-click-modal="false"
      title="详情"
      destroy-on-close
      fullscreen
      :show-close="showType != 'h5'"
      @close="dialogClose"
    >
      <div
        class="flex"
        id="conference-details"
        :class="{
          'max-h-[84vh] flex-wrap overflow-auto': appStore.isMobile,
          'gap-x-[40px] px-[40px]': !appStore.isMobile,
        }"
      >
        <ConferenceForm
          class="w-full px-[10px] md:w-1/2"
          :class="{
            'mx-auto': !processNodeList.length,
            'mobile-conference-details': appStore.isMobile,
          }"
          ref="formRef"
          :form="form"
          :meetingTemplate="[]"
          :roomdata="roomDetails"
          :type="type"
          :showType="showType"
          conferenceRoomItemType="Details"
        />
        <div
          class="max-h-[calc(100vh-140px)] w-full overflow-y-auto px-3 md:w-1/2"
          v-if="processNodeList.length"
          :class="{ '!max-h-none': appStore.isMobile }"
        >
          <FlowTimeLine
            :templateList="processNodeList"
            :agreeType="agreeType"
            :visible="visible"
            :processInfo="processInfo"
            @apply-node="getSendDetail"
            @change-txt="changeTxt"
          />
        </div>
      </div>
      <template #footer>
        <div
          class="mt-4 flex w-full gap-2"
          v-if="canApply || showEdit"
          :class="{
            'fixed right-0 bottom-0 left-0 z-9999999 bg-(--bg-page) p-[8px]':
              appStore.isMobile,
          }"
        >
          <Button
            class="mr-auto"
            v-if="showRevoke"
            type="danger"
            @click="confirmDialogVisible = true"
          >
            取消会议
          </Button>
          <div v-else class="flex-1"></div>
          <div class="flex justify-end">
            <div v-if="processInfo.nodeId">
              <Button
                @click="handleReject"
                type="danger"
                v-if="agreeType != ProcessStatus.REJECTED || !agreeType"
              >
                拒绝
              </Button>
              <Button
                @click="handleApply"
                type="success"
                v-if="agreeType != ProcessStatus.COMPLETED || !agreeType"
              >
                同意
              </Button>
              <Button
                @click="handleApplyNode"
                type="primary"
                :disabled="!agreeType"
                :loading="loading"
                v-if="agreeType"
              >
                提交
              </Button>
            </div>

            <Button
              class="ml-[12px]"
              @click="handleUpdate"
              type="primary"
              v-if="!isUpdate && showEdit && showType != 'h5'"
            >
              编辑
            </Button>
            <Button
              v-else-if="showEdit && showType != 'h5'"
              class="ml-[12px]"
              @click="handleUpdateMeeting"
              type="success"
            >
              保存
            </Button>
          </div>
        </div>
        <div
          v-else-if="appStore.isMobile && showType != 'h5'"
          :class="{
            'fixed right-0 bottom-0 left-0 z-9999999 bg-(--bg-page) p-[8px]':
              appStore.isMobile,
          }"
        >
          <Button class="ml-auto" @click="visible = false">关闭</Button>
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
      :class="[saveMeetingLoading ? 'use-vxe-loading' : '']"
      :width="appStore.isMobile ? '90%' : '30%'"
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

    <ConfirmDialog
      v-model:visible="confirmDialogVisible"
      :title="`确定取消会议吗？`"
      :confirm-text="`确定`"
      :confirm-type="`danger`"
      :loading="confirmDialogLoading"
      @confirm="handleCancelMeetingConfirm"
      :width="appStore.isMobile ? '90%' : '30%'"
    />
  </div>
</template>

<script setup lang="ts">
import { cloneDeep } from 'lodash-es'

import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { ElLoading, ElMessage } from 'element-plus'

import { Button, ConfirmDialog, Dialog } from '@monorepo/ui'

import FlowTimeLine from '@oa/components/FlowTimeLine.vue'

import { getSendDetailApi } from '@oa/api/space-cloud-office-platform/documentManage'
import { applyNodeApi } from '@oa/api/space-cloud-office-platform/documentManage'
import { cancelMeetingApi } from '@oa/api/space-cloud-office-platform/managementMeetings'
import {
  SaveMeetingData,
  UnionDebugType,
} from '@oa/api/space-cloud-office-platform/managementMeetings/types'
import { listPageApi } from '@oa/api/space-cloud-office-platform/meetingRoom'
import { MeetingRoomItemTransform } from '@oa/api/space-cloud-office-platform/types/meetingRoomType'
import { useAppStore, useUserStore } from '@oa/store'
import { useMeetingSystemStore } from '@oa/store/modules/meetingSystem'
import eventbus from '@oa/utils/eventbus'
import ExamineProcess from '@oa/views/documentManage/components/ExamineProcess.vue'
import { ProcessStatus } from '@oa/views/documentManage/enum'

import { useMeeting } from '../hooks/meeting'
import ConferenceForm from './ConferenceForm.vue'

const appStore = useAppStore()

const type = ref<'add' | 'update' | 'disable'>('add')

const MSStore = useMeetingSystemStore()
const User = useUserStore()

const emit = defineEmits(['applyNode', 'onBeforeMount'])

const props = defineProps({
  showType: {
    type: String,
    default: '',
  },
  // 是否从会议室管理页面进入
  fromMeetingRoom: {
    type: Boolean,
    default: false,
  },
})

const visible = ref()

watch(
  [() => props.showType],
  () => {
    if (props.showType == 'h5') {
      visible.value = true
    }
  },
  {
    immediate: true,
  }
)

const {
  meetingForm: form,
  restMeetingForm,
  updateMeeting,
  meetingTemplate, // 会议模板
  saveMeetingLoading,
  getTemplateConfig, // 获取会议模板
} = useMeeting('details')

const isUpdate = ref(false)
const handleUpdate = () => {
  isUpdate.value = true
  type.value = 'add'
  // 设置编辑会议ID
  MSStore.setIsEditMeetingId(form.value.id || '')
}

const visibleExamineProcess = ref(false)
const newMeetingTemplate = ref<any>([])
const handleUpdateMeeting = () => {
  if (oldForm.value) {
    if (
      oldForm.value.meetingRoomId != form.value.meetingRoomId ||
      oldForm.value.startTime != form.value.startTime ||
      oldForm.value.endTime != form.value.endTime ||
      oldForm.value.whetherVideo != form.value.whetherVideo ||
      // 会议是取消状态
      // @ts-ignore
      oldForm.value.status == '99' ||
      // 会议是拒绝状态
      // @ts-ignore
      oldForm.value.status == '30'
    ) {
      const { handleSubmit } = useHandleSubmit()
      handleSubmit()
      return
    }
  }

  submitConfirm() // 更新会议
}

const useHandleSubmit = () => {
  const handleSubmit = () => {
    newMeetingTemplate.value = cloneDeep(meetingTemplate.value)

    console.log('会议模板: ', newMeetingTemplate.value)

    // 需要申请
    newMeetingTemplate.value.forEach((item: any) => {
      if (item.applyKey == 'meeting_apply') {
        // @ts-ignore
        let ids: any = roomDetails.value?.applyUserIds
        setHandleInfos(ids, item)
      }

      if (item.applyKey == 'meeting_device_complete') {
        if (form.value?.whetherVideo) {
          // @ts-ignore
          let ids: any = roomDetails.value?.serviceStaffUserIds
          setHandleInfos(ids, item)
        }
      }

      if (item.applyKey == 'meeting_submit_user') {
        if (form.value?.whetherVideo) {
          // @ts-ignore
          let ids: any = User.userInfo?.userId
          if (ids) {
            setHandleInfos(ids, item)
          }

          // @ts-ignore
          let ids2: any = roomDetails.value?.collaboratorUserIds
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
    // @ts-ignore
    form.value.processDTO.nodeVos = newMeetingTemplate
    form.value.meetingRoomId = roomDetails.value?.id || ''

    formRef.value.validate((valid: boolean) => {
      if (valid) {
        visibleExamineProcess.value = true
      }
    })
  }

  const setHandleInfos = (ids: string[], item: any, key?: string) => {
    if (Array.isArray(ids)) {
      ids.forEach((id: string) => {
        let _key = User.findPathByValue(MSStore.userSelect, id)
        handleChange(_key, item)
      })
    } else {
      let _key = User.findPathByValue(MSStore.userSelect, ids)
      handleChange(_key, item)
    }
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

  return {
    handleSubmit,
  }
}

const submitConfirm = () => {
  updateMeeting(() => {
    visibleExamineProcess.value = false
    if (props.showType != 'h5') {
      visible.value = false
    } else {
      type.value = 'update'
    }
    isUpdate.value = false
  })
}

const dialogClose = () => {
  isUpdate.value = false
  MSStore.setIsEditMeetingId('')
}

// 编辑权限
const showEdit = computed(() => {
  if (!oldForm.value) return

  // 判断是否是创建人
  if (form.value.createUserId == User.userInfo?.userId) {
    return true
  }

  // 判断是否是会议协作人
  if (
    oldForm.value.collaboratorUserIds?.includes(User.userInfo?.userId || '')
  ) {
    return true
  }

  return false
})

// 撤销按钮
const showRevoke = computed(() => {
  if (!oldForm.value) return
  if (processInfo.value?.submitUser) {
    return (
      (processInfo.value.submitUser?.id == User.userInfo?.userId ||
        form.value.meetingRoomApplyUserIds?.includes(User.userInfo?.userId) ||
        oldForm.value.collaboratorUserIds?.includes(
          User.userInfo?.userId || ''
        ) ||
        form.value.createUserId == User.userInfo?.userId) &&
      // 流程状态  -----------------
      // 不是撤销状态
      processInfo.value.processStatus != ProcessStatus.REVOKED &&
      // 不是拒绝状态
      processInfo.value.processStatus != ProcessStatus.REJECTED &&
      // 会议状态  -----------------
      form.value.status != '30' && // 30 - 已拒绝
      form.value.status != '99' // 99 - 已取消
    )
  }

  return (
    // 会议审批人
    (form.value.meetingRoomApplyUserIds?.includes(User.userInfo?.userId) ||
      // 会议协办人
      oldForm.value.collaboratorUserIds?.includes(
        User.userInfo?.userId || ''
      ) ||
      // 会议创建人
      form.value.createUserId == User.userInfo?.userId) &&
    form.value.status != '30' && // 30 - 已拒绝
    form.value.status != '99' // 99 - 已取消
  )
})

// 是否可以审批
const canApply = computed(() => {
  if (showRevoke.value) {
    return true
  }
  if (!processInfo.value.processStatus) {
    return false
  }

  return (
    // 不是撤销状态
    processInfo.value.processStatus != ProcessStatus.REVOKED &&
    // 不是拒绝状态
    processInfo.value.processStatus != ProcessStatus.REJECTED &&
    // 不是完成状态
    processInfo.value.processStatus != ProcessStatus.COMPLETED
  )
})

const formRef = ref<any>(null)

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
    const res = await getSendDetailApi(form.value.processId || '')
    if (res.status) {
      processNodeList.value = res.info?.processNodeList || []
      processInfo.value = res.info || {}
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

const roomDetails = ref<MeetingRoomItemTransform>()

// 原始数据
const oldForm = ref<SaveMeetingData>()

const openConferenceDetails = async (data?: any) => {
  onEvents()
  resetForm()
  visible.value = true
  agreeType.value = ''
  examine.value = false
  if (!MSStore.meetingRoomList.length) {
    await getRoomList()
  }
  if (data) {
    type.value = 'update'

    roomDetails.value = MSStore.meetingRoomList.find(
      (item: any) => item.id == data.meetingRoomId
    )

    if (
      roomDetails.value?.type == UnionDebugType.ShenzhenAcademyDockingDebugging
    ) {
      form.value.shenzhenAcademy =
        UnionDebugType.ShenzhenAcademyDockingDebugging
    }

    console.log(roomDetails.value, '---roomDetails.value---')

    const parseDatas = [
      'applyCopyUserIds',
      'meetingJoinUserIdsList',
      'collaboratorUserIds',
      'warnWays',
      'receptionInfo',
      'unionDebugInfo',
    ]

    // 兼容后端字段
    Object.keys(form.value).forEach((key) => {
      if (key == 'meetingJoinUserIdsList') {
        if (data['meetingJoinUserIds']) {
          form.value[key] = JSON.parse(data['meetingJoinUserIds'])
        } else {
          form.value[key] = []
        }
      } else if (parseDatas.includes(key)) {
        if (data[key]) {
          try {
            form.value[key] = JSON.parse(data[key])
          } catch (error) {
            form.value[key] = data[key]
          }
        }
      } else if (data[key] !== undefined) {
        if (data[key]) {
          form.value[key] = data[key]
        } else if (key == 'chargeDeptId') {
          form.value[key] = ''
        } else if (key == 'hostUserId') {
          form.value[key] = ''
        }
      }

      if (key == 'unionDebugInfo') {
        if (data[key]) {
          form.value['unionDebugMeetingRecordDTO'] = JSON.parse(data[key])
          delete form.value[key]
        }
      }

      if (key == 'receptionInfo') {
        if (data[key]) {
          form.value['meetingReceptionDTO'] = JSON.parse(data[key])
          delete form.value[key]
        }
      }

      if (key == 'externalMeetingJoinUserNameList') {
        if (data['externalMeetingJoinUserNames']) {
          try {
            form.value[key] = JSON.parse(data['externalMeetingJoinUserNames'])
          } catch (error) {
            console.log(error)
          }
        }
      }
    })

    if (roomDetails.value) {
      roomDetails.value.timeRange = [data.startTime, data.endTime]
    }
    // @ts-ignore
    form.value.roomDetails = roomDetails.value
    form.value.meetingRoomId = roomDetails.value?.id
    MSStore.setCurrentMeetingRoomTimeRange([data.startTime, data.endTime])

    console.log(form.value, 'form.value')
    oldForm.value = cloneDeep(form.value)
    getSendDetail()
  } else {
    type.value = 'add'
    resetForm()
  }

  nextTick(() => {
    if (props.showType != 'h5') {
      getTemplateConfig()
    }
  })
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
    size: 500,
  })
  if (status) {
    const data = info.records.map((item) => ({
      ...item,
      startTime: '',
      endTime: '',
      responsibleUserIds: JSON.parse(item.responsibleUserIds || '[]'),
      applyUserIds: JSON.parse(item.applyUserIds || '[]'),
      applyCopyUserIds: JSON.parse(item.applyCopyUserIds || '[]'),
      meetingRoomDeviceIds: JSON.parse(item.meetingRoomDeviceIds || '[]'),
      serviceStaffUserIds: JSON.parse(item.serviceStaffUserIds || '[]'),
    }))
    MSStore.setMeetingRoomList(data)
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
    if (props.fromMeetingRoom) {
      // 如果详情来自会议室管理
      emit('applyNode')
      eventbus.$emit('updateRoomList')
      visible.value = false
    } else {
      eventbus.$emit('refreshConferenceList')
      emit('applyNode')
    }
  }
}

// 是否拒绝
const agreeType = ref()

const loading = ref(false)

const examine = ref(false)
const handleApply = () => {
  agreeType.value = ProcessStatus.COMPLETED
  examine.value = true
  // 滚动到审批进度
  nextTick(() => {
    const scrollElement = document.querySelector('#examine')
    if (scrollElement) {
      scrollElement.scrollIntoView({ behavior: 'smooth' })
    }
  })
}

const handleReject = () => {
  agreeType.value = ProcessStatus.REJECTED
  examine.value = true
  nextTick(() => {
    const scrollElement = document.querySelector('#examine')
    if (scrollElement) {
      scrollElement.scrollIntoView({ behavior: 'smooth' })
    }
  })
}

const handleApplyNode = async () => {
  applyNode()
}

const applyText = ref('')
const changeTxt = (text: string) => {
  applyText.value = text
}
const applyNode = async () => {
  if (!User.userInfo?.userId) {
    return
  }
  loading.value = true
  try {
    const res = await applyNodeApi({
      nodeId: processInfo.value.nodeId,
      processStatus: agreeType.value,
      description: applyText.value,
      loginId: User.userInfo?.userId,
    })
    if (res.status) {
      ElMessage.success('审批成功')
      getSendDetail()
      applyText.value = ''
      eventbus.$emit('refreshConferenceList')
      emit('applyNode')
    } else {
      ElMessage.error(res.msg)
    }
  } catch (error) {
    ElMessage.error('审批失败')
  } finally {
    loading.value = false
  }
}

const close = () => {
  MSStore.setCurrentMeetingRoomId('')
  MSStore.setCurrentMeetingRoomTimeRange([])
  eventbus.$off('reselectConferenceRoom')
}

const onEvents = () => {
  eventbus.$on(
    'reselectConferenceRoom',
    (data: { roomDetails: MeetingRoomItemTransform; isNotice: boolean }) => {
      roomDetails.value = cloneDeep(data.roomDetails)
    }
  )
}
onMounted(() => {
  eventbus.$on('openConferenceDetails', openConferenceDetails)
  nextTick(() => {
    emit('onBeforeMount')
  })
})
onBeforeUnmount(() => {
  console.log('关闭事件')
  eventbus.$off('openConferenceDetails')
})

defineExpose({
  visible,
  openConferenceDetails,
})
</script>

<style lang="scss" scoped>
// :deep(.el-dialog) {
//   margin-top: 10vh;
//   // background-color: var(--bg-page);
// }
:deep(.el-form) {
  max-height: calc(100vh - 148px);
  overflow-y: auto;
}

:deep(.mobile-conference-details) {
  // height: calc(100vh - 140px);
  height: auto !important;
  width: 100% !important;
  margin-left: 0 !important;
  max-height: none !important;
  overflow-y: visible !important;

  .el-form-item {
    padding-top: 8px !important;
    margin-bottom: 8px !important;
  }

  .el-form-item__label {
    padding-bottom: 4px !important;
  }
}
</style>
