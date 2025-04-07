<template>
  <div
    class="rounded-(--dialog-radius) bg-(--fill-base) p-[12px]"
    v-auto-animate
    v-if="
      form.unionDebugType == UnionDebugType.AcademyInfoCenterDockingDebugging ||
      form.unionDebugType == UnionDebugType.ShenzhenAcademyDockingDebugging
    "
  >
    <div
      v-if="
        form.unionDebugType == UnionDebugType.AcademyInfoCenterDockingDebugging
      "
    >
      <FormItem label="联调时间" prop="unionDebugTime" showType="dialog">
        <DatePicker
          class="ml-auto !w-1/2"
          v-model="form.unionDebugTime"
          type="datetime"
          placeholder="请选择联调时间"
          format="YYYY-MM-DD HH:mm:ss"
          value-format="YYYY-MM-DD HH:mm:ss"
        />
      </FormItem>
      <FormItem
        label="开会时间"
        prop="timeRange"
        showType="dialog"
        class="w-full"
      >
        <div class="ml-auto !w-1/2">
          <DatePicker
            class="datePicker-datetimerange"
            :model-value="form.roomDetails.timeRange"
            readonly
            type="datetimerange"
            placeholder="请选择开会时间"
            format="YYYY-MM-DD HH:mm:ss"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </div>
      </FormItem>
      <FormItem label="会议名称" prop="subject" showType="dialog">
        <Input
          class="ml-auto !w-1/2"
          v-model="form.subject"
          placeholder="请输入会议名称"
        />
      </FormItem>
      <FormItem
        label="会议密级"
        prop="bugMeetingRecordDTO.secretLevel"
        showType="dialog"
        class="w-full"
      >
        <Select
          v-model="form.unionDebugMeetingRecordDTO.secretLevel"
          placeholder="请选择"
          class="ml-auto max-w-1/2"
        >
          <SelectOption label="绝密" value="绝密" />
          <SelectOption label="机密" value="机密" />
          <SelectOption label="秘密" value="秘密" />
        </Select>
      </FormItem>
      <FormItem label="双流情况" prop="unionDebugTime" showType="dialog">
        <RadioGroup
          v-model="form.unionDebugMeetingRecordDTO.doubleStreamType"
          class="ml-auto max-w-1/2 gap-y-2.5"
        >
          <Radio
            label="无双流"
            :value="DoubleStreamTypeEnum.NO_DOUBLE_STREAM"
            border
          />
          <Radio
            label="接收双流"
            :value="DoubleStreamTypeEnum.RECEIVE_DOUBLE_STREAM"
            border
          />
          <Radio
            label="发送双流"
            :value="DoubleStreamTypeEnum.SEND_DOUBLE_STREAM"
            border
          />
        </RadioGroup>
      </FormItem>
      <FormItem
        label="会议室（数量）"
        prop="unionDebugMeetingRecordDTO.roomCount"
        showType="dialog"
      >
        <div class="flex w-full items-end justify-end">
          <InputNumber
            v-model="form.unionDebugMeetingRecordDTO.roomCount"
            class="ml-auto !w-1/2"
          />
        </div>
      </FormItem>
      <FormItem
        label="深圳会议室地点及名称"
        prop="unionDebugMeetingRecordDTO.szLocationAndRoomName"
        showType="dialog"
      >
        <Input
          v-model="form.unionDebugMeetingRecordDTO.szLocationAndRoomName"
          placeholder="请输入深圳会议室地点及名称"
          class="ml-auto !w-1/2"
        />
      </FormItem>
      <FormItem
        label="深圳联系人及电话"
        prop="unionDebugMeetingRecordDTO.szContactNameAndPhone"
        showType="dialog"
      >
        <Input
          v-model="form.unionDebugMeetingRecordDTO.szContactNameAndPhone"
          placeholder="请输入深圳联系人及电话"
          class="ml-auto !w-1/2"
        />
      </FormItem>
      <FormItem
        label="对方会议室地点及名称"
        prop="unionDebugMeetingRecordDTO.counterpartLocationAndRoomName"
        showType="dialog"
      >
        <Input
          v-model="
            form.unionDebugMeetingRecordDTO.counterpartLocationAndRoomName
          "
          placeholder="请输入对方会议室地点及名称"
          class="ml-auto !w-1/2"
        />
      </FormItem>
      <FormItem
        label="对方联系人及电话"
        prop="unionDebugMeetingRecordDTO.counterpartContactAndPhone"
        showType="dialog"
      >
        <Input
          v-model="form.unionDebugMeetingRecordDTO.counterpartContactAndPhone"
          placeholder="请输入对方联系人及电话"
          class="ml-auto !w-1/2"
        />
      </FormItem>
      <FormItem
        label="是否连参会人员设备"
        prop="unionDebugMeetingRecordDTO.deviceConnection"
        showType="dialog"
      >
        <Switch
          v-model="form.unionDebugMeetingRecordDTO.deviceConnection"
          class="ml-auto max-w-1/2"
        />
      </FormItem>
    </div>

    <!--  -->
    <div v-else>
      <FormItem
        label="联调时间"
        prop="unionDebugTime"
        class="w-full"
        showType="dialog"
      >
        <DatePicker
          class="ml-auto !w-1/2"
          v-model="form.unionDebugTime"
          type="datetime"
          placeholder="请选择联调时间"
          format="YYYY-MM-DD HH:mm:ss"
          value-format="YYYY-MM-DD HH:mm:ss"
        />
      </FormItem>
      <FormItem
        label="开会时间"
        class="w-full"
        prop="timeRange"
        showType="dialog"
      >
        <div class="ml-auto !w-1/2">
          <DatePicker
            class="datePicker-datetimerange"
            :model-value="form.roomDetails.timeRange"
            readonly
            type="datetimerange"
            placeholder="请选择开会时间"
            format="YYYY-MM-DD HH:mm:ss"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </div>
      </FormItem>

      <FormItem label="会议名称" prop="subject" showType="dialog">
        <Input
          v-model="form.subject"
          placeholder="请输入会议名称"
          class="ml-auto !w-1/2"
        />
      </FormItem>
      <FormItem
        label="会议密级"
        prop="unionDebugMeetingRecordDTO.secretLevel"
        showType="dialog"
        class="w-full"
      >
        <Select
          v-model="form.unionDebugMeetingRecordDTO.secretLevel"
          placeholder="请选择"
          class="ml-auto max-w-1/2"
        >
          <SelectOption label="绝密" value="绝密" />
          <SelectOption label="机密" value="机密" />
          <SelectOption label="秘密" value="秘密" />
        </Select>
      </FormItem>
      <FormItem
        label="双流情况"
        prop="unionDebugMeetingRecordDTO.doubleStreamType"
        showType="dialog"
      >
        <RadioGroup
          v-model="form.unionDebugMeetingRecordDTO.doubleStreamType"
          class="ml-auto max-w-1/2 gap-y-2.5"
        >
          <Radio
            label="无双流"
            :value="DoubleStreamTypeEnum.NO_DOUBLE_STREAM"
            border
          />
          <Radio
            label="接收双流"
            :value="DoubleStreamTypeEnum.RECEIVE_DOUBLE_STREAM"
            border
          />
          <Radio
            label="发送双流"
            :value="DoubleStreamTypeEnum.SEND_DOUBLE_STREAM"
            border
          />
        </RadioGroup>
      </FormItem>

      <FormItem
        label="参会人数"
        prop="unionDebugMeetingRecordDTO.participantNumber"
        showType="dialog"
      >
        <div class="flex w-full items-end justify-end">
          <InputNumber
            v-model="form.unionDebugMeetingRecordDTO.participantNumber"
            class="ml-auto !w-1/2"
          />
        </div>
      </FormItem>

      <FormItem
        label="是否需要桌签"
        prop="unionDebugMeetingRecordDTO.needDeskSign"
        showType="dialog"
      >
        <div class="ml-auto flex !w-1/2 justify-end">
          <Switch v-model="form.unionDebugMeetingRecordDTO.needDeskSign" />
        </div>
      </FormItem>

      <FormItem
        label="深圳东方红联系人及电话"
        prop="unionDebugMeetingRecordDTO.szDongfanghongContactAndPhone"
        showType="dialog"
      >
        <Input
          v-model="
            form.unionDebugMeetingRecordDTO.szDongfanghongContactAndPhone
          "
          class="ml-auto !w-1/2"
          placeholder="请输入深圳东方红联系人及电话"
        />
      </FormItem>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

import {
  Cascader,
  DatePicker,
  FormItem,
  Input,
  InputNumber,
  Radio,
  RadioGroup,
  Select,
  SelectOption,
  Switch,
} from '@monorepo/ui'

import {
  DoubleStreamType,
  SaveMeetingData,
  UnionDebugType,
} from '@/api/oa-official-manage/managementMeetings/types'
import type { GetTemplateConfigRES } from '@/api/oa-official-manage/types/documentManageModel'
import {
  DoubleStreamTypeEnum,
  MeetingRoomItemTransform,
  UnionDebugTypeEnum,
  WarnWaysEnum,
} from '@/api/oa-official-manage/types/meetingRoomType'

const props = defineProps<{
  form: any
}>()
</script>

<style scoped lang="scss">
:deep(.datePicker-datetimerange) {
  width: 100%;
}
</style>
