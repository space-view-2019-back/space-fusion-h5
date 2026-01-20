<template>
  <div ref="examPanelContainer" class="h-full">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-[10px]">
        <Button
          size="small"
          @click="pushTestPaperDialogVisible = true"
          v-auth="['新增考试', route, 'test']"
        >
          <el-icon class="rotate-[48deg]"><CloseBold /></el-icon>
          <span class="ml-[4px]">新增考试</span>
        </Button>
        <div>
          <Input
            v-model="search"
            placeholder="输入考试名称"
            size="small"
            :prefix-icon="Search"
          />
        </div>
      </div>
      <div>
        <Button
          size="small"
          @click="classifyDialogVisible = true"
          v-auth="['考试分类新增', route, 'test']"
        >
          <el-icon><Setting /></el-icon>
          <span class="ml-[4px]">考试分类设置</span>
        </Button>
      </div>
    </div>

    <div class="mt-[12px]">
      <vxe-table
        :data="list"
        :height="height - 40"
        :scroll-y="{ enabled: true, gt: 100 }"
        align="center"
        border="none"
        :row-config="{ isHover: true, height: 60 }"
        show-overflow
        :loading="loading"
      >
        <vxe-column field="seq" type="seq" width="70" />
        <vxe-column field="title" title="考试名称" min-width="180" resizable />
        <vxe-column title="考试人员" width="100">
          <template #default="{ row }">
            <Button
              size="small"
              type="primary"
              link
              @click="handleTestUserList(row)"
            >
              {{ row.joinUserIds.length }}
            </Button>
          </template>
        </vxe-column>

        <vxe-column field="duration" title="考试时长" width="120">
          <template #default="{ row }">
            <div>{{ row.duration / 60 }}分钟</div>
          </template>
        </vxe-column>

        <vxe-column field="duration" title="考试开放时间" width="240">
          <template #default="{ row }">
            <div>
              <div>
                {{ row.startTime }}
              </div>
              <div class="leading-[1px]">~</div>
              <div>
                {{ row.endTime }}
              </div>
            </div>
          </template>
        </vxe-column>
        <vxe-column field="status" title="状态" width="100">
          <template #default="{ row }">
            <div>
              <div class="flex items-center justify-center gap-[10px]">
                <Tag :type="getStatus(row).type" size="small">
                  {{ getStatus(row).text }}
                </Tag>
              </div>
            </div>
          </template>
        </vxe-column>

        <vxe-column title="类型" width="100">
          <template #default="{ row }">
            <div>
              {{ row.type == ExamType.ONLINE ? '线上' : '线下' }}
            </div>
          </template>
        </vxe-column>

        <vxe-column field="testPaper" title="所用试卷">
          <template #default="{ row }">
            <div>
              {{ row.testPaper || '-' }}
            </div>
          </template>
        </vxe-column>

        <vxe-column field="totalQuestion" title="考试分类" width="200">
          <template #default="{ row }">
            <div>
              {{ Exam.examClassifyMap[row.categoryId]?.name || '-' }}
            </div>
          </template>
        </vxe-column>

        <vxe-column title="操作" width="200" fixed="right">
          <template #default="{ row }">
            <div class="btns">
              <Button
                type="info"
                size="small"
                link
                class="!p-[5px]"
                @click="handlePush(row)"
                v-auth="['任务发布', route, 'test']"
                v-tippy="'发布'"
              >
                <el-icon size="18" color="var(--icon-primary)">
                  <Promotion />
                </el-icon>
              </Button>

              <Button
                type="info"
                size="small"
                link
                class="!p-[5px]"
                @click="handleEdit(row)"
                v-auth="['任务编辑', route, 'test']"
                v-tippy="'编辑'"
              >
                <svg-icon
                  icon-class="edit"
                  size="22"
                  color="var(--icon-primary)"
                />
              </Button>

              <Button
                type="info"
                size="small"
                link
                class="!p-[5px]"
                :loading="row.statisticsLoading"
                @click="handleViewStat(row)"
                v-tippy="'视图统计'"
              >
                <svg-icon
                  icon-class="chart2"
                  size="18"
                  color="var(--icon-primary)"
                />
              </Button>

              <Button
                type="info"
                size="small"
                link
                class="!p-[5px]"
                @click="handleDelete(row)"
                v-tippy="'删除'"
                v-auth="['任务删除', route, 'test']"
              >
                <svg-icon
                  icon-class="remove"
                  size="22"
                  color="var(--error-color)"
                />
              </Button>
            </div>
          </template>
        </vxe-column>
      </vxe-table>
    </div>

    <ClassifyDialog v-model:visible="classifyDialogVisible" :dictType="1" />

    <PushTestPaperDialog
      v-model:visible="pushTestPaperDialogVisible"
      @refresh="getTestList"
    />

    <ViewStatisticsDialog v-model:visible="viewStatisticsDialogVisible" />

    <ConfirmDialog
      v-model:visible="confirmDialogVisible"
      :confirm-text="`确定`"
      :title="`确定删除【${deleteData?.title}】吗？`"
      :confirm-type="`danger`"
      @confirm="deleteTestPaper"
      :loading="deleteLoading"
      append-to-body
    />

    <TestUserListDialog v-model:visible="testUserListDialogVisible" />

    <ConfirmDialog
      v-model:visible="pushTestDialogVisible"
      :confirm-text="`确定`"
      :title="`确定发布【${pushTestData?.title}】吗？`"
      :confirm-type="`primary`"
      @confirm="handlePushTest"
      :loading="deleteLoading"
      append-to-body
    />
  </div>
