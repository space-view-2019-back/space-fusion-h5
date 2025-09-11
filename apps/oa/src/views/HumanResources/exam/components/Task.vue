<template>
  <div ref="examPanelContainer" class="h-full">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-[10px]">
        <div>
          <Input
            v-model="search"
            placeholder="输入考试标题"
            size="small"
            :prefix-icon="Search"
          />
        </div>
      </div>
    </div>

    <div class="mt-[12px]">
      <vxe-table
        :data="list"
        :height="height - 40"
        :scroll-y="{ enabled: true, gt: 100 }"
        align="center"
        :row-config="{ isHover: true, height: 60 }"
        show-overflow
        :loading="loading"
        border="none"
      >
        <vxe-column field="seq" type="seq" width="70" />
        <vxe-column field="title" title="考试标题" min-width="200" />

        <vxe-column title="考试开放时间" width="300">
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

        <vxe-column title="最晚补考时间" width="300">
          <template #default="{ row }">
            <div>
              {{ row.repeatExamEndTime }}
            </div>
          </template>
        </vxe-column>

        <vxe-column field="duration" title="考试时长" width="100">
          <template #default="{ row }">
            {{ formatSeconds(row.duration) }}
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

        <vxe-column field="totalScore" title="满分分数" width="100">
          <template #default="{ row }">
            <div>
              {{ row.totalScore || '-' }}
            </div>
          </template>
        </vxe-column>

        <vxe-column field="lastExamScore" title="得分" width="100">
          <template #default="{ row }">
            <div>
              {{ row.lastExamScore || '-' }}
            </div>
          </template>
        </vxe-column>
        <vxe-column field="userNeedRepeatExam" title="考试通过" width="100">
          <template #default="{ row }">
            <div>
              <Tag :type="row.whetherPass ? 'success' : 'warning'" size="small">
                {{ row.whetherPass ? '是' : '否' }}
              </Tag>
            </div>
          </template>
        </vxe-column>

        <vxe-column title="操作" width="200" fixed="right">
          <template #default="{ row }">
            <div class="btns">
              <Button
                type="info"
                size="small"
                text
                class="!p-[5px]"
                @click="handlePush(row)"
                v-if="getTaskStatus(row) == 2"
                v-auth="['考试', route, 'task']"
                v-tooltip="'去考试'"
              >
                <el-icon size="18" color="var(--icon-primary)">
                  <Promotion />
                </el-icon>
              </Button>

              <Button
                type="info"
                size="small"
                text
                class="!p-[5px]"
                @click="handlePush(row)"
                v-if="getTaskStatus(row) == 5"
                v-auth="['考试', route, 'task']"
                v-tooltip="'继续考试'"
              >
                <SvgIcon
                  icon-class="继续考试"
                  size="20"
                  color="var(--primary-color)"
                />
              </Button>

              <Button
                type="info"
                size="small"
                text
                class="!p-[5px]"
                @click="handlePush(row)"
                v-auth="['考试', route, 'task']"
                v-tooltip="'补考'"
                v-if="getTaskStatus(row) == 3"
              >
                <span
                  class="inline-block rounded-full border border-(--primary-color) px-[3px] pt-[1px] pl-[4px] text-center text-xs text-(--primary-color)"
                  style="font-size: 11px"
                >
                  补
                </span>
              </Button>
            </div>
          </template>
        </vxe-column>
      </vxe-table>
    </div>

    <PushTestPaperDialog
      v-model:visible="pushTestPaperDialogVisible"
      @refresh="getTestList"
    />

    <TestDialog
      v-model:visible="testDialogVisible"
      @handle-submit="handleSubmitTest"
      @refresh="getTestList"
    />

    <AnswerStatDialog
      v-model:visible="answerStatDialogVisible"
      @handle-re-exam="handleReExam"
    />

    <TestUserListDialog v-model:visible="testUserListDialogVisible" />

    <AnswerSynopsisDialog
      v-model:visible="answerSynopsisDialogVisible"
      @handle-re-exam="handleReExam"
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

import { SvgIcon } from '@monorepo/svgIcon'
import {
  Button,
  Cascader,
  ConfirmDialog,
  Input,
  Select,
  SelectOption,
  Switch,
  Tag,
} from '@monorepo/ui'

import {
  deleteExamTaskApi,
  getExamDetailApi,
  getExamRecordIdApi,
  getExamTaskDetailApi,
  getExamTaskListShowApi,
  getTestListApi,
  pushExamApi,
  showRecordPaper,
  startExamApi,
} from '@oa/api/exam'
import { examTaskDetail } from '@oa/api/exam/index'
import { TestListRecord } from '@oa/api/exam/types'
import { useExamStore } from '@oa/store/modules/exam'
import eventbus from '@oa/utils/eventbus'

import { ExamType, TestPaperType } from '../enum'
import { formatSeconds } from '../utils'
import AnswerStatDialog from './AnswerStatDialog.vue'
import AnswerSynopsisDialog from './AnswerSynopsisDialog.vue'
import PushTestPaperDialog from './PushTestPaperDialog.vue'
import TestDialog from './TestDialog.vue'
import TestUserListDialog from './TestUserListDialog.vue'

