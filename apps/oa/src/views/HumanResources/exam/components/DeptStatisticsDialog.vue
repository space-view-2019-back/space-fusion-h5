<template>
  <div>
    <BaseDialog
      v-model:visible="visible"
      :showFullScreen="true"
      v-model:is-full-screen="isFullScreen"
      destroy-on-close
      customClass="classify-dialog"
      submitText="关闭"
      @confirm="visible = false"
      @close="handleClose"
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-base font-bold text-(--text-primary)">
            <span class="mr-4">按部门统计</span>
            <span class="text-(--error-color)">考试：{{ title }}</span>
          </div>
        </div>
      </template>
      <div class="mt-[12px] flex h-[calc(100%-20px)] gap-4 overflow-y-auto">
        <!-- 左侧部门树 -->
        <div class="w-[280px] overflow-auto border border-(--border-color)">
          <Checkbox
            v-model="checked"
            class="mt-4 ml-4"
            @change="handleCheckedChange"
            label="全选"
          />
          <Tree
            ref="treeRef"
            :data="Exam.deptList"
            @check="handleCheck"
            node-key="id"
            show-checkbox
            :props="{
              label: 'deptName',
            }"
          />
        </div>
        <!-- 右侧table -->
        <div class="flex flex-1 flex-col overflow-hidden">
          <div class="flex-1 overflow-hidden">
            <vxe-table
              height="100%"
              border="none"
              ref="Table"
              :data="tableData"
              align="center"
              header-align="center"
            >
              <vxe-column type="seq" title="序号" />
              <vxe-column title="部门">
                <template #default="{ row }">
                  <span>{{ Exam.userNicknameMap[row.deptId] }}</span>
                </template>
              </vxe-column>
              <vxe-column title="可见范围">
                <template #default="{ row }">
                  <Button
                    type="primary"
                    link
                    class="!p-[5px]"
                    @click="
                      handleTestUserList(row, QueryTypeEnum.VISIBLE_SCOPE)
                    "
                  >
                    {{
                      row.visibleScopeCount == void 0
                        ? '--'
                        : row.visibleScopeCount
                    }}
                  </Button>
                </template>
              </vxe-column>
              <vxe-column field="hadJoinExamCount" title="参加">
                <template #default="{ row }">
                  <Button
                    type="primary"
                    link
                    class="!p-[5px]"
                    @click="handleTestUserList(row, QueryTypeEnum.PARTICIPATE)"
                  >
                    {{ row.hadJoinExamCount }}
                  </Button>
                </template>
              </vxe-column>
              <vxe-column field="passedCount" title="合格">
                <template #default="{ row }">
                  <Button
                    type="primary"
                    link
                    class="!p-[5px]"
                    @click="handleTestUserList(row, QueryTypeEnum.PASS)"
                  >
                    {{ row.passedCount == void 0 ? '--' : row.passedCount }}
                  </Button>
                </template>
              </vxe-column>
              <vxe-column field="unPassedCount" title="不合格">
                <template #default="{ row }">
                  <Button
                    type="primary"
                    link
                    class="!p-[5px]"
                    @click="handleTestUserList(row, QueryTypeEnum.FAIL)"
                  >
                    {{ row.unPassedCount == void 0 ? '--' : row.unPassedCount }}
                  </Button>
                </template>
              </vxe-column>
              <vxe-column field="incompleteCount" title="未完成">
                <template #default="{ row }">
                  <Button
                    type="primary"
                    link
                    class="!p-[5px]"
                    @click="handleTestUserList(row, QueryTypeEnum.UNFINISHED)"
                  >
                    {{
                      row.incompleteCount == void 0 ? '--' : row.incompleteCount
                    }}
                  </Button>
                </template>
              </vxe-column>
              <vxe-column field="lowestScore" title="最低分" />
              <vxe-column field="highestScore" title="最高分" />
              <vxe-column field="averageScore" title="平均分" />
              <vxe-column field="joinRate" title="参加率">
                <template #default="{ row }">
                  <span v-if="isNaN(row.joinRate)">--</span>
                  <span v-else>{{ row.joinRate * 100 }}%</span>
                </template>
              </vxe-column>
              <vxe-column field="passRate" title="合格率">
                <template #default="{ row }">
                  <span v-if="isNaN(row.passRate)">--</span>
                  <span v-else>{{ row.passRate * 100 }}%</span>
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
                appStore.isMobile
                  ? 'total,pager'
                  : 'total,prev,pager,next,sizes'
              "
              :page-sizes="[10, 20, 30]"
              :total="page.total"
              @change="pageChange"
              @size-change="pageSizeChange"
            />
          </div>
        </div>
      </div>
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import { debounce } from 'lodash-es'
import { VxeTableInstance } from 'vxe-table'

