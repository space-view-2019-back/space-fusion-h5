<template>
  <div class="bg-(--bg-page)">
    <div
      class="conference-search-form flex min-h-16 w-full flex-wrap items-center gap-4 px-4 py-[7px]"
      v-auto-animate
    >
      <div class="flex flex-wrap items-center gap-4" v-if="!isExpand">
        <FormLabel
          v-if="appStore.isMobile"
          label="会议主题"
          pickerLabelClass="w-full"
          :pickerLabelTextClass="appStore.isMobile ? 'w-[100px]' : ''"
        >
          <Input
            v-model="form.topic"
            class="mr-[10px]"
            :class="{ '!mr-0 !w-full': appStore.isMobile }"
            clearable
            style="width: 220px"
            placeholder="请输入"
          />
        </FormLabel>

        <FormLabel v-if="!appStore.isMobile" label="开始时间">
          <DatePicker
            v-if="!appStore.isMobile"
            v-model="form.date"
            type="daterange"
            range-separator="至"
            start-placeholder="会议开始时间"
            end-placeholder="会议结束时间"
            class="mr-[10px] w-[220px]"
            style="width: 230px"
            :class="{ '!mr-0 !w-full': appStore.isMobile }"
            value-format="YYYY-MM-DD"
            format="YYYY-MM-DD"
            clearable
          />
        </FormLabel>

        <FormLabel
          v-if="appStore.isMobile"
          label="开始时间"
          pickerLabelClass="w-full"
          :pickerLabelTextClass="appStore.isMobile ? 'w-[100px]' : ''"
        >
          <DatePicker
            v-model="form.startTime"
            type="date"
            class="mr-[10px] w-[220px]"
            style="width: 300px"
            :class="{ '!mr-0 !w-full': appStore.isMobile }"
            value-format="YYYY-MM-DD"
            format="YYYY-MM-DD"
            clearable
            pickerLabelClass="w-full"
          />
        </FormLabel>

        <FormLabel
          v-if="appStore.isMobile"
          label="结束时间"
          pickerLabelClass="w-full"
          :pickerLabelTextClass="appStore.isMobile ? 'w-[100px]' : ''"
        >
          <DatePicker
            v-model="form.endTime"
            type="date"
            class="mr-[32px] w-[220px]"
            style="width: 300px"
            :class="{ '!mr-0 !w-full': appStore.isMobile }"
            value-format="YYYY-MM-DD"
            format="YYYY-MM-DD"
            pickerLabelClass="w-full"
            clearable
          />
        </FormLabel>

        <FormLabel
          label="会议室筛选"
          :pickerLabelClass="appStore.isMobile ? 'w-full' : ''"
          :pickerLabelTextClass="appStore.isMobile ? 'w-[100px]' : ''"
        >
          <SelectV2
            v-model="form.meetingRoomIdList"
            class="mr-[10px]"
            style="width: 200px"
            placeholder="请选择"
            clearable
            :max-collapse-tags="1"
            tag-type="primary"
            collapse-tags
            filterable
            multiple
            :class="{ '!mr-0 !w-full': appStore.isMobile }"
            :options="MSStore.meetingRoomListOptions"
          />
        </FormLabel>

        <FormLabel
          label="参会人员"
          :pickerLabelClass="appStore.isMobile ? 'w-full' : ''"
          :pickerLabelTextClass="appStore.isMobile ? 'w-[100px]' : ''"
        >
          <UserSelectSearch
            v-model="form.meetingJoinUserIdsList"
            :options="MSStore.userSelect"
            :isMobile="appStore.isMobile"
            userDialogTitle="参会人员"
            size="default"
            :leftBorderRadius="false"
            :Base="MSStore"
            :className="appStore.isMobile ? '!w-full' : '!w-[200px]'"
          />
        </FormLabel>

        <!-- <Cascader
          label="参会人员"
          v-if="!appStore.isMobile"
          v-model="form.meetingJoinUserIdsList"
          filterable
          :clearable="true"
          :options="MSStore.userSelect"
          :multiple="true"
          :showAllLevels="false"
          :collapseTags="true"
          style="width: 230px"
          placeholder="参会人员"
          :max-collapse-tags="1"
          class="mr-[10px] w-[240px]"
          :class="{ '!mr-0 !w-full': appStore.isMobile }"
          :containerClass="
            appStore.isMobile ? '!mr-0 !w-full overflow-hidden' : ''
          "
          :props="{
            multiple: true,
          }"
        />

        <FormLabel
          v-else
          label="参会人员"
          pickerLabelClass="w-full"
          :pickerLabelTextClass="appStore.isMobile ? 'w-[100px]' : ''"
        >
          <TreeSelect
            v-model="form.meetingJoinUserIdsList"
            :data="MSStore.userSelect"
            filterable
            :show-all-levels="false"
            show-checkbox
            collapse-tags
            tag-type="primary"
            multiple
            clearable
            :max-collapse-tags="1"
          />
        </FormLabel> -->

        <FormLabel
          label="会议状态"
          :pickerLabelTextClass="appStore.isMobile ? 'w-[100px]' : ''"
        >
          <SelectV2
            v-model="form.statusShowEnums"
            class="mr-[10px]"
            style="width: 200px"
            placeholder="请选择"
            clearable
            :max-collapse-tags="1"
            tag-type="primary"
            collapse-tags
            filterable
            multiple
            :class="{ '!mr-0 !w-full': appStore.isMobile }"
            :options="statusOptions"
          />
        </FormLabel>
      </div>

      <div
        class="flex flex-1"
        :class="{
          'justify-between': appStore.isMobile,
          'justify-end': !appStore.isMobile,
        }"
      >
        <!-- <Button class="ml-[8px]" @click="toggleExpand" v-if="appStore.isMobile">
          {{ isExpand ? '展开' : '收起' }} :class="{ 'rotate-180': !isExpand }"
        </Button> -->
        <div
          class="mr-[20px] flex items-center justify-center"
          v-if="appStore.isMobile"
          @click="toggleExpand"
        >
          <span class="transition-all">
            <!-- <el-icon size="15"><ArrowDownBold size="40" /></el-icon> -->
            <Button
              :type="!isExpand ? 'success' : ''"
              :class="{
                '!h-[25px] !p-[4px] !text-[12px] !leading-[25px]':
                  appStore.isMobile,
              }"
              :icon="Search"
            >
              会议筛选
            </Button>
          </span>
        </div>

        <div>
          <Button
            class="ml-auto"
            :class="{
              '!h-[25px] !p-[4px] !text-[12px] !leading-[25px]':
                appStore.isMobile,
            }"
            @click="exportMeeting"
            :loading="exportMeetingLoading"
          >
            <span>会表发送</span>
          </Button>
          <Button
            class="ml-[8px]"
            @click="openInitiateConference"
            :class="{
              '!h-[25px] !p-[4px] !text-[12px] !leading-[25px]':
                appStore.isMobile,
            }"
          >
            <span>新增会议</span>
          </Button>
        </div>
      </div>
      <!-- <Button type="info" class="ml-[8px]">数据导出</Button> -->
    </div>

    <div
      class="conference-table-herder flex min-h-[38px] w-full flex-wrap items-center justify-between rounded-t-2xl bg-(--fill-base) px-3"
      :class="{ 'py-3': appStore.isMobile }"
    >
      <div class="flex flex-wrap items-center">
        <span class="hidden-xs-only whitespace-nowrap">显示选项：</span>
        <Checkbox class="ml-2" v-model="form.whetherAboutMe" label="与我相关" />
        <Checkbox class="" v-model="form.boss" label="领导参会" />
        <Checkbox v-model="form.whetherVideo" label="内网视频" />
      </div>

      <div class="text-[14px]" :class="{ 'ml-[4px]': appStore.isMobile }">
        SM会议 ▲，内网视频 ★
      </div>
    </div>

    <ConfirmDialog
      v-model:visible="confirmDialogVisible"
      :title="`确定导出会议？`"
      :confirm-text="`确定`"
      :confirm-type="`primary`"
      :loading="confirmDialogLoading"
      @confirm="handleCancelMeetingConfirm"
      :width="appStore.isMobile ? '90%' : '30%'"
    />
  </div>
