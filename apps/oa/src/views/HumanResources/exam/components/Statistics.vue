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
        <vxe-column title="发布人" width="120">
          <template #default="{ row }">
            <Tag size="small" effect="plain">
              {{ Exam.userNicknameMap[row.publishUserId] || '-' }}
            </Tag>
          </template>
        </vxe-column>
        <vxe-column title="考试人员" width="120">
          <template #default="{ row }">
            <Button
              type="primary"
              link
              @click="handleTestUserList(row, QueryTypeEnum.ALL)"
            >
              {{ row.joinUserIds.length }}
            </Button>
          </template>
        </vxe-column>
        <vxe-column title="合格" width="120">
          <template #default="{ row }">
            <Button
              type="primary"
              link
              @click="handleTestUserList(row, QueryTypeEnum.PASS)"
            >
              {{ row.passedCount == void 0 ? '--' : row.passedCount }}
            </Button>
          </template>
        </vxe-column>
        <vxe-column title="未完成" width="120">
          <template #default="{ row }">
            <Button
              link
              type="primary"
              @click="handleTestUserList(row, QueryTypeEnum.UNFINISHED)"
            >
              {{ row.incompleteCount == void 0 ? '--' : row.incompleteCount }}
            </Button>
          </template>
        </vxe-column>
        <vxe-column title="合格率" width="100">
          <template #default="{ row }">
            <span v-if="isNaN(row.passRate)">--</span>
            <span v-else>{{ row.passRate * 100 }}%</span>
          </template>
        </vxe-column>
        <vxe-column title="参加率" width="100">
          <template #default="{ row }">
            {{ isNaN(row.joinRate) ? 0 : row.joinRate * 100 }}%
          </template>
        </vxe-column>

        <vxe-column title="按部门" width="120" fixed="right">
          <template #default="{ row }">
            <div class="btns">
              <Button
                type="primary"
                link
                class="!p-[5px]"
                @click="handleDeptAnalysis(row)"
              >
                查看
              </Button>
            </div>
          </template>
        </vxe-column>
      </vxe-table>
    </div>

    <TestUserListDialog v-model:visible="testUserListDialogVisible" />
    <DeptStatisticsDialog @handle-test-user-list="handleTestUserList" />
  </div>
</template>

<script setup lang="ts">
import { Search } from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'
import PinyinMatch from 'pinyin-match'

import { computed, onMounted, ref } from 'vue'

import { Button, Input, Tag } from '@monorepo/ui'

import { getListShowPageApi, getTestListApi } from '@oa/api/exam'
import { QueryTypeEnum, TestListRecord } from '@oa/api/exam/types'
import { useExamStore } from '@oa/store/modules/exam'
import eventbus from '@oa/utils/eventbus'

import DeptStatisticsDialog from './DeptStatisticsDialog.vue'
import TestUserListDialog from './TestUserListDialog.vue'

const Exam = useExamStore()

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
  const res = await getListShowPageApi()
  if (res.status) {
    // @ts-ignore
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

const handleDeptAnalysis = async (row: any) => {
  eventbus.$emit('viewDeptStatistics', {
    title: row.title,
    examTaskId: row.id,
  })
}

// 考试人员列表
const testUserListDialogVisible = ref(false)
const handleTestUserList = async (row: any, queryType?: QueryTypeEnum) => {
  testUserListDialogVisible.value = true
  if (!row.examTaskId) {
    row.examTaskId = row.id
  }
  if (queryType !== void 0) {
    row.queryType = queryType
  }
  eventbus.$emit('showExamUserList', row)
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
