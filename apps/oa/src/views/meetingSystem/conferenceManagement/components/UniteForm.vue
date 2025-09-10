<template>
  <div
    class="rounded-lg bg-(--fill-base) p-4 px-[12px] pl-[20px]"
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
      <!-- <FormItem label="联调时间" prop="unionDebugTime" showType="dialog">
        <DatePicker
          class="ml-auto !w-1/2"
          v-model="form.unionDebugTime"
          type="datetime"
          :disabled="type === 'update'"
          placeholder="请选择联调时间"
          format="YYYY-MM-DD HH:mm:ss"
          value-format="YYYY-MM-DD HH:mm:ss"
        />
      </FormItem> -->
      <FormItem
        label="会议开始时间"
        prop="startTime"
        showType="dialog"
        class="w-full"
      >
        <div class="ml-auto !w-1/2">
          <DatePicker
            class="!w-full"
            :model-value="form.startTime"
            readonly
            :disabled="type === 'update'"
            type="datetime"
            placeholder="请选择会议开始时间"
            format="YYYY-MM-DD HH:mm:ss"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </div>
      </FormItem>
      <FormItem label="会议名称" prop="subject" showType="dialog">
        <Input
          class="ml-auto max-w-1/2"
          :disabled="type === 'update'"
          v-model="form.subject"
          placeholder="请输入会议名称"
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
          :disabled="type === 'update'"
          class="ml-auto max-w-1/2"
        >
          <SelectOption label="公开" value="公开" />
          <SelectOption label="内部" value="内部" />
          <SelectOption label="秘密" value="秘密" />
          <SelectOption label="机密" value="机密" />
        </Select>
      </FormItem>
      <FormItem label="双流情况" prop="doubleStreamType" showType="dialog">
        <RadioGroup
          v-model="form.doubleStreamType"
          class="justify-left ml-auto flex max-w-[70%] gap-4"
          :disabled="type === 'update'"
        >
          <Radio
            label="无双流"
            class="!mr-0 !ml-[10px]"
            :value="DoubleStreamTypeEnum.NO_DOUBLE_STREAM"
            border
          />
          <Radio
            label="接收双流"
            class="!mr-0 !ml-[10px]"
            :value="DoubleStreamTypeEnum.RECEIVE_DOUBLE_STREAM"
            border
          />
          <Radio
            label="发送双流"
            class="!mr-0 !ml-[10px]"
            :value="DoubleStreamTypeEnum.SEND_DOUBLE_STREAM"
            border
          />
          <Radio
            label="收发双流"
            class="!mr-0 !ml-[10px]"
            :value="DoubleStreamType.ReceiveSendDoubleStream"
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
            :disabled="type === 'update'"
          />
        </div>
      </FormItem>
      <FormItem
        label="深圳会议室"
        prop="unionDebugMeetingRecordDTO.szRoomInfo"
        showType="dialog"
        class="use-required"
      >
        <template #label>
          <div>
            <div class="label">深圳会议室</div>
            <div
              class="form-label-info w-[300px] text-xs text-(--text-placeholder)"
            >
              会议室名称、地点及联系人、电话
            </div>
          </div>
        </template>

        <Input
          v-model="form.unionDebugMeetingRecordDTO.szRoomInfo"
          :autosize="{ minRows: 4, maxRows: 8 }"
          type="textarea"
          placeholder="请输入深圳会议室信息"
          class="ml-auto max-w-1/2"
          :disabled="type === 'update'"
        />
      </FormItem>
      <FormItem
        label="对方会议室"
        prop="unionDebugMeetingRecordDTO.counterpartRoomInfo"
        showType="dialog"
        class="use-required"
      >
        <template #label>
          <div>
            <div class="label">对方会议室</div>
            <div
              class="form-label-info w-[300px] text-xs text-(--text-placeholder)"
            >
              对方会议室名称、地点及联系人、电话
            </div>
          </div>
        </template>

        <Input
          v-model="form.unionDebugMeetingRecordDTO.counterpartRoomInfo"
          :autosize="{ minRows: 4, maxRows: 8 }"
          type="textarea"
          placeholder="请输入对方会议室信息"
          class="ml-auto max-w-1/2"
          :disabled="type === 'update'"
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
          :disabled="type === 'update'"
        />
      </FormItem>
    </div>

    <!--  -->
    <div v-else>
      <!-- <FormItem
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
          :disabled="type === 'update'"
        />
      </FormItem> -->
      <FormItem
        label="会议开始时间"
        class="w-full"
        prop="startTime"
        showType="dialog"
      >
        <div class="ml-auto !w-1/2">
          <DatePicker
            class="!w-full"
            :model-value="form.startTime"
            readonly
            type="datetime"
            placeholder="请选择会议开始时间"
            format="YYYY-MM-DD HH:mm:ss"
            value-format="YYYY-MM-DD HH:mm:ss"
            :disabled="type === 'update'"
          />
        </div>
      </FormItem>

      <FormItem label="会议名称" prop="subject" showType="dialog">
        <Input
          v-model="form.subject"
          placeholder="请输入会议名称"
          class="ml-auto max-w-1/2"
          readonly
          :disabled="type === 'update'"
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
          :disabled="type === 'update'"
        >
          <SelectOption label="绝密" value="绝密" />
          <SelectOption label="机密" value="机密" />
          <SelectOption label="秘密" value="秘密" />
        </Select>
      </FormItem>
      <FormItem label="双流情况" prop="doubleStreamType" showType="dialog">
        <RadioGroup
          v-model="form.doubleStreamType"
          class="justify-left ml-auto flex max-w-[70%] gap-4"
          :disabled="type === 'update'"
        >
          <Radio
            label="无双流"
            class="!mr-0 !ml-[10px]"
            :value="DoubleStreamTypeEnum.NO_DOUBLE_STREAM"
            border
          />
          <Radio
            label="接收双流"
            class="!mr-0 !ml-[10px]"
            :value="DoubleStreamTypeEnum.RECEIVE_DOUBLE_STREAM"
            border
          />
          <Radio
            label="发送双流"
            class="!mr-0 !ml-[10px]"
            :value="DoubleStreamTypeEnum.SEND_DOUBLE_STREAM"
            border
          />
          <Radio
            label="收发双流"
            class="!mr-0 !ml-[10px]"
            :value="DoubleStreamType.ReceiveSendDoubleStream"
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
            :disabled="type === 'update'"
          />
        </div>
      </FormItem>

      <FormItem
        label="是否需要桌签"
        prop="unionDebugMeetingRecordDTO.needDeskSign"
        showType="dialog"
      >
        <div class="ml-auto flex !w-1/2 justify-end">
          <Switch
            v-model="form.unionDebugMeetingRecordDTO.needDeskSign"
            :disabled="type === 'update'"
          />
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
          class="ml-auto max-w-1/2"
          placeholder="请输入深圳东方红联系人及电话"
          :disabled="type === 'update'"
        />
      </FormItem>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

import {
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
  UnionDebugType,
} from '@oa/api/space-cloud-office-platform/managementMeetings/types'
import { DoubleStreamTypeEnum } from '@oa/api/space-cloud-office-platform/types/meetingRoomType'

const props = defineProps<{
  form: any
  type?: 'update' | 'add'
}>()
</script>