</template>

<script setup lang="ts">
import { ArrowDownBold, Search } from '@element-plus/icons-vue'
import dayjs from 'dayjs'

import { onBeforeMount, onMounted, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import {
  Button,
  Cascader,
  Checkbox,
  ConfirmDialog,
  DatePicker,
  FormLabel,
  Input,
  SelectV2,
  TreeSelect,
  UserSelectSearch,
} from '@monorepo/ui'

import { useAppStore } from '@oa/store'
import { useMeetingSystemStore } from '@oa/store/modules/meetingSystem'
import eventbus from '@oa/utils/eventbus'

const MSStore = useMeetingSystemStore()
const appStore = useAppStore()

// 展开收起
const isExpand = ref(false)
onMounted(() => {
  if (appStore.isMobile) {
    isExpand.value = true
  }
})

const toggleExpand = () => {
  isExpand.value = !isExpand.value
}

const form = ref({
  // 一个月
  date: [
    dayjs().format('YYYY-MM-DD'),
    dayjs().add(1, 'month').format('YYYY-MM-DD'),
  ],
  startTime: dayjs().format('YYYY-MM-DD'),
  endTime: dayjs().add(1, 'month').format('YYYY-MM-DD'),
  topic: '',
  meetingJoinUserIdsList: [],
  statusShowEnums: ['0', '1', '30', '201', '202', '203'],
  chargeDeptId: '',
  whetherAboutMe: true,
  boss: false,
  whetherVideo: false, // 是否是视频会议
  meetingRoomIdList: [],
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
  { label: '已结束', value: '203' },
])

const openInitiateConference = () => {
  eventbus.$emit('showInitiateConference')
}

const exportMeetingLoading = ref(false)
const exportMeeting = () => {
  confirmDialogVisible.value = true
}

const confirmDialogVisible = ref(false)
const confirmDialogLoading = ref(false)
const handleCancelMeetingConfirm = async () => {
  confirmDialogLoading.value = true
  eventbus.$emit('exportMeeting', () => {
    confirmDialogLoading.value = false
    confirmDialogVisible.value = false
  })
}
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