import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { BaseDialog, Button, Checkbox, Pagination, Tree } from '@monorepo/ui'

import { taskAnalysisReportByDeptApi } from '@/api/exam'
import { QueryTypeEnum } from '@/api/exam/types'
import { useAppStore, useExamStore } from '@/store'
import eventbus from '@/utils/eventbus'

const Exam = useExamStore()
const appStore = useAppStore()
const Table = ref<VxeTableInstance>()
const emit = defineEmits(['handleTestUserList'])

watch(
  [() => appStore.containerSize.width],
  debounce(() => {
    Table.value?.recalculate(true)
  }, 100)
)
const visible = ref(false)
const checked = ref(false)

const isFullScreen = ref(true)

const title = ref('')
const examTaskId = ref('')

const treeRef = ref<InstanceType<typeof Tree> | null>(null)

const handleClose = () => {
  console.log('handleClose')
  visible.value = false
  tableData.value = []
  page.value.currentPage = 1
  page.value.pageSize = 10
  page.value.total = 0
  deptIdList.value = []
  treeRef.value?.setCheckedKeys([])
  checked.value = false
}

const handleCheckedChange = (val: boolean) => {
  if (val) {
    treeRef.value?.setCheckedKeys(Exam.deptList.map((item: any) => item.id))
  } else {
    treeRef.value?.setCheckedKeys([])
  }
  handleCheck()
}

const page = ref({
  currentPage: 1,
  pageSize: 10,
  total: 0,
})

const deptIdList = ref<string[]>([])

const handleCheck = async () => {
  const keys = treeRef.value?.getCheckedKeys() || []
  deptIdList.value = keys as string[]
  await fetchData()
}

const pageChange = (val: number) => {
  page.value.currentPage = val
  fetchData()
}

const pageSizeChange = (val: number) => {
  page.value.pageSize = val
  fetchData()
}

const tableData = ref<any[]>([])

const fetchData = async () => {
  if (deptIdList.value.length === 0) {
    tableData.value = []
    return
  }
  const { status, info } = await taskAnalysisReportByDeptApi({
    examTaskId: examTaskId.value,
    deptIdList: deptIdList.value,
  })
  if (status) {
    tableData.value = info as any[]
    page.value.total = (info as any[]).length
  }
}

const handleTestUserList = (row: any, queryType: QueryTypeEnum) => {
  row.queryType = queryType
  row.examTaskId = examTaskId.value
  emit('handleTestUserList', row)
}

onMounted(() => {
  eventbus.$on(
    'viewDeptStatistics',
    (e: { title: string; examTaskId: string }) => {
      visible.value = true
      title.value = e.title
      examTaskId.value = e.examTaskId
    }
  )
})

onBeforeUnmount(() => {
  eventbus.$off('viewDeptStatistics')
})
</script>

<style scoped lang="scss">
:deep(.custom-dialog) {
  .vxe-table--scroll-y-top-corner {
    display: none !important;
  }
  .right-footer {
    button {
      margin-right: 0 !important;
    }
  }
  .right-container {
    padding: 31px 64px;
    width: 100%;
    overflow: hidden;
    border-radius: 0 !important;
    background-color: var(--fill-dark) !important;

    .vxe-table--body-inner-wrapper {
      background-color: transparent !important;
    }
    .vxe-header--row {
      background-color: transparent !important;
    }

    .vxe-cell {
      .el-tag--success {
        color: var(--success-color) !important;
        border: 1px solid var(--tag-border-success) !important;
      }
    }
  }
  .left-container {
    display: none;
  }
}

:deep(.classify-dialog) {
  &.custom-dialog-full-screen {
    .el-dialog {
      border-radius: 0 !important;
    }
  }
}

:deep(.vxe-table--scroll-x-handle) {
  &::-webkit-scrollbar {
    width: 10px !important;
    height: 10px !important;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--form-border) !important;
    border-radius: 10px;
  }
}

:deep(.btns) {
  button {
    margin-left: 0;
  }
}
:deep(.vxe-table--layout-wrapper) {
  background-color: transparent !important;
}
:deep(.vxe-table--render-wrapper) {
  .vxe-table--header-wrapper {
    background-color: transparent !important;
  }
  .vxe-header--column {
    background-color: transparent !important;
  }
  .vxe-table--header-inner-wrapper {
    background-color: transparent !important;
  }
  .vxe-table--body-inner-wrapper {
    background-color: transparent !important;
  }
  .vxe-table--scroll-y-virtual {
    display: none;
  }
}
</style>
