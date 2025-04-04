<template>
  <Form
    ref="formRef"
    :model="form"
    :rules="rules"
    label-width="200px"
    class="p-6"
    label-position="left"
    v-auto-animate
  >
    <FormItem label="会议主题" required prop="subject" showType="dialog">
      <Input
        v-model="form.subject"
        class="ml-auto max-w-1/2"
        placeholder="请输入"
      />
    </FormItem>
    <FormItem label="会议指引" required prop="topic" showType="dialog">
      <Input
        v-model="form.topic"
        class="ml-auto max-w-1/2"
        placeholder="请输入"
      />
    </FormItem>
    <FormItem label="主持人" required prop="hostUserId" showType="dialog">
      <Cascader
        v-model="form.hostUserId"
        filterable
        placeholder="请选择参会人"
        class="ml-auto w-full max-w-1/2"
        :clearable="true"
        :options="MSStore.userSelect"
        :props="{
          multiple: false,
        }"
        :showAllLevels="false"
        :collapseTags="true"
        size="large"
      />
    </FormItem>
    <!-- 参会人员 -->
    <FormItem
      label="参会人员"
      required
      prop="meetingJoinUserIdsList"
      showType="dialog"
    >
      <Cascader
        v-model="form.meetingJoinUserIdsList"
        filterable
        placeholder="请选择参会人"
        class="ml-auto w-full max-w-1/2"
        :clearable="true"
        :options="MSStore.userSelect"
        :props="{
          multiple: true,
        }"
        :showAllLevels="false"
        :collapseTags="true"
        size="large"
      />
    </FormItem>
    <!-- 协作人员 -->
    <FormItem label="协作人员" prop="collaboratorUserIds" showType="dialog">
      <Cascader
        v-model="form.collaboratorUserIds"
        filterable
        placeholder="请选择协作人员"
        class="ml-auto w-full max-w-1/2"
        :clearable="true"
        :options="MSStore.userSelect"
        :props="{
          multiple: true,
        }"
        :showAllLevels="false"
        :collapseTags="true"
        size="large"
      />
    </FormItem>
    <FormItem label="承办部门" required prop="chargeDeptId" showType="dialog">
      <Select
        v-model="form.chargeDeptId"
        placeholder="请选择或输入"
        class="ml-auto max-w-1/2"
      >
        <SelectOption
          v-for="item in departmentOptions"
          :key="item.value"
          :value="item.value"
          :label="item.label"
        />
      </Select>
    </FormItem>
    <!-- 抄送人员 -->
    <FormItem
      label="抄送人员"
      required
      prop="applyCopyUserIds"
      showType="dialog"
    >
      <Cascader
        v-model="form.applyCopyUserIds"
        filterable
        placeholder="请选择抄送人员"
        class="ml-auto w-full max-w-1/2"
        :clearable="true"
        :options="MSStore.userSelect"
        :props="{
          multiple: true,
        }"
        :showAllLevels="false"
        :collapseTags="true"
        size="large"
      />
    </FormItem>

    <template v-for="(item, index) in meetingTemplate" :key="item.id">
      <FormItem
        :label="item.nodeName"
        :prop="item.required ? `templateList[${index}].leader` : ''"
        show-type="dialog"
        :rules="
          item.required
            ? [
                {
                  required: true,
                  message: '请选择',
                  validator: getValidator(item),
                },
              ]
            : []
        "
        v-if="
          item.nodeType == NodeType.APPROVER_SINGLE ||
          item.nodeType == NodeType.APPROVER_MULTIPLE
        "
      >
        <Cascader
          v-model="item.leader"
          filterable
          class="w-full"
          :clearable="true"
          :options="MSStore.userSelect"
          :multiple="true"
          :showAllLevels="false"
          :collapseTags="true"
          size="large"
          :max-collapse-tags="3"
          :props="{
            multiple: item.nodeType == NodeType.APPROVER_MULTIPLE,
          }"
          @change="handleChange($event, item)"
        />
      </FormItem>
    </template>

    <FormItem label="通知方式" required prop="notifyWay" showType="dialog">
      <Select
        v-model="form.notifyWay"
        placeholder="请选择"
        class="ml-auto max-w-1/2"
      >
        <SelectOption label="钉钉通知" :value="0" />
      </Select>
    </FormItem>

    <FormItem label="通知时机" required prop="warnWayList" showType="dialog">
      <Select
        v-model="form.warnWayList"
        placeholder="请选择"
        collapse-tags
        multiple
        class="ml-auto max-w-1/2"
      >
        <SelectOption
          v-for="item in Object.keys(WarnWaysMap)"
          :key="item"
          :label="WarnWaysMap[item]"
          :value="item"
        />
      </Select>
    </FormItem>

    <FormItem
      label="涉密会议"
      required
      prop="whetherInSecret"
      showType="dialog"
    >
      <RadioGroup v-model="form.whetherInSecret" class="ml-auto max-w-1/2">
        <Radio label="否" :value="false" border />
        <Radio label="是" :value="true" border />
      </RadioGroup>
    </FormItem>

    <FormItem
      label="需要报批"
      prop="whetherReportApply"
      showType="dialog"
      v-if="form.whetherInSecret"
    >
      <RadioGroup v-model="form.whetherReportApply" class="ml-auto max-w-1/2">
        <Radio label="否" :value="false" border />
        <Radio label="是" :value="true" border />
      </RadioGroup>
    </FormItem>

    <FormItem
      label="内网视频会议"
      prop="whetherVideo"
      v-if="form.whetherInSecret"
      showType="dialog"
    >
      <RadioGroup v-model="form.whetherVideo" class="ml-auto max-w-1/2">
        <Radio label="否" :value="false" border />
        <Radio label="是" :value="true" border />
      </RadioGroup>
    </FormItem>

    <!--  联调记录 -->
    <FormItem label="会议类型" required prop="unionDebugType" showType="dialog">
      <RadioGroup v-model="form.unionDebugType" class="ml-auto">
        <Radio label="无需记录" :value="UnionDebugType.NoRecord" border />
        <Radio
          label="院信息中心对接联调"
          :value="UnionDebugType.AcademyInfoCenterDockingDebugging"
          border
        />
        <Radio
          label="深研院对接联调"
          :value="UnionDebugType.ShenzhenAcademyDockingDebugging"
          border
        />
      </RadioGroup>
    </FormItem>

    <!-- 视频会议联调 -->
    <UniteForm :form="form" />

    <FormItem label="视频会议" required prop="whetherVideo" showType="dialog">
      <RadioGroup v-model="form.whetherVideo" class="ml-auto max-w-1/2">
        <Radio label="否" :value="false" border />
        <Radio label="是" :value="true" border />
      </RadioGroup>
    </FormItem>

    <FormItem
      label="视频双流联调类型"
      required
      prop="doubleStreamType"
      showType="dialog"
      v-if="form.whetherVideo"
    >
      <RadioGroup v-model="form.doubleStreamType" class="ml-auto">
        <Radio label="无双流" :value="DoubleStreamType.NoDoubleStream" border />
        <Radio
          label="接收双流"
          :value="DoubleStreamType.ReceiveDoubleStream"
          border
        />
        <Radio
          label="发送双流"
          :value="DoubleStreamType.SendDoubleStream"
          border
        />
      </RadioGroup>
    </FormItem>

    <FormItem
      label="视频双流联调时间"
      v-if="form.whetherVideo"
      prop="unionDebugTime"
      showType="dialog"
    >
      <DatePicker
        class="ml-auto !w-1/2"
        v-model="form.unionDebugTime"
        type="datetime"
        placeholder="请选择"
        format="YYYY-MM-DD HH:mm:ss"
        value-format="YYYY-MM-DD HH:mm:ss"
      />
    </FormItem>

    <FormItem label="会议室" prop="meetingRoomId" required>
      <Button
        type="primary"
        class="ml-auto"
        @click="openConferenceRoomItemList"
      >
        {{ form.meetingRoomId ? '点击重选' : '请选择' }}
      </Button>
    </FormItem>
    <FormItem label-width="0" showType="dialog">
      <ConferenceRoomItem
        v-if="roomDetails"
        :isInitiateConference="true"
        :room-details="roomDetails"
        :time-range="form.timeRange"
        :userMaps="MSStore.userNicknameMap"
        :userSelectList="userSelectList"
        :meetingDeviceConfigList="meetingDeviceConfigList"
        :conferenceRoomItemType="conferenceRoomItemType"
        :isReselect="true"
      />
    </FormItem>
    <FormItem
      label="上级领导来访"
      required
      prop="whetherSuperiorLeadersVisit"
      showType="dialog"
    >
      <RadioGroup
        v-model="form.whetherSuperiorLeadersVisit"
        class="ml-auto max-w-1/2"
      >
        <Radio label="否" :value="false" border />
        <Radio label="是" :value="true" border />
      </RadioGroup>
    </FormItem>

    <div v-if="form.whetherSuperiorLeadersVisit">
      <ReceptionForm :form="form" />
    </div>

    <FormItem label="备注" prop="remark" showType="dialog">
      <Input
        class="ml-auto max-w-1/2"
        v-model="form.remark"
        type="textarea"
        :rows="2"
        placeholder="请输入备注信息"
      />
    </FormItem>
  </Form>
