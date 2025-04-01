<template>
  <div class="flex h-14 w-full items-center gap-4 px-4">
    <div class="flex items-center">
      <DatePicker
        v-model="form.date"
        type="datetimerange"
        range-separator="至"
        start-placeholder="会议开始时间"
        end-placeholder="会议结束时间"
        style="width: 300px"
      />
    </div>
    <Input
      v-model="form.topic"
      style="width: 236px"
      clearable
      placeholder="请输入"
    >
      <template #prepend>会议主题</template>
    </Input>

    <SelectV2
      v-model="form.status"
      style="width: 236px"
      placeholder="请选择"
      :options="statusOptions"
    >
      <template #prefix>会议状态</template>
    </SelectV2>

    <SelectV2
      v-model="form.sender"
      style="width: 236px"
      placeholder="请选择"
      :options="senderOptions"
    >
      <template #prefix>发送人</template>
    </SelectV2>

    <Button type="info" class="ml-auto">会表发送</Button>
    <Button type="info" class="ml-1">一键锁会</Button>
    <Button type="info" class="ml-1" @click="openInitiateConference">
      发起会议
    </Button>
    <Button type="info" class="ml-1">数据导出</Button>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

import { Button, DatePicker, Input, SelectV2 } from '@monorepo/ui'

import eventbus from '@/utils/eventbus'

const form = ref({
  date: '',
  startTime: '',
  endTime: '',
  topic: '',
  status: '',
  sender: '',
})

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
</script>

<style lang="scss" scoped></style>
