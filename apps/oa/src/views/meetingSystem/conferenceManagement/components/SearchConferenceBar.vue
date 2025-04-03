<template>
  <div class="flex h-14 w-full items-center gap-4 px-4">
    <div class="flex items-center">
      <SelectV2
        v-model="form.sender"
        class="mr-[32px]"
        placeholder="请选择"
        style="width: 220px"
        clearable
        :options="senderOptions"
      >
        <template #prefix>承办部门</template>
      </SelectV2>

      <DatePicker
        v-model="form.date"
        type="datetimerange"
        range-separator="至"
        start-placeholder="会议开始时间"
        end-placeholder="会议结束时间"
        class="mr-[32px] w-[220px]"
        style="width: 300px"
        clearable
      />

      <Cascader
        v-model="form.date"
        filterable
        :clearable="true"
        :options="MSStore.userSelect"
        :multiple="true"
        :showAllLevels="false"
        :collapseTags="true"
        size="large"
        placeholder="参会人员"
        :max-collapse-tags="1"
        class="mr-[32px] w-[260px]"
        :props="{
          multiple: true,
        }"
      />

      <Input
        v-model="form.topic"
        class="mr-[32px]"
        style="width: 220px"
        clearable
        placeholder="请输入"
      >
        <template #prepend>会议主题</template>
      </Input>

      <SelectV2
        v-model="form.status"
        class="mr-[32px]"
        style="width: 220px"
        placeholder="请选择"
        clearable
        :options="statusOptions"
      >
        <template #prefix>会议状态</template>
      </SelectV2>
    </div>

    <!-- <Cascader
      v-model="form.sender"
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
      :max-collapse-tags="3"
    /> -->

    <Button type="info" class="ml-auto">会表发送</Button>
    <Button
      :type="lockMeetingStatus ? 'success' : 'danger'"
      class="ml-1"
      :loading="lockLoading"
      @click="lockMeeting"
    >
      {{ lockMeetingStatus ? '解锁会议室' : '一键锁会' }}
    </Button>
    <Button type="info" class="ml-1" @click="openInitiateConference">
      发起会议
    </Button>
    <Button type="info" class="ml-1">数据导出</Button>
  </div>
</template>

<script setup lang="ts">
import { onBeforeMount, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { Button, Cascader, DatePicker, Input, SelectV2 } from '@monorepo/ui'

import { useMeetingSystemStoreHook } from '@/store/modules/meetingSystem'
import eventbus from '@/utils/eventbus'

import { useLockMeeting } from '../hooks/lockMeeting'

const MSStore = useMeetingSystemStoreHook()

const form = ref({
  date: '',
  startTime: '',
  endTime: '',
  topic: '',
  status: '',
  sender: '',
})

watch(
  [() => form.value],
  (newVal) => {
    console.log(form.value, 'newVal')
    eventbus.$emit('searchConference', form.value)
  },
  {
    deep: true,
  }
)

// 状态选项可能需要根据实际业务调整
const statusOptions = ref([
  { label: '已完成', value: 'completed' },
  { label: '进行中', value: 'inProgress' },
  { label: '已取消', value: 'cancelled' },
  { label: '待开始', value: 'pending' },
])

// 发送人选项可能需要从API获取
const senderOptions = ref([
  { label: '张三', value: 'zhangsan' },
  { label: '李四', value: 'lisi' },
  { label: '王五', value: 'wangwu' },
])

const openInitiateConference = () => {
  eventbus.$emit('openInitiateConference')
}

const { lockMeeting, lockMeetingStatus, lockLoading } = useLockMeeting()
</script>

<style lang="scss" scoped></style>
