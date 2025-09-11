<template>
  <Dialog
    v-model:visible="visible"
    :title="'选择会议'"
    width="80vw"
    fullscreen
    :before-close="handleClose"
  >
    <!-- 搜索区域 -->
    <div class="flex h-full flex-col">
      <div
        class="conference-search-form flex min-h-16 w-full flex-wrap items-center gap-4 px-4 py-[7px]"
        v-auto-animate
      >
        <div class="flex flex-wrap items-center gap-4" v-if="!isExpand">
          <Input
            v-model="searchForm.subject"
            class="mr-[32px]"
            :class="{ '!mr-0 !w-full': appStore.isMobile }"
            clearable
            style="width: 220px"
            placeholder="请输入"
          >
            <template #prepend>会议主题</template>
          </Input>

          <FormLabel v-if="!appStore.isMobile" label="开始时间">
            <DatePicker
              v-if="!appStore.isMobile"
              v-model="searchForm.date"
              type="daterange"
              range-separator="至"
              start-placeholder="会议开始时间"
              end-placeholder="会议结束时间"
              class="mr-[32px] w-[220px]"
              style="width: 300px"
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
          >
            <DatePicker
              v-model="searchForm.endTime"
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
            v-if="appStore.isMobile"
            label="结束时间"
            pickerLabelClass="w-full"
          >
            <DatePicker
              v-model="searchForm.startTime"
              type="date"
              class="mr-[32px] w-[220px]"
              style="width: 300px"
              :class="{ '!mr-0 !w-full': appStore.isMobile }"
              value-format="YYYY-MM-DD"
              format="YYYY-MM-DD"
              clearable
              pickerLabelClass="w-full"
            />
          </FormLabel>

          <FormLabel
            label="参会人员"
            :pickerLabelClass="appStore.isMobile ? 'w-full' : ''"
          >
            <UserSelectSearch
              v-model="searchForm.meetingJoinUserIdsList"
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
            v-model="searchForm.meetingJoinUserIdsList"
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
            :class="{ '!mr-0 !w-full': appStore.isMobile }"
            :containerClass="
              appStore.isMobile ? '!mr-0 !w-full overflow-hidden' : ''
            "
            :props="{
              multiple: true,
            }"
          />
          <FormLabel v-else label="参会人员" pickerLabelClass="w-full">
            <TreeSelect
              v-model="searchForm.meetingJoinUserIdsList"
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

          <FormLabel label="会议状态">
            <SelectV2
              v-model="searchForm.statusShowEnums"
              class="mr-[32px]"
              style="width: 270px"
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
          <Checkbox
            class="ml-2"
            v-model="searchForm.whetherAboutMe"
            label="与我相关"
          />
        </div>

        <div
          class="flex flex-1"
          :class="{
            'justify-between': appStore.isMobile,
            'justify-end': !appStore.isMobile,
          }"
        >
          <div
            class="mr-[20px] flex items-center justify-center"
            v-if="appStore.isMobile"
            @click="toggleExpand"
          >
            <span class="transition-all">
              <Button
                :type="isExpand ? '' : 'success'"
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
        </div>
      </div>

      <div class="flex-1" ref="meetingListRef">
        <vxe-table
          ref="xTable"
          :data="meetingList"
          :height="tableHeight"
          :loading="loading"
          show-overflow
          border="inner"
          :scroll-y="{ enabled: true }"
        >
          <vxe-column field="subject" title="会议主题" min-width="200" />
          <vxe-column field="meetingRoomName" title="会议室名称" width="150">
            <template #default="{ row }">
              <span>{{ getMeetingRoomName(row.meetingRoomId) }}</span>
            </template>
          </vxe-column>
          <vxe-column field="hostUserId" title="主持人" width="120">
            <template #default="{ row }">
              <span>{{ getHostUserName(row.hostUserId) }}</span>
            </template>
          </vxe-column>
          <vxe-column field="meetingTime" title="会议时间" width="200">
            <template #default="{ row }">
              <div class="text-sm">
                <div>{{ formatMeetingTime(row.startTime, row.endTime) }}</div>
              </div>
            </template>
          </vxe-column>
          <vxe-column title="操作" width="100" fixed="right">
            <template #default="{ row }">
              <Button
                type="primary"
                size="small"
                @click="handleSelectMeeting(row)"
              >
                关联
              </Button>
            </template>
          </vxe-column>
        </vxe-table>
      </div>
    </div>

    <template #footer>
      <div class="flex justify-end">
        <Button @click="handleClose">取消</Button>
      </div>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { Search } from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'
import dayjs from 'dayjs'
import { cloneDeep, debounce } from 'lodash-es'

import {
  computed,
  onBeforeMount,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  watch,
} from 'vue'

import { ElMessage } from 'element-plus'

import {
  Button,
  Cascader,
  Checkbox,
  DatePicker,
  Dialog,
  FormLabel,
  Input,
  SelectV2,
  TreeSelect,
  UserSelectSearch,
} from '@monorepo/ui'

import { joinMeetingRecordApi } from '@oa/api/space-cloud-office-platform/aiMeeting'
import { getMeetingListApi } from '@oa/api/space-cloud-office-platform/managementMeetings'
import { MeetingRoomVo } from '@oa/api/space-cloud-office-platform/managementMeetings/types'
import { listPageApi } from '@oa/api/space-cloud-office-platform/meetingRoom'
import { MeetingRoomItemTransform } from '@oa/api/space-cloud-office-platform/types/meetingRoomType'
import { useAppStore, useMeetingSystemStore } from '@oa/store'
import eventbus from '@oa/utils/eventbus'

const MSStore = useMeetingSystemStore()

