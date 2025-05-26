<template>
  <div class="flex flex-1 flex-col overflow-hidden" v-loading="tableLoading">
    <div class="flex-1 overflow-hidden">
      <vxe-table
        :data="filteredTableData"
        height="100%"
        border="none"
        :row-config="{
          isHover: true,
        }"
        show-overflow
        :cell-config="{ height: 88 }"
        header-align="center"
        @cell-click="cellClickEvent"
      >
        <vxe-column align="center" type="seq" width="70" />
        <vxe-column width="70">
          <template #default>
            <img :src="imgPath" />
          </template>
        </vxe-column>

        <vxe-column
          field="fileName"
          :show-overflow="false"
          title="文件名"
          align="left"
          width="300"
        />
        <vxe-column title="关键词" min-width="300">
          <template #default="{ row }">
            <div class="flex h-[78px] flex-wrap gap-2 overflow-y-auto p-3">
              <Tag
                type="primary"
                effect="plain"
                v-for="(keyword, index) in row?.extractResultObj?.KEYWORDS"
                :key="index"
              >
                {{ keyword }}
              </Tag>
            </div>
          </template>
        </vxe-column>

        <vxe-column
          field="extractResultObj.SUMMARY"
          title="摘要"
          align="left"
          min-width="300"
        />
        <vxe-column
          field="createAt"
          align="center"
          title="创建时间"
          width="200"
        />
      </vxe-table>
    </div>
    <div
      class="flex h-[48px] w-full justify-center bg-(--vxe-ui-layout-background-color)"
    >
      <Pagination
        v-model:current-page="page.currentPage"
        :page-size="page.pageSize"
        background
        layout="total,prev,pager,next"
        :total="page.total"
        @change="pageChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import { cloneDeep } from 'lodash-es'
import { VxeTableEvents } from 'vxe-table'

import {
  computed,
  onBeforeMount,
  onBeforeUnmount,
  onMounted,
  PropType,
  ref,
  watch,
} from 'vue'

import { Pagination, Tag } from '@monorepo/ui'

import {
  BAiMeetingAudio,
  extractContentApi,
  getAiMeetingListApi,
  getAudioContentApi,
} from '@/api/oa-official-manage/aiMeeting'
import imgPath from '@/assets/images-oa/audio.png'
import eventbus from '@/utils/eventbus'

// 定义音频记录的接口
interface AudioRecord {
  id: string
  fileName: string
  filePath: string
  createAt: string
}

const props = defineProps({
  searchForm: {
    type: Object as PropType<{
      name: string
      date: string[]
    }>,
    default: () => ({
      name: '',
      date: [],
    }),
  },
})

const tableData = ref<BAiMeetingAudio[]>([])
const tableLoading = ref(false)
const refreshTimer = ref<number | null>(null)

const page = ref({
  currentPage: 1,
  pageSize: 10,
  total: 0,
})

// 过滤后的表格数据
const filteredTableData = computed(() => {
  if (!tableData.value.length) return []

  return tableData.value.filter((item) => {
    // 名称过滤
    const nameMatch =
      !props.searchForm.name ||
      (item.fileName &&
        item.fileName
          .toLowerCase()
          .includes(props.searchForm.name.toLowerCase()))

    // 日期过滤
    const startDate =
      props.searchForm.date && props.searchForm.date.length === 2
        ? dayjs(props.searchForm.date[0]).startOf('day')
        : null
    const endDate =
      props.searchForm.date && props.searchForm.date.length === 2
        ? dayjs(props.searchForm.date[1]).endOf('day')
        : null

    const dateMatch =
      !startDate ||
      !endDate ||
      (item.createAt &&
        (dayjs(item.createAt).isAfter(startDate) ||
          dayjs(item.createAt).isSame(startDate, 'day')) &&
        (dayjs(item.createAt).isBefore(endDate) ||
          dayjs(item.createAt).isSame(endDate, 'day')))

    return nameMatch && dateMatch
  })
})

const pageChange = () => {
  fetchData()
}

// 从API获取数据的方法
const fetchData = async () => {
  tableLoading.value = true
  try {
    const { status, info } = await getAiMeetingListApi(
      page.value.currentPage,
      page.value.pageSize
    )
    if (status && info) {
      tableData.value = info.records || []
      page.value.total = info.total || 0
      page.value.currentPage = info.current || 1
    }
  } catch (error) {
    console.error('获取数据失败:', error)
  } finally {
    tableLoading.value = false
  }
}

// 监听搜索条件变化
// watch(
//   () => props.searchForm,
//   () => {
//     // 搜索条件变化时，重置到第一页并重新获取数据
//     page.value.currentPage = 1
//     fetchData()
//   },
//   { deep: true }
// )

const cellClickEvent: VxeTableEvents.CellClick<BAiMeetingAudio> = async ({
  row,
}) => {
  tableLoading.value = true
  try {
    // 获取语音原文内容
    const { status, info } = await getAudioContentApi(row.id!)
    // 获取文案重提取内容
    const { status: status2, info: info2 } = await extractContentApi(row.id!)
    if (status && status2) {
      const record = {
        row: {
          ...row,
          extractResultObj: info2,
        },
        audioContent: info,
      }
      eventbus.$emit('openRecordDialog', cloneDeep(record))
    }
  } finally {
    tableLoading.value = false
  }
}

onBeforeMount(() => {
  fetchData()
})
onMounted(() => {
  // 监听刷新列表事件
  eventbus.$on('refreshAudioList', async () => {
    page.value.currentPage = 1
    await fetchData()
  })

  // 设置一分钟刷新一次数据的定时器
  refreshTimer.value = window.setInterval(() => {
    fetchData()
  }, 60 * 1000) // 60000毫秒 = 1分钟
})

onBeforeUnmount(() => {
  // 移除事件监听
  eventbus.$off('refreshAudioList')

  // 清除定时器
  if (refreshTimer.value !== null) {
    clearInterval(refreshTimer.value)
    refreshTimer.value = null
  }
})
</script>

<style lang="scss" scoped>
:deep(.vxe-table) {
  .vxe-body--row {
    cursor: pointer;
  }
}
</style>
