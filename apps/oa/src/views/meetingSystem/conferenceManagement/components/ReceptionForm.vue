<template>
  <div class="rounded-(--dialog-radius) bg-(--fill-base) p-[12px] pl-[20px]">
    <div>
      <FormItem
        label="接待单位"
        prop="meetingReceptionDTO.hostUnit"
        showType="dialog"
      >
        <Input
          v-model="form.meetingReceptionDTO.hostUnit"
          placeholder="请输入接待单位"
          :disabled="type === 'update'"
          class="ml-auto !w-1/2"
        />
      </FormItem>
      <FormItem
        label="接待人员"
        prop="meetingReceptionDTO.receptionPerson"
        showType="dialog"
      >
        <Input
          v-model="form.meetingReceptionDTO.receptionPerson"
          placeholder="请输入接待人员"
          class="ml-auto !w-1/2"
          :disabled="type === 'update'"
        />
      </FormItem>
      <FormItem
        label="来访事由"
        required
        prop="meetingReceptionDTO.visitReason"
        showType="dialog"
      >
        <Input
          v-model="form.meetingReceptionDTO.visitReason"
          placeholder="请输入来访事由"
          class="ml-auto !w-1/2"
          :disabled="type === 'update'"
        />
      </FormItem>
      <FormItem
        label="来访单位"
        required
        prop="meetingReceptionDTO.visitorUnit"
        showType="dialog"
      >
        <Input
          v-model="form.meetingReceptionDTO.visitorUnit"
          placeholder="请输入来访单位"
          class="ml-auto !w-1/2"
          :disabled="type === 'update'"
        />
      </FormItem>
      <FormItem
        label="来访人员"
        required
        prop="meetingReceptionDTO.visitorName"
        showType="dialog"
      >
        <Input
          v-model="form.meetingReceptionDTO.visitorName"
          placeholder="请输入来访人员"
          class="ml-auto !w-1/2"
          :disabled="type === 'update'"
        />
      </FormItem>

      <FormItem
        label="来访时间"
        required
        prop="meetingReceptionDTO.visitTime"
        showType="dialog"
      >
        <DatePicker
          class="ml-auto !w-1/2"
          v-model="form.meetingReceptionDTO.visitTime"
          type="datetime"
          placeholder="请选择来访时间"
          format="YYYY-MM-DD HH:mm:ss"
          value-format="YYYY-MM-DD HH:mm:ss"
          :disabled="type === 'update'"
        />
      </FormItem>
      <FormItem
        label="接待地点"
        required
        prop="meetingReceptionDTO.receptionLocation"
        showType="dialog"
      >
        <Input
          v-model="form.meetingReceptionDTO.receptionLocation"
          placeholder="例如：深圳卫星大厦二楼展厅、三楼第一会议室"
          class="ml-auto !w-1/2"
          :disabled="type === 'update'"
        />
      </FormItem>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  Cascader,
  DatePicker,
  FormItem,
  Input,
  InputNumber,
  Radio,
  RadioGroup,
} from '@monorepo/ui'

import {
  DoubleStreamType,
  SaveMeetingData,
  UnionDebugType,
} from '@oa/api/space-cloud-office-platform/managementMeetings/types'
import type { GetTemplateConfigRES } from '@oa/api/space-cloud-office-platform/types/documentManageModel'
import { useMeetingSystemStoreHook } from '@oa/store/modules/meetingSystem'

const MSStore = useMeetingSystemStoreHook()

const props = defineProps<{
  form: SaveMeetingData
  type?: 'update' | 'add'
}>()
</script>

<style scoped lang="scss"></style>
