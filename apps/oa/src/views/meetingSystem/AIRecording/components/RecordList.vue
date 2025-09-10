<template>
  <div class="flex flex-1 flex-col overflow-hidden">
    <div class="flex-1 overflow-hidden">
      <vxe-table
        :data="filteredTableData"
        height="100%"
        border="none"
        ref="Table"
        :auto-resize="false"
        :row-config="{
          isHover: true,
        }"
        header-align="center"
        @cell-click="cellClickEvent"
      >
        <template v-if="!appStore.isMobile">
          <vxe-column align="center" type="seq" width="70" />
          <vxe-column width="70">
            <template #default>
              <img :src="imgPath" />
            </template>
          </vxe-column>
          <vxe-column
            field="subject"
            :show-overflow="false"
            title="主题"
            align="left"
            minWidth="250"
          />
          <vxe-column title="关键词" min-width="300">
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
          />
          <vxe-column
            align="center"
            title="创建信息"
            v-if="!appStore.isMobile"
            width="220"
          >
            <template #default="{ row }">
              <Popover placement="top-start" :width="200" trigger="hover">
                <template #reference>
                  <div>
                    <div class="mb-1 flex items-center justify-center gap-2">
                      <img
                        :src="row.creatInfo?.avatar"
                        class="h-8 w-8 rounded-full"
                      />
                      <span>{{ row.creatInfo?.nickname }}</span>
                    </div>
                    <div>{{ row.createAt }}</div>
                  </div>
                </template>
                <div class="flex flex-col gap-2">
                  <div class="flex items-center gap-2">
                    <span>部门：{{ row.creatInfo?.department }}</span>
                  </div>
                </div>
              </Popover>
            </template>
          </vxe-column>
          <vxe-column align="center" title="提取状态" width="140">
            <template #default="{ row }">
              <div class="mb-1">
                <Tag effect="plain" v-if="row.handleEndAt" type="success">
                  <div class="flex items-center gap-1">
                    <span>录音转写</span>
                    <el-icon size="16"><SuccessFilled /></el-icon>
                  </div>
                </Tag>
                <Tag effect="plain" v-else type="info">
                  <div class="flex items-center gap-1">
                    <span>录音转写</span>
                    <div class="flex items-center">
                      <span class="animate-pulse-dot animate-pulse-delay-0">
                        .
                      </span>
                      <span class="animate-pulse-dot animate-pulse-delay-1">
                        .
                      </span>
                      <span class="animate-pulse-dot animate-pulse-delay-2">
                        .
                      </span>
                    </div>
                  </div>
                </Tag>
              </div>
              <div>
                <Tag effect="plain" v-if="row.aiExtractAt" type="success">
                  <div class="flex items-center gap-1">
                    <span>AI 总结</span>
                    <el-icon size="16"><SuccessFilled /></el-icon>
                  </div>
                </Tag>

                <Tag effect="plain" v-else type="info">
                  <div class="flex items-center gap-1">
                    <span>AI总结</span>
                    <div class="flex h-full items-center">
                      <span class="animate-pulse-dot animate-pulse-delay-0">
                        .
                      </span>
                      <span class="animate-pulse-dot animate-pulse-delay-1">
                        .
                      </span>
                      <span class="animate-pulse-dot animate-pulse-delay-2">
                        .
                      </span>
                    </div>
                  </div>
                </Tag>
              </div>
            </template>
          </vxe-column>
          <vxe-column align="center" title="关联会议" width="140">
            <template #default="{ row }">
              <div
                class="text-(--el-color-success)"
                v-if="row.meetingInfo"
                @click.stop="openMeetingSelect(row)"
              >
                {{ row.meetingInfo }}
              </div>
              <Button
                v-else
                type="primary"
                link
                @click.stop="openMeetingSelect(row)"
              >
                选择
              </Button>
            </template>
          </vxe-column>
          <vxe-column align="center" title="操作" width="140">
            <template #default="{ row }">
              <template v-if="!row.delFlag">
                <Button disabled link>删除</Button>
              </template>
              <Popconfirm
                v-else
                title="确定删除该语音记录吗？"
                :icon="Warning"
                icon-color="var(--error-color)"
                @confirm="deleteAudio(row.id)"
              >
                <template #reference>
                  <Button
                    link
                    type="danger"
                    @click="(e) => e.stopPropagation()"
                  >
                    删除
                  </Button>
                </template>
              </Popconfirm>
            </template>
          </vxe-column>
        </template>
        <!-- 手机端 -->
        <template v-else>
          <vxe-column
            field="subject"
            :show-overflow="false"
            title="主题"
            align="left"
            fixed="left"
            min-width="120"
          />

          <vxe-column align="center" title="提取状态" width="80">
            <template #default="{ row }">
              <div>
                <Tag
                  effect="plain"
                  size="small"
                  v-if="row.handleEndAt"
                  type="success"
                >
                  <div class="flex items-center gap-1">
                    <span>转写</span>
                    <el-icon size="16"><SuccessFilled /></el-icon>
                  </div>
                </Tag>
                <Tag size="small" effect="plain" v-else type="info">
                  <div class="flex items-center gap-1">
                    <span>转写</span>
                    <div class="flex items-center">
                      <span class="animate-pulse-dot animate-pulse-delay-0">
                        .
                      </span>
                      <span class="animate-pulse-dot animate-pulse-delay-1">
                        .
                      </span>
                      <span class="animate-pulse-dot animate-pulse-delay-2">
                        .
                      </span>
                    </div>
                  </div>
                </Tag>
              </div>
              <div>
                <Tag
                  effect="plain"
                  size="small"
                  v-if="row.aiExtractAt"
                  type="success"
                >
                  <div class="flex items-center gap-1">
                    <span>总结</span>
                    <el-icon size="16"><SuccessFilled /></el-icon>
                  </div>
                </Tag>

                <Tag size="small" effect="plain" v-else type="info">
                  <div class="flex items-center gap-1">
                    <span>总结</span>
                    <div class="flex h-full items-center">
                      <span class="animate-pulse-dot animate-pulse-delay-0">
                        .
                      </span>
                      <span class="animate-pulse-dot animate-pulse-delay-1">
                        .
                      </span>
                      <span class="animate-pulse-dot animate-pulse-delay-2">
                        .
                      </span>
                    </div>
                  </div>
                </Tag>
              </div>
            </template>
          </vxe-column>
          <vxe-column
            align="center"
            title="创建人"
            v-if="appStore.isMobile"
            width="70"
          >
            <template #default="{ row }">
              <div class="flex flex-col items-center justify-center gap-1">
                <img
                  :src="row.creatInfo?.avatar"
                  class="h-8 w-8 rounded-full"
                />
                <span class="text-xs">{{ row.creatInfo?.nickname }}</span>
              </div>
            </template>
          </vxe-column>
          <vxe-column align="center" title="关联会议" width="120" show-overflow>
            <template #default="{ row }">
              <div
                class="text-(--el-color-success)"
                v-if="row.meetingInfo"
                @click.stop="openMeetingSelect(row)"
              >
                {{ row.meetingInfo }}
              </div>
              <Button
                v-else
                type="primary"
                link
                @click.stop="openMeetingSelect(row)"
              >
                选择
              </Button>
            </template>
          </vxe-column>
          <vxe-column align="center" title="操作" width="70">
            <template #default="{ row }">
              <template v-if="!row.delFlag">
                <Button size="small" disabled link>删除</Button>
              </template>
              <Popconfirm
                v-else
                title="确定删除该语音记录吗？"
                :icon="Warning"
                icon-color="var(--error-color)"
                @confirm="deleteAudio(row.id)"
              >
                <template #reference>
                  <Button
                    size="small"
                    link
                    type="danger"
                    @click="(e) => e.stopPropagation()"
                  >
                    删除
                  </Button>
                </template>
              </Popconfirm>
            </template>
          </vxe-column>
        </template>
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
        :page-sizes="[10, 20, 30]"
        :total="page.total"
        @change="pageChange"
        @size-change="pageSizeChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { SuccessFilled, Warning } from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import { cloneDeep, debounce } from 'lodash-es'
