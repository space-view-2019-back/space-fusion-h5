<template>
  <div class="flex flex-1 flex-col overflow-hidden" v-loading="false">
    <div
      class="flex-1 overflow-hidden"
      :class="{
        'vxe-loading': tableLoading,
      }"
    >
      <vxe-table
        :data="filteredTableData"
        height="100%"
        border="none"
        :row-config="{
          isHover: true,
        }"
        header-align="center"
        @cell-click="cellClickEvent"
      >
        <vxe-column
          align="center"
          v-if="!appStore.isMobile"
          type="seq"
          width="70"
        />
        <vxe-column width="70" v-if="!appStore.isMobile">
          <template #default>
            <img :src="imgPath" />
          </template>
        </vxe-column>

        <vxe-column
          field="subject"
          :show-overflow="false"
          title="主题"
          align="left"
          :minWidth="appStore.isMobile ? 120 : 300"
        />
        <vxe-column title="关键词" min-width="300" v-if="!appStore.isMobile">
          <template #default="{ row }">
            <div class="flex flex-wrap gap-2 overflow-y-auto p-3">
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
          v-if="!appStore.isMobile"
        />
        <vxe-column
          field="createAt"
          align="center"
          title="创建时间"
          width="200"
          v-if="!appStore.isMobile"
        />
        <vxe-column
          align="center"
          title="转写状态"
          :width="appStore.isMobile ? 100 : 160"
        >
          <template #default="{ row }">
            <Tag v-if="row.handleEndAt" type="success">转写完成</Tag>
            <Tag v-else type="info">转写中...</Tag>
          </template>
        </vxe-column>
        <vxe-column align="center" title="操作" width="100">
          <template #default="{ row }">
            <Popconfirm
              title="确定删除该语音记录吗？"
              :icon="Warning"
              icon-color="var(--error-color)"
              @confirm="deleteAudio(row.id)"
            >
              <template #reference>
                <Button link type="danger" @click="(e) => e.stopPropagation()">
                  删除
                </Button>
              </template>
            </Popconfirm>
          </template>
        </vxe-column>
      </vxe-table>
    </div>
    <div
      class="flex h-[48px] w-full justify-center bg-(--vxe-ui-layout-background-color)"
    >
      <Pagination
        v-model:current-page="page.currentPage"
        :page-size="page.pageSize"
        :pager-count="appStore.isMobile ? 5 : 7"
        background
        :size="appStore.isMobile ? 'small' : undefined"
        :layout="
          appStore.isMobile ? 'total,pager' : 'total,prev,pager,next,sizes'
        "
        :total="page.total"
        @change="pageChange"
        @size-change="pageSizeChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { Warning } from '@element-plus/icons-vue'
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
} from 'vue'

import { ElMessage } from 'element-plus'

import { Button, Pagination, Popconfirm, Tag } from '@monorepo/ui'

import {
  BAiMeetingAudio,
  deleteAudioApi,
  extractContentApi,
  getAiMeetingListApi,
  getAudioContentApi,
} from '@/api/oa-official-manage/aiMeeting'
import imgPath from '@/assets/images-oa/audio.png'
import { useAppStore } from '@/store'
import eventbus from '@/utils/eventbus'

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
const appStore = useAppStore()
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
      (item.subject &&
        item.subject
          .toLowerCase()
          .includes(props.searchForm.name.toLowerCase()))

    // 日期过滤
    const startDate =
      props.searchForm.date && props.searchForm.date[0]
        ? dayjs(props.searchForm.date[0]).startOf('day')
        : null
    const endDate =
      props.searchForm.date && props.searchForm.date[1]
        ? dayjs(props.searchForm.date[1]).endOf('day')
        : null

    let dateMatch = true

    // 如果开始日期和结束日期都为空，则不进行日期过滤
    if (!startDate && !endDate) {
      dateMatch = true
    }
    // 如果开始日期为空，则根据结束日期过滤
    else if (!startDate) {
      dateMatch = dayjs(item.createAt).isBefore(endDate)
    }
    // 如果结束日期为空，则根据开始日期过滤
    else if (!endDate) {
      dateMatch = dayjs(item.createAt).isAfter(startDate)
    }
    // 如果开始日期和结束日期都不为空，则根据开始日期和结束日期过滤
    else {
      dateMatch =
        dayjs(item.createAt).isAfter(startDate) &&
        dayjs(item.createAt).isBefore(endDate)
    }

    // 同时满足名称匹配和日期匹配条件
    return nameMatch && dateMatch
  })
})

const pageChange = (val: number) => {
  page.value.currentPage = val
  fetchData()
}

const pageSizeChange = (val: number) => {
  page.value.pageSize = val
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

const deleteAudio = async (id: string) => {
  const { status } = await deleteAudioApi(id)
  if (status) {
    ElMessage.success('删除成功')
    await fetchData()
  }
}

const cellClickEvent: VxeTableEvents.CellClick<BAiMeetingAudio> = async ({
  row,
  column,
}) => {
  if (column.title === '操作') {
    return
  }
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
  eventbus.$on('refreshAudioList', async (resetCurrentPage = true) => {
    if (resetCurrentPage) {
      page.value.currentPage = 1
    }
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