const visible = ref(false)
const loading = ref(false)
const total = ref(0)
const meetingList = ref<MeetingRoomVo[]>([])
const appStore = useAppStore()

// 获取容器元素引用和尺寸
const meetingListRef = ref<HTMLElement>()
const { height } = useElementSize(meetingListRef)

// 计算表格高度
const tableHeight = computed(() => {
  return height.value > 100 ? height.value - 20 : 400 // 减去padding，最小高度400
})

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

// 搜索表单
const form = ref({
  date: [
    dayjs().format('YYYY-MM-DD'),
    dayjs().add(1, 'month').format('YYYY-MM-DD'),
  ],
  startTime: dayjs().format('YYYY-MM-DD'),
  endTime: dayjs().add(1, 'month').format('YYYY-MM-DD'),
  current: 1,
  size: 1000,
  subject: '',
  whetherAboutMe: true,
  meetingJoinUserIdsList: [],
  statusShowEnums: ['0', '1', '30', '201', '202', '203'], // 只显示已审批通过的会议
  chargeDeptId: '',
  boss: false,
  whetherVideo: false, // 是否是视频会议
})
const searchForm = ref(cloneDeep(form.value))

// 监听搜索条件变化
watch(
  [() => searchForm.value],
  () => {
    getMeetingList()
  },
  { deep: true }
)

// 获取会议列表
const getMeetingList = debounce(async () => {
  try {
    loading.value = true
    const query = {
      ...searchForm.value,
      startTime: '',
      endTime: '',
    } as any

    if (query.date[0]) {
      query.startTime = dayjs(query.date[0]).format('YYYY-MM-DD HH:mm:ss')
    }
    if (query.date[1]) {
      query.endTime = dayjs(query.date[1]).format('YYYY-MM-DD 23:59:59')
    }

    if (appStore.isMobile) {
      if (query.startTime) {
        query.startTime = dayjs(query.startTime).format('YYYY-MM-DD HH:mm:ss')
      }
      if (query.endTime) {
        query.endTime = dayjs(query.endTime).format('YYYY-MM-DD 23:59:59')
      }
    }

    if (query.meetingJoinUserIdsList) {
      query.meetingJoinUserIdsList = getLeafNodes(query.meetingJoinUserIdsList)
    }

    const { status, info } = await getMeetingListApi(query)
    if (status) {
      meetingList.value = info.records || []
      total.value = info.total || 0
    }
  } catch (error) {
    console.error('获取会议列表失败：', error)
  } finally {
    loading.value = false
  }
}, 300)

/**
 * 叶子节点组成的数组
 */
const getLeafNodes = (arr: string[][] | string[] = []) => {
  if (Array.isArray(arr[0])) {
    return arr.map((e) => {
      if (Array.isArray(e)) {
        return e[e.length - 1]
      }
      return e
    })
  } else {
    return arr || []
  }
}

// 获取会议室名称
const getMeetingRoomName = (meetingRoomId: string) => {
  const room = roomList.value.find((item) => item.id === meetingRoomId)
  return room?.name || '未知会议室'
}

const roomList = shallowRef<MeetingRoomItemTransform[]>([])
const getRoomList = async () => {
  const { status, info } = await listPageApi({
    current: 1,
    size: 100,
  })
  if (status) {
    roomList.value = info.records.map((item) => ({
      ...item,
      startTime: '',
      endTime: '',
      responsibleUserIds: JSON.parse(item.responsibleUserIds || '[]'),
      applyUserIds: JSON.parse(item.applyUserIds || '[]'),
      applyCopyUserIds: JSON.parse(item.applyCopyUserIds || '[]'),
      meetingRoomDeviceIds: JSON.parse(item.meetingRoomDeviceIds || '[]'),
      serviceStaffUserIds: JSON.parse(item.serviceStaffUserIds || '[]'),
    }))
    MSStore.setMeetingRoomList(roomList.value)
  }
}
onBeforeMount(getRoomList)

// 获取主持人姓名
const getHostUserName = (hostUserId: string) => {
  return MSStore.userNicknameMap[hostUserId] || '未知用户'
}

// 格式化会议时间
const formatMeetingTime = (startTime: string, endTime: string) => {
  const start = dayjs(startTime)
  const end = dayjs(endTime)
  const startFormat = start.format('MM-DD HH:mm')
  const endFormat = end.format('HH:mm')
  return `${startFormat} - ${endFormat}`
}

// 选择会议
const handleSelectMeeting = (meeting: MeetingRoomVo) => {
  if (audioId.value) {
    joinMeetingRecord(audioId.value, meeting.id!)
  } else {
    // 触发选择事件
    eventbus.$emit('meetingSelected', meeting)
    handleClose()
  }
}

const joinMeetingRecord = async (audioId: string, meetingRecordId: string) => {
  const { status } = await joinMeetingRecordApi(audioId, meetingRecordId)
  if (status) {
    ElMessage.success('关联会议成功')
    handleClose()
    eventbus.$emit('refreshAudioList')
  }
}

// 关闭对话框
const handleClose = () => {
  visible.value = false
  // 重置搜索条件
  searchForm.value.subject = ''
  meetingList.value = []
}

// 打开对话框
const audioId = ref<string>('')
const openDialog = (id?: string) => {
  audioId.value = id || ''
  visible.value = true
  searchForm.value = cloneDeep(form.value)
  getMeetingList()
}

onMounted(() => {
  eventbus.$on('openMeetingSelectDialog', openDialog)
})

onBeforeUnmount(() => {
  eventbus.$off('openMeetingSelectDialog')
})
</script>

<style lang="scss" scoped>
:deep(.el-dialog__body) {
  height: calc(100vh - 122px) !important;
}
</style>
