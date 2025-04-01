<template>
  <Form
    ref="formRef"
    :model="form"
    :rules="rules"
    label-width="200px"
    class="p-6"
    label-position="left"
  >
    <FormItem
      label="外部会议"
      required
      prop="externalMeeting"
      showType="dialog"
    >
      <RadioGroup v-model="form.externalMeeting" class="ml-auto">
        <Radio label="否" value="否" border />
        <Radio label="院信息中心对接联调" value="院信息中心对接联调" border />
        <Radio label="深研院对接联调" value="深研院对接联调" border />
      </RadioGroup>
    </FormItem>
    <FormItem
      label="上级领导来访"
      required
      prop="leaderApproval"
      showType="dialog"
    >
      <RadioGroup v-model="form.leaderApproval" class="ml-auto max-w-1/2">
        <Radio label="否" value="否" border />
        <Radio label="是" value="是" border />
      </RadioGroup>
    </FormItem>
    <FormItem label="会议主题" required prop="meetingTitle" showType="dialog">
      <Input
        v-model="form.meetingTitle"
        class="ml-auto max-w-1/2"
        placeholder="请输入"
      />
    </FormItem>
    <FormItem label="会议议题" prop="meetingAgenda" showType="dialog">
      <Input
        v-model="form.meetingAgenda"
        class="ml-auto max-w-1/2"
        placeholder="请输入"
      />
    </FormItem>
    <FormItem
      label="视频会议"
      required
      prop="videoConference"
      showType="dialog"
    >
      <RadioGroup v-model="form.videoConference" class="ml-auto max-w-1/2">
        <Radio label="否" value="否" border />
        <Radio label="是" value="是" border />
      </RadioGroup>
    </FormItem>
    <FormItem label="联调时间" prop="contactTime" showType="dialog">
      <DatePicker
        class="ml-auto !w-1/2"
        v-model="form.contactTime"
        type="datetime"
        placeholder="请选择"
        format="YYYY/M/D H:mm:ss"
      />
    </FormItem>
    <FormItem label="无纸化会议" required prop="paperless" showType="dialog">
      <RadioGroup v-model="form.paperless" class="ml-auto max-w-1/2">
        <Radio label="否" value="否" border />
        <Radio label="是" value="是" border />
      </RadioGroup>
    </FormItem>
    <FormItem label="涉密会议" required prop="confidential" showType="dialog">
      <RadioGroup v-model="form.confidential" class="ml-auto max-w-1/2">
        <Radio label="否" value="否" border />
        <Radio label="是" value="是" border />
      </RadioGroup>
    </FormItem>
    <FormItem label="需要报批" required prop="needReport" showType="dialog">
      <RadioGroup v-model="form.needReport" class="ml-auto max-w-1/2">
        <Radio label="否" value="否" border />
        <Radio label="是" value="是" border />
      </RadioGroup>
    </FormItem>
    <FormItem label="双流情况" required prop="bilingual" showType="dialog">
      <RadioGroup v-model="form.bilingual" class="ml-auto max-w-1/2">
        <Radio label="否" value="否" border />
        <Radio label="是" value="是" border />
      </RadioGroup>
    </FormItem>
    <FormItem label="会议室" prop="roomDetails" required>
      <Button
        type="primary"
        class="ml-auto"
        @click="openConferenceRoomItemList"
      >
        {{ form.roomDetails ? '点击重选' : '请选择' }}
      </Button>
    </FormItem>
    <FormItem label-width="0" showType="dialog">
      <ConferenceRoomItem
        v-if="form.roomDetails"
        :room-details="form.roomDetails"
      />
    </FormItem>
    <FormItem label="承办部门" required prop="department" showType="dialog">
      <Select
        v-model="form.department"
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
    <FormItem label="主持人" required prop="host" showType="dialog">
      <Select
        v-model="form.host"
        placeholder="请选择主持人"
        class="ml-auto max-w-1/2"
      >
        <SelectOption
          v-for="item in userOptions"
          :key="item.value"
          :value="item.value"
          :label="item.label"
        />
      </Select>
    </FormItem>
    <FormItem label="参会人" required prop="participants" showType="dialog">
      <Select
        v-model="form.participants"
        multiple
        placeholder="请选择参会人"
        class="ml-auto max-w-1/2"
      >
        <SelectOption
          v-for="item in userOptions"
          :key="item.value"
          :value="item.value"
          :label="item.label"
        />
      </Select>
    </FormItem>
    <FormItem label="抄送人" required prop="cc" showType="dialog">
      <Select
        v-model="form.cc"
        multiple
        placeholder="请选择抄送人"
        class="ml-auto max-w-1/2"
      >
        <SelectOption
          v-for="item in userOptions"
          :key="item.value"
          :value="item.value"
          :label="item.label"
        />
      </Select>
    </FormItem>
    <FormItem
      label="通知方式"
      required
      prop="notificationMethod"
      showType="dialog"
    >
      <Select
        v-model="form.notificationMethod"
        placeholder="请选择"
        class="ml-auto max-w-1/2"
      >
        <SelectOption label="钉钉通知" value="dingding" />
      </Select>
    </FormItem>
    <FormItem label="提醒" required prop="reminder" showType="dialog">
      <Select
        v-model="form.reminder"
        placeholder="请选择"
        class="ml-auto max-w-1/2"
      >
        <SelectOption label="无提醒" value="none" />
        <SelectOption label="提前5分钟" value="5min" />
        <SelectOption label="提前15分钟" value="15min" />
        <SelectOption label="提前30分钟" value="30min" />
      </Select>
    </FormItem>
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
import { ref } from 'vue'

import {
  Button,
  DatePicker,
  Form,
  FormItem,
  Input,
  Radio,
  RadioGroup,
  Select,
  SelectOption,
} from '@monorepo/ui'

import eventbus from '@/utils/eventbus'

import ConferenceRoomItem from './ConferenceRoomItem.vue'

const props = defineProps({
  form: {
    type: Object,
    required: true,
  },
})

const formRef = ref<any>(null)

const rules = {
  externalMeeting: [{ required: true, message: '请选择是否为外部会议' }],
  leaderApproval: [{ required: true, message: '请选择是否需要上级领导审核' }],
  meetingTitle: [{ required: true, message: '请输入会议主题' }],
  videoConference: [{ required: true, message: '请选择是否为视频会议' }],
  paperless: [{ required: true, message: '请选择是否为无纸化会议' }],
  confidential: [{ required: true, message: '请选择是否为涉密会议' }],
  bilingual: [{ required: true, message: '请选择是否需要双语精况' }],
  isSelected: [{ required: true, message: '请选择会议室' }],
  needReport: [{ required: true, message: '请选择是否需要报批' }],
  roomDetails: [{ required: true, message: '请选择会议室' }],
  department: [{ required: true, message: '请选择承办部门' }],
  host: [{ required: true, message: '请选择主持人' }],
  participants: [{ required: true, message: '请选择参会人' }],
  cc: [{ required: true, message: '请选择抄送人' }],
  notificationMethod: [{ required: true, message: '请选择通知方式' }],
  reminder: [{ required: true, message: '请选择提醒时间' }],
}

// 部门选项（模拟数据）
const departmentOptions = [
  { label: '行政部', value: 'admin' },
  { label: '技术部', value: 'tech' },
  { label: '人事部', value: 'hr' },
]

// 用户选项（模拟数据）
const userOptions = [
  { label: '张三', value: 'zhangsan' },
  { label: '李四', value: 'lisi' },
  { label: '王五', value: 'wangwu' },
]

const openConferenceRoomItemList = () => {
  eventbus.$emit('openConferenceRoomItemList')
}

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