</template>

<script setup lang="ts">
import {
  computed,
  defineEmits,
  onBeforeUnmount,
  ref,
  shallowRef,
  watch,
} from 'vue'

import {
  Button,
  Cascader,
  DatePicker,
  Form,
  FormItem,
  Input,
  Radio,
  RadioGroup,
  Select,
  SelectOption,
} from '@monorepo/ui'

import {
  DoubleStreamType,
  SaveMeetingData,
  UnionDebugType,
} from '@/api/oa-official-manage/managementMeetings/types'
import {
  listMeetingDeviceConfigApi,
  MeetingDeviceConfig,
} from '@/api/oa-official-manage/meetingCommom'
import type { GetTemplateConfigRES } from '@/api/oa-official-manage/types/documentManageModel'
import { MeetingRoomItemTransform } from '@/api/oa-official-manage/types/meetingRoomType'
import { selectUserListRES } from '@/api/sat-basic/types/UserModelTypes'
import { useMeetingSystemStoreHook } from '@/store/modules/meetingSystem'
import eventbus from '@/utils/eventbus'
import ConferenceRoomItem from '@/views/meetingSystem/conferenceRoomManagement/components/ConferenceRoomItem.vue'

import { NodeType, WarnWaysMap } from '../enum/index'
import ReceptionForm from './ReceptionForm.vue'
import UniteForm from './UniteForm.vue'

