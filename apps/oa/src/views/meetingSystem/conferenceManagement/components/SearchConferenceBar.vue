<template>
  <div class="bg-(--bg-page)">
    <div
      class="conference-search-form flex min-h-16 w-full flex-wrap items-center gap-4 px-4 py-[7px]"
    >
      <div class="flex flex-wrap items-center gap-4">
        <Input
          v-model="form.topic"
          class="mr-[32px]"
          style="width: 220px"
          clearable
          placeholder="请输入"
        >
          <template #prepend>会议主题</template>
        </Input>
        <DatePicker
          label="会议时间"
          v-model="form.date"
          type="daterange"
          range-separator="至"
          start-placeholder="会议开始时间"
          end-placeholder="会议结束时间"
          class="mr-[32px] w-[220px]"
          style="width: 300px"
          value-format="YYYY-MM-DD"
          format="YYYY-MM-DD"
          clearable
        />

        <Cascader
          label="参会人员"
          v-model="form.meetingJoinUserIdsList"
          filterable
          :clearable="true"
          :options="MSStore.userSelect"
          :multiple="true"
          :showAllLevels="false"
          :collapseTags="true"
          style="width: 250px"
          placeholder="参会人员"
          :max-collapse-tags="1"
          class="mr-[32px] w-[240px]"
          :props="{
            multiple: true,
          }"
        />

        <SelectV2
          v-model="form.statusShowEnums"
          class="mr-[32px]"
          style="width: 270px"
          placeholder="请选择"
          clearable
          :max-collapse-tags="1"
          collapse-tags
          filterable
          multiple
          :options="statusOptions"
        >
          <template #prefix>会议状态</template>
        </SelectV2>
      </div>

      <Button type="info" class="ml-auto">会表发送</Button>
      <Button class="ml-[8px]" type="primary" @click="openInitiateConference">
        发起会议
      </Button>
      <Button type="info" class="ml-[8px]">数据导出</Button>
    </div>

    <div
      class="conference-table-herder flex h-[38px] w-full items-center rounded-t-2xl bg-(--fill-base) px-3"
    >
      <span class="whitespace-nowrap">显示选项：</span>
      <Checkbox class="ml-2" v-model="form.whetherAboutMe" label="与我相关" />

      <Checkbox class="" v-model="form.boss" label="领导参会" />
    </div>
  </div>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'

import { onBeforeMount, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import {
  Button,
  Cascader,
  Checkbox,
  DatePicker,
  Input,
  SelectV2,
} from '@monorepo/ui'

import { useMeetingSystemStore } from '@/store/modules/meetingSystem'
import eventbus from '@/utils/eventbus'

import { useLockMeeting } from '../hooks/lockMeeting'

const MSStore = useMeetingSystemStore()

const form = ref({
  // 一个月
  date: [
    dayjs().format('YYYY-MM-DD'),
    dayjs().add(1, 'month').format('YYYY-MM-DD'),
  ],
  startTime: '',
  endTime: '',
  topic: '',
  meetingJoinUserIdsList: [],
  statusShowEnums: [],
  chargeDeptId: '',
  whetherAboutMe: true,
  boss: false,
})

watch(
  [() => form.value],
  () => {
    eventbus.$emit('searchConference', form.value)
  },
  {
    deep: true,
  }
)

// 状态选项可能需要根据实际业务调整
const statusOptions = ref([
  { label: '未发起', value: '0' },
  { label: '审批中', value: '1' },
  { label: '已拒绝', value: '30' },
  { label: '已取消', value: '99' },
  { label: '已预约', value: '201' },
  { label: '进行中', value: '202' },
  { label: '已完结', value: '203' },
])

// 发送人选项可能需要从API获取
const senderOptions = ref([
  { label: '张三', value: 'zhangsan' },
  { label: '李四', value: 'lisi' },
  { label: '王五', value: 'wangwu' },
])

const openInitiateConference = () => {
  eventbus.$emit('showInitiateConference')
}

const { lockMeeting, lockMeetingStatus, lockLoading } = useLockMeeting()
</script>

<style lang="scss" scoped>
.conference-search-form {
  border-bottom-right-radius: var(--tab-radius);
  border-bottom-left-radius: var(--tab-radius);
  background-color: var(--fill-dark);
  border: 1px solid var(--border-dark);
  border-top: 0;
}

.conference-table-herder {
  margin-top: 8px;
  border-top-left-radius: var(--tab-radius);
  border-top-right-radius: var(--tab-radius);
  background-color: var(--fill-dark);

  border: 1px solid var(--border-dark);
  border-bottom: 0;
}
</style>
