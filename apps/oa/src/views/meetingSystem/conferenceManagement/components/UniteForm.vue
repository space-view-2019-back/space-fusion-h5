<template>
  <div
    class="rounded-(--dialog-radius) bg-(--border-dark) p-[12px]"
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
          format="YYYY/M/D H:mm:ss"
        />
      </FormItem>
      <FormItem label="开会时间" prop="unionDebugTime" showType="dialog">
        <DatePicker
          class="ml-auto !w-1/2"
          v-model="form.unionDebugTime"
          type="datetime"
          placeholder="请选择开会时间"
          format="YYYY/M/D H:mm:ss"
        />
      </FormItem>
      <FormItem label="会议名称" prop="unionDebugTime" showType="dialog">
        <Input v-model="form.unionDebugTime" placeholder="请输入会议名称" />
      </FormItem>
      <FormItem label="会议密级" prop="unionDebugTime" showType="dialog">
        <Input v-model="form.unionDebugTime" placeholder="请输入会议名称" />
      </FormItem>
      <FormItem label="双流情况" prop="unionDebugTime" showType="dialog">
        <RadioGroup v-model="form.whetherVideo" class="ml-auto max-w-1/2">
          <Radio label="发送" :value="false" border />
          <Radio label="接收" :value="true" border />
        </RadioGroup>
      </FormItem>

      <FormItem label="会议室（数量）" prop="unionDebugTime" showType="dialog">
        <div class="flex w-full items-end justify-end">
          <InputNumber v-model="form.unionDebugTime" class="ml-auto !w-1/2" />
        </div>
      </FormItem>

      <FormItem
        label="深圳会议室地点及名称"
        prop="unionDebugTime"
        showType="dialog"
      >
        <Input
          v-model="form.unionDebugTime"
          placeholder="请输入深圳会议室地点及名称"
        />
      </FormItem>

      <FormItem
        label="深圳联系人及电话"
        prop="unionDebugTime"
        showType="dialog"
      >
        <Input
          v-model="form.unionDebugTime"
          placeholder="请输入深圳联系人及电话"
        />
      </FormItem>

      <FormItem
        label="对方会议室地点及名称"
        prop="unionDebugTime"
        showType="dialog"
      >
        <Input
          v-model="form.unionDebugTime"
          placeholder="请输入对方会议室地点及名称"
        />
      </FormItem>

      <FormItem
        label="对方联系人及电话"
        prop="unionDebugTime"
        showType="dialog"
      >
        <Input
          v-model="form.unionDebugTime"
          placeholder="请输入对方联系人及电话"
        />
      </FormItem>

      <FormItem
        label="是否连参会人员设备"
        prop="unionDebugTime"
        showType="dialog"
      >
        <RadioGroup v-model="form.whetherVideo" class="ml-auto max-w-1/2">
          <Radio label="否" :value="false" border />
          <Radio label="是" :value="true" border />
        </RadioGroup>
      </FormItem>
    </div>
    <div v-else>
      <FormItem label="联调时间" prop="unionDebugTime" showType="dialog">
        <DatePicker
          class="ml-auto !w-1/2"
          v-model="form.unionDebugTime"
          type="datetime"
          placeholder="请选择联调时间"
          format="YYYY/M/D H:mm:ss"
        />
      </FormItem>
      <FormItem label="开会时间" prop="unionDebugTime" showType="dialog">
        <DatePicker
          class="ml-auto !w-1/2"
          v-model="form.unionDebugTime"
          type="datetime"
          placeholder="请选择开会时间"
          format="YYYY/M/D H:mm:ss"
        />
      </FormItem>

      <FormItem label="会议名称" prop="unionDebugTime" showType="dialog">
        <Input
          v-model="form.unionDebugTime"
          placeholder="请输入会议名称"
          class="ml-auto !w-1/2"
        />
      </FormItem>
      <FormItem label="会议密级" prop="unionDebugTime" showType="dialog">
        <Input
          v-model="form.unionDebugTime"
          placeholder="请输入会议名称"
          class="ml-auto !w-1/2"
        />
      </FormItem>
      <FormItem label="双流情况" prop="unionDebugTime" showType="dialog">
        <RadioGroup v-model="form.whetherVideo" class="ml-auto max-w-1/2">
          <Radio label="发送" :value="false" border />
          <Radio label="接收" :value="true" border />
        </RadioGroup>
      </FormItem>

      <FormItem label="参会人数" prop="participantNumber" showType="dialog">
        <div class="flex w-full items-end justify-end">
          <InputNumber
            v-model="form.participantNumber"
            class="ml-auto !w-1/2"
          />
        </div>
      </FormItem>

      <FormItem label="是否需要桌签" prop="needDeskSign" showType="dialog">
        <RadioGroup v-model="form.needDeskSign" class="ml-auto max-w-1/2">
          <Radio label="否" :value="false" border />
          <Radio label="是" :value="true" border />
        </RadioGroup>
      </FormItem>

      <FormItem
        label="深圳东方红联系人及电话"
        prop="szDongfanghongContact"
        showType="dialog"
      >
        <Input
          v-model="form.szDongfanghongContact"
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
} from '@monorepo/ui'

import {
  DoubleStreamType,
  SaveMeetingData,
  UnionDebugType,
} from '@/api/oa-official-manage/managementMeetings/types'
import type { GetTemplateConfigRES } from '@/api/oa-official-manage/types/documentManageModel'

const props = defineProps<{
  form: SaveMeetingData
}>()
</script>

<style scoped lang="scss"></style>