const props = defineProps<{
  form: SaveMeetingData
  meetingTemplate: GetTemplateConfigRES[] | []
  roomdata: any
  conferenceRoomItemType?: 'Details' | 'Form' | ''
}>()

const MSStore = useMeetingSystemStoreHook()
const formRef = ref<any>(null)
const emit = defineEmits<{
  (e: 'changeRoomDetails', data: MeetingRoomItemTransform): void
}>()

const rules = {
  subject: [{ required: true, message: '请输入会议主题' }],
  topic: [{ required: true, message: '请输入会议指引' }],
  hostUserId: [{ required: true, message: '请选择主持人' }],
  chargeDeptId: [{ required: true, message: '请选择承办部门' }],
  applyCopyUserIds: [{ required: true, message: '请选择抄送人' }],
  needReport: [{ required: true, message: '请选择是否需要报批' }],
  roomDetails: [{ required: true, message: '请选择会议室' }],
  department: [{ required: true, message: '请选择承办部门' }],
  notificationMethod: [{ required: true, message: '请选择通知方式' }],
  reminder: [{ required: true, message: '请选择提醒时间' }],
  whetherInSecret: [{ required: true, message: '请选择是否涉密会议' }],
  whetherReportApply: [{ required: true, message: '请选择是否需要报批' }],
  whetherVideo: [{ required: true, message: '请选择是否内网视频会议' }],
  doubleStreamType: [{ required: true, message: '请选择视频双流联调类型' }],
  unionDebugTime: [{ required: true, message: '请选择视频双流联调时间' }],
  unionDebugType: [{ required: true, message: '请选择联调记录' }],
  meetingRoomId: [{ required: true, message: '请选择会议室' }],

  whetherSuperiorLeadersVisit: [
    { required: true, message: '请选择是否上级领导来访' },
  ],
}