</template>

<script setup lang="ts">
import {
  CloseBold,
  Plus,
  Promotion,
  Search,
  Setting,
} from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'
import PinyinMatch from 'pinyin-match'

import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { Button, ConfirmDialog, Input, Tag } from '@monorepo/ui'

import {
  deleteExamTaskApi,
  getExamTaskListApi,
  getTestListApi,
  pushExamApi,
  questionAnalysisReportApi,
} from '@oa/api/exam'
import { QueryTypeEnum, TestListRecord } from '@oa/api/exam/types'
import { useExamStore } from '@oa/store/modules/exam'
import eventbus from '@oa/utils/eventbus'

import { ExamType, TestPaperType } from '../enum'
import ClassifyDialog from './ClassifyDialog.vue'
import PushTestPaperDialog from './PushTestPaperDialog.vue'
import TestUserListDialog from './TestUserListDialog.vue'
import ViewStatisticsDialog from './ViewStatisticsDialog.vue'

const route = useRoute()

const Exam = useExamStore()

const addTestPaperDialogVisible = ref(false)
const classifyDialogVisible = ref(false)

const examPanelContainer = ref<any>(null)
const { height } = useElementSize(examPanelContainer)

const search = ref('')
const loading = ref(false)

const list = computed(() => {
  return tableData.value.filter((item: any) => {
    if (!search.value) {
      return item
    }
    if (PinyinMatch.match(item.title, search.value)) {
      return item
    }
  })
})

const testPaperList = ref<any[]>([])
const getTestPaperList = async () => {
  const res = await getTestListApi(search.value)
  if (res.status) {
    testPaperList.value = res.info.records
    tableData.value.forEach((item: any) => {
      const testPaper = testPaperList.value.find(
        (test) => test.id == item.paperId
      )

      if (testPaper) {
        item.testPaper = testPaper.name || '-'
        item.testPaperId = testPaper.id

        item.duration = testPaper.duration
      }
    })
  }
}

const getTestList = async () => {
  loading.value = true
  const res: any = await getExamTaskListApi(search.value)
  if (res.status) {
    tableData.value = res.info.records.map((item: any) => ({
      ...item,
      joinUserIds: JSON.parse(item.joinUserIds),
      testPaper: '-',
      testPaperId: '',
      duration: 0,
    }))
  }
  loading.value = false
  getTestPaperList()
}

onMounted(() => {
  getTestList()
})

const tableData = ref<TestListRecord[]>([])

const confirmDialogVisible = ref(false)
const deleteData = ref()
const handleDelete = (row: any) => {
  deleteData.value = row
  confirmDialogVisible.value = true
}

const deleteLoading = ref(false)
const deleteTestPaper = async () => {
  deleteLoading.value = true
  const res = await deleteExamTaskApi(deleteData.value.id)
  if (res.status) {
    ElMessage.success('删除成功')
    confirmDialogVisible.value = false
    getTestList()
  }
  deleteLoading.value = false
}

const handleEdit = (row: any) => {
  eventbus.$emit('editTest', row)
}

const viewStatisticsDialogVisible = ref(false)
const handleViewStat = async (row: any) => {
  try {
    row.statisticsLoading = true
    const { status, info } = await questionAnalysisReportApi(row.id!)
    if (status) {
      viewStatisticsDialogVisible.value = true
      eventbus.$emit('viewStatistics', info)
    }
  } finally {
    row.statisticsLoading = false
  }
}

const pushTestPaperDialogVisible = ref(false)
const pushTestData = ref()
const handlePush = (row: any) => {
  if (row.status == 1) {
    ElMessage.warning('试卷已发布')
    return
  }
  pushTestData.value = row
  pushTestDialogVisible.value = true
}

// 考试人员列表
const testUserListDialogVisible = ref(false)
const testUserListDialogData = ref()
const handleTestUserList = async (row: any) => {
  row.examTaskId = row.id
  row.queryType = QueryTypeEnum.ALL
  testUserListDialogVisible.value = true
  testUserListDialogData.value = row
  eventbus.$emit('showExamUserList', row)
}

// const handleStatus = async (row: any) => {
//   const res = await updateExamTaskStatusApi({
//     id: row.id,
//     status: row.status,
//   })
//   if (res.status) {
//     ElMessage.success('操作成功')
//     getTestList()
//   }
// }

const getStatus = (row: any) => {
  const status: any = {
    0: {
      text: '未发布',
      type: 'info',
    },
    1: {
      text: '已发布',
      type: 'primary',
    },
    2: {
      text: '已结束',
      type: 'danger',
    },
  }
  return status[row.status] || ''
}

const pushTestDialogVisible = ref(false)
const handlePushTest = async () => {
  const res = await pushExamApi(pushTestData.value.id)
  if (res.status) {
    ElMessage.success('发布成功')
    pushTestDialogVisible.value = false
    getTestList()
  }
}
</script>

<style scoped lang="scss">
:deep(.btns) {
  button {
    margin-left: 5px;
  }
}

:deep(.vxe-table--render-wrapper) {
  color: var(--text-primary);
  background-color: var(--fill-dark);
  .vxe-header--column {
    background-color: var(--info-color);
  }
  .vxe-table--header-inner-wrapper {
    background-color: var(--fill-dark);
  }
  .vxe-table--body-inner-wrapper {
    background-color: var(--fill-dark);
  }
  .vxe-table--scroll-y-virtual {
    display: none;
  }
}
</style>