const Exam = useExamStore()
const route = useRoute()

const testDialogVisible = ref(false)
const answerStatDialogVisible = ref(false)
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
  const res = await getExamTaskListShowApi(search.value)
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
  if (Exam.taskId) {
    showAnswerSynopsis(Exam.taskId)
    Exam.setTaskId('')
    setTimeout(() => {
      getTestList()
    }, 1000)
  } else {
    getTestList()
  }
})

const showAnswerSynopsis = async (taskId: string) => {
  const res = await getExamTaskDetail(taskId)

  if (res.hadExam) {
    handleSubmitTest(taskId)
  } else {
    eventbus.$emit('answerSynopsis', res)
  }
}

// 判断考试的状态 1 未开始  2 进行中  3可补考 4 已结束 5考试中
const getTaskStatus = (row: any): 1 | 2 | 3 | 4 | 5 => {
  const startTime = new Date().getTime()
  // 结束时间
  const endTime = new Date(row.endTime).getTime()
  // 考试开始时间
  const startExamTime = new Date(row.startTime).getTime()

  // 判断是否开始
  if (startTime < startExamTime) {
    return 1
  }

  // 判断是否已经结束
  if (startTime > endTime) {
    // 判断是否有补考时间
    if (row.repeatExamEndTime && row.userNeedRepeatExam) {
      const overTime = new Date(row.repeatExamEndTime).getTime()
      // 判断是否超出补考时间
      if (startTime > overTime) {
        return 4
      } else {
        // 没有超出补考时间
        return 3
      }
    }

    return 4
  }
  // 判断是否有未结束的考试
  if (row.hasInProgressExam) {
    return 5
  }
  return 2
}

const tableData = ref<TestListRecord[]>([])

const pushTestPaperDialogVisible = ref(false)
const pushTestData = ref()
const answerSynopsisDialogVisible = ref(false)
const handlePush = async (row: any) => {
  if (row.status != 1) {
    ElMessage.warning('考试未开始')
    return
  }
  if (row.hadExam) {
    handleSubmitTest(row.id)
  } else {
    handleReExam(row)
  }
}

const handleReExam = async (row: any) => {
  if (row.status != 1) {
    ElMessage.warning('考试未开始')
    return
  }

  const startRes = await startExamApi({
    id: row.id,
    type: row.hadExam || row.userNeedRepeatExam ? '2' : '1',
  })

  if (startRes.status) {
    if (startRes.msg && startRes.msg == '101') {
      ElMessage.info('考试进行中')
      const res = await getExamRecordIdApi(row.id)
      if (res.status) {
        const { info } = await showRecordPaper(res.info)
        eventbus.$emit('startTest', { ...info, taskId: row.id })
      }
    } else {
      const { info } = await showRecordPaper(startRes.info.id)
      eventbus.$emit('startTest', { ...info, taskId: row.id })
    }
  }
}

const getStatus = (row: any) => {
  const startTimeDate = new Date(row.startTime)
  const endTimeDate = new Date(row.endTime)
  const now = new Date()

  if (now < startTimeDate) {
    return {
      text: '未开始',
      type: 'info',
    }
  }

  if (now > endTimeDate) {
    return {
      text: '已结束',
      type: 'danger',
    }
  }

  if (now > startTimeDate && now < endTimeDate) {
    return {
      text: '进行中',
      type: 'primary',
    }
  }

  return {
    text: '已结束',
    type: 'danger',
  }
}

const pushTestDialogVisible = ref(false)

const handlePreview = async (row: any) => {
  console.log(row, 'row--------')

  if (row.status != 1) {
    ElMessage.warning('考试未开始')
    return
  }

  if (typeof row.maxScore != 'number') {
    ElMessage.warning('请先完成考试')
    return
  }

  const res = await getExamTaskDetailApi(row.id)
  if (res.status) {
    eventbus.$emit('answerStat', {
      data: res.info,
      row,
    })
  }
}

// 考试人员列表
const testUserListDialogVisible = ref(false)
const testUserListDialogData = ref()
const handleTestUserList = async (row: any) => {
  testUserListDialogVisible.value = true
  testUserListDialogData.value = row
  eventbus.$emit('showExamUserList', row)
}

const getExamTaskDetail = async (examRecordId: string) => {
  const res = await examTaskDetail(examRecordId)
  if (res.status) {
    return {
      ...res.info,
      joinUserIds: JSON.parse(res.info.joinUserIds),
    }
  }
}

const handleSubmitTest = async (examRecordId: string) => {
  const res = await getExamTaskDetail(examRecordId)

  if (res?.hadExam) {
    const res2 = await getExamTaskDetailApi(examRecordId)
    if (res2.status) {
      eventbus.$emit('answerStat', {
        data: res2.info,
        row: res,
      })
    }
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
    background-color: var(--info-color);
  }
  .vxe-table--body-inner-wrapper {
    background-color: var(--fill-dark);
  }
  .vxe-table--scroll-y-virtual {
    display: none;
  }
}
</style>
