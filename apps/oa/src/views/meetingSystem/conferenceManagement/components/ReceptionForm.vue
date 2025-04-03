<template>
  <div class="rounded-(--dialog-radius) bg-(--border-dark) p-[12px]">
    <div>
      <FormItem label="接待单位" prop="unionDebugTime" showType="dialog">
        <Input
          v-model="form.unionDebugTime"
          placeholder="请输入接待单位"
          class="ml-auto !w-1/2"
        />
      </FormItem>
      <FormItem label="接待人员" prop="unionDebugTime" showType="dialog">
        <Input
          v-model="form.unionDebugTime"
          placeholder="请输入接待人员"
          class="ml-auto !w-1/2"
        />
      </FormItem>
      <FormItem label="来访事由" required prop="participants" showType="dialog">
        <Input
          v-model="form.unionDebugTime"
          placeholder="请输入来访事由"
          class="ml-auto !w-1/2"
        />
      </FormItem>
      <FormItem
        label="来访单位"
        required
        prop="unionDebugTime"
        showType="dialog"
      >
        <Input
          v-model="form.unionDebugTime"
          placeholder="请输入来访单位"
          class="ml-auto !w-1/2"
        />
      </FormItem>
      <FormItem
        label="来访人员"
        required
        prop="unionDebugTime"
        showType="dialog"
      >
        <Input
          v-model="form.unionDebugTime"
          placeholder="请输入来访人员"
          class="ml-auto !w-1/2"
        />
      </FormItem>

      <FormItem
        label="来访时间"
        required
        prop="unionDebugTime"
        showType="dialog"
      >
        <DatePicker
          class="ml-auto !w-1/2"
          v-model="form.unionDebugTime"
          type="datetime"
          placeholder="请选择来访时间"
          format="YYYY/M/D H:mm:ss"
        />
      </FormItem>
      <FormItem
        label="接待地点"
        required
        prop="unionDebugTime"
        showType="dialog"
      >
        <Input
          v-model="form.unionDebugTime"
          placeholder="请输入接待地点"
          class="ml-auto !w-1/2"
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
} from '@/api/oa-official-manage/managementMeetings/types'
import type { GetTemplateConfigRES } from '@/api/oa-official-manage/types/documentManageModel'
import { useMeetingSystemStoreHook } from '@/store/modules/meetingSystem'

const MSStore = useMeetingSystemStoreHook()

const props = defineProps<{
  form: SaveMeetingData
}>()
</script>

<style scoped lang="scss"></style>