import { VxeTableEvents, VxeTableInstance } from 'vxe-table'

import {
  computed,
  onBeforeMount,
  onBeforeUnmount,
  onMounted,
  PropType,
  ref,
  watch,
} from 'vue'

import { ElMessage } from 'element-plus'

import { Button, Pagination, Popconfirm, Popover, Tag } from '@monorepo/ui'

import {
  AudioContent,
  BAiMeetingAudio,
  deleteAudioApi,
  extractContentApi,
  getAiMeetingListApi,
  getAudioContentApi,
  MeetingContentExtractDTO,
} from '@oa/api/space-cloud-office-platform/aiMeeting'
import imgPath from '@oa/assets/images-oa/audio.png'
import { useAppStore } from '@oa/store'
import eventbus from '@oa/utils/eventbus'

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
const Table = ref<VxeTableInstance>()
watch(
  [() => appStore.containerSize.width],
  debounce(() => {
    Table.value?.recalculate(true)
  }, 100)
)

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

const openMeetingSelect = (row: BAiMeetingAudio) => {
  eventbus.$emit('openMeetingSelectDialog', row.id!)
}

const cellClickEvent: VxeTableEvents.CellClick<BAiMeetingAudio> = async ({
  row,
  column,
}) => {
  if (column.title === '操作') {
    return
  }
  tableLoading.value = true

  let info1: AudioContent[] = []
  try {
    const { status, info } = await getAudioContentApi(row.id!)
    if (status && info) {
      info1 = info
    }
  } catch (error) {
    console.error('获取语音原文内容失败:', error)
  }

  let info2: MeetingContentExtractDTO = {}
  try {
    const { status, info } = await extractContentApi(row.id!)
    if (status && info) {
      info2 = info
    }
  } catch (error) {
    console.error('获取语音原文内容失败:', error)
  }

  const record = {
    row: {
      ...row,
      extractResultObj: info2,
    },
    audioContent: info1,
  }
  eventbus.$emit('openRecordDialog', cloneDeep(record))
  tableLoading.value = false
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

  // 设置10s刷新一次数据的定时器
  refreshTimer.value = window.setInterval(() => {
    fetchData()
  }, 10 * 1000)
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

// 自定义的从左到右依次闪烁动画
.animate-pulse-dot {
  font-weight: 700;
  font-size: 16px;
  animation: pulse 1.5s ease-in-out infinite;
  opacity: 0.3;
  margin-top: -4px;
}

.animate-pulse-delay-0 {
  animation-delay: 0s;
}

.animate-pulse-delay-1 {
  animation-delay: 0.3s;
}

.animate-pulse-delay-2 {
  animation-delay: 0.6s;
}

@keyframes pulse {
  0%,
  100% {
    opacity: 0.2;
  }
  50% {
    opacity: 1;
  }
}
</style>