// 部门选项（模拟数据）
const departmentOptions = computed(() => {
  return MSStore.departmentList
})

const openConferenceRoomItemList = () => {
  eventbus.$emit('openConferenceRoomItemList')
}

// 在 script 部分
const getValidator = (item: GetTemplateConfigRES) => {
  return (rule: unknown, value: unknown, callback: (error?: Error) => void) => {
    // @ts-ignore
    if (Array.isArray(item.leader) && item.leader?.length) {
      callback()
    } else {
      callback(new Error('请选择'))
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
const handleChange = (val: any, item: any) => {
  if (item.nodeType == NodeType.APPROVER_SINGLE) {
    if (val.length) {
      const user = findUser(MSStore.userSelect, val)
      item.handleInfos = [user]
    } else {
      item.handleInfos = []
    }
  }
  if (item.nodeType == NodeType.APPROVER_MULTIPLE) {
    if (val.length && Array.isArray(val[0])) {
      item.handleInfos = val.map((item: any) =>
        findUser(MSStore.userSelect, item)
      )
    } else {
      item.handleInfos = []
    }
  }
}

/**
 * 所有用户级联列表
 */
const userSelectList = shallowRef<selectUserListRES>([])
/**
 * 会议设备配置列表
 */
const meetingDeviceConfigList = ref<MeetingDeviceConfig[]>([])
const getMeetingDeviceConfig = async () => {
  const { status, info } = await listMeetingDeviceConfigApi()
  if (status) {
    meetingDeviceConfigList.value = info
  }
}
getMeetingDeviceConfig()

const roomDetails = ref<MeetingRoomItemTransform>()
eventbus.$on(
  'reselectConferenceRoom',
  (data: { roomDetails: MeetingRoomItemTransform; timeRange: string }) => {
    roomDetails.value = data.roomDetails
    props.form.meetingRoomId = data.roomDetails.id || ''
    if (data.timeRange) {
      props.form.startTime = data.timeRange.split(' - ')[0] || ''
      props.form.endTime = data.timeRange.split(' - ')[1] || ''
      if (props.form.startTime && props.form.endTime) {
        props.form.timeRange = [props.form.startTime, props.form.endTime]
        roomDetails.value.timeRange = props.form.timeRange
        console.log(props.form.timeRange, 'props.form.timeRange')
      }
    }
  }
)

watch(
  [() => props.roomdata],
  (newVal) => {
    roomDetails.value = props.roomdata
  },
  {
    deep: true,
    immediate: true,
  }
)

onBeforeUnmount(() => {
  eventbus.$off('reselectConferenceRoom')
})

defineExpose({
  validate: (callback: (valid: boolean) => void) => {
    formRef.value.validate(callback)
  },
  clearValidate: () => {
    formRef.value?.clearValidate()
  },
})
</script>

<style lang="scss" scoped>
:deep(.el-form) {
  max-height: calc(80vh - 160px);
  overflow-y: auto;
}
</style>
