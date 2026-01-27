<template>
  <div ref="questionBankContainer">
    <div class="flex items-center justify-between">
      <div class="flex w-full items-center gap-[10px]">
        <div>
          <Input
            v-model="name"
            placeholder="输入考核名称"
            size="small"
            :prefix-icon="Search"
          />
        </div>

        <div>
          <RadioGroup class="radio-group" v-model="whetherCommentSelf">
            <Radio label="" :value="1" border size="small">自评</Radio>
            <Radio label="" :value="2" border size="small">评他</Radio>
            <Radio label="" :value="3" border size="small">复核</Radio>
            <Radio label="" :value="4" border size="small">待确认</Radio>
          </RadioGroup>
        </div>

        <div class="flex flex-1 items-center justify-end">
          <Button
            size="small"
            @click="showBatchReviewDialog"
            v-if="whetherCommentSelf == 3"
          >
            批量复核
          </Button>

          <Button size="small" @click="getList">
            <svg-icon
              icon-class="refresh"
              size="12"
              color="var(--icon-primary)"
            />
          </Button>
        </div>
      </div>
    </div>

    <div class="mt-[12px]">
      <vxe-table
        ref="tableRef"
        class="question-bank-container-table"
        :data="list"
        :height="height - 40"
        :scroll-y="{ enabled: true, gt: 10 }"
        align="center"
        :row-config="{ isHover: true, height: 40 }"
        show-overflow
        :loading="loading"
        border="none"
      >
        <vxe-column type="checkbox" width="80" v-if="whetherCommentSelf == 3" />
        <vxe-column type="seq" width="80" title="序号" />
        <vxe-column field="planName" title="考核名称" min-width="300" />
        <vxe-column field="examUserId" title="考核人" width="250">
          <template #default="{ row }">
            <Tag
              :type="getTagUserList([row.examUserId])[0]?.type"
              size="small"
              effect="plain"
            >
              {{ getTagUserList([row.examUserId])[0]?.name }}
            </Tag>
          </template>
        </vxe-column>
        <vxe-column field="kpiProcessNodeType" title="考核节点" width="120">
          <template #default="{ row }">
            <Tag type="primary" size="small" effect="plain">
              {{ getKpiProcessNodeType(row) }}
            </Tag>
          </template>
        </vxe-column>

        <vxe-column field="period" title="考核期" width="140" />
        <vxe-column field="score" title="得分" width="100">
          <template #default="{ row }">
            <Tag
              type="primary"
              size="small"
              effect="plain"
              v-if="row.userKpiScore || row.score"
            >
              {{ row.userKpiScore || row.score }}
            </Tag>
            <span v-else>-</span>
          </template>
        </vxe-column>

        <vxe-column field="score" title="评级" width="100">
          <template #default="{ row }">
            <Tag
              :type="getTagType(row.userKpiLevel)"
              size="small"
              effect="plain"
              v-if="row.userKpiLevel"
            >
              {{ row.userKpiLevel }}
            </Tag>
            <span v-else>-</span>
          </template>
        </vxe-column>
        <vxe-column field="deptList" title="评估时间" width="300">
          <template #default="{ row }">
            <div class="flex items-center justify-center gap-[10px]">
              <div class="leading-[12px]">{{ row.commentStartDate }}</div>
              <div class="leading-[12px]">-</div>
              <div class="leading-[12px]">{{ row.commentEndDate }}</div>
            </div>
          </template>
        </vxe-column>

        <vxe-column field="deptList" title="评估状态" width="100">
          <template #default="{ row }">
            <div class="flex items-center justify-center gap-[10px]">
              <Tag
                :type="row.status ? 'primary' : 'warning'"
                size="small"
                effect="plain"
                v-if="row.status != 5"
              >
                {{ getKpiType(row.status) }}
              </Tag>
              <Tag type="success" size="small" effect="plain" v-else>
                已归档
              </Tag>
            </div>
          </template>
        </vxe-column>

        <vxe-column title="操作" width="200" fixed="right">
          <template #default="{ row }">
            <div class="btns">
              <Button
                type="success"
                size="small"
                text
                class="!p-[5px]"
                v-if="
                  row.status == KpiStatus['已评估'] ||
                  row.status == KpiStatus['归档'] ||
                  row.status == KpiStatus['待复核'] ||
                  row.status == KpiStatus['待被评人确认'] ||
                  row.status == KpiStatus['被评人有异议']
                "
                @click="handleEdit(row)"
              >
                <span>
                  {{
                    row.parentIsComment && whetherCommentSelf == 1
                      ? '查看上级评价'
                      : '查看'
                  }}
                </span>
              </Button>
              <Button
                type="primary"
                size="small"
                text
                class="!p-[5px]"
                v-else-if="
                  row.status != KpiStatus['待复核'] &&
                  row.status != KpiStatus['待被评人确认'] &&
                  row.status != KpiStatus['被评人有异议'] &&
                  row.hasDetail
                "
                @click="handleEdit(row, 'edit')"
              >
                <span>编辑</span>
              </Button>
              <div v-else>
                <span>-</span>
              </div>
            </div>
          </template>
        </vxe-column>
      </vxe-table>
    </div>

    <Dialog
      v-model:visible="batchReviewDialogVisible"
      append-to-body
      title="批量复核"
      width="40%"
    >
      <SubmitReviewForm
        ref="submitReviewFormRef"
        :dataIdList="reviewIdList"
        :scoreStandard="scoreStandard"
      />

      <template #footer>
        <div>
          <Button size="small" @click="batchReviewDialogVisible = false">
            取消
          </Button>
          <Button type="primary" size="small" @click="handleBatchReviewConfirm">
            确定
          </Button>
        </div>
      </template>
    </Dialog>

    <ExamineAssessDialog
      v-model:visible="addIndicatorDialogVisible"
      :whetherCommentSelf="whetherCommentSelf"
      @refresh="getList"
    />
  </div>
</template>

<script setup lang="ts">
import { CloseBold, Plus, Search, Setting } from '@element-plus/icons-vue'
import { View } from '@element-plus/icons-vue'
import { getScoreStandardApi } from '@oa/api/kpiInd'
import {
  archiveKpiExaminePlanApi,
  changeStatusApi,
  deleteKpiIndApi,
  getListPageReviewApi,
  getListPageUserConfirmApi,
  getStatusApi,
  kpiUserDetailApi,
  kpiUserListPageApi,
} from '@oa/api/kpiInd'
import { useKpiIndStore } from '@oa/store/modules/kpiInd'
import eventbus from '@oa/utils/eventbus'
import { useElementSize } from '@vueuse/core'
import PinyinMatch from 'pinyin-match'
import type { VxeTableInstance } from 'vxe-table'

import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import {
  Button,
  Cascader,
  Checkbox,
  ConfirmDialog,
  Dialog,
  Input,
  Radio,
  RadioGroup,
  SelectOption,
  Switch,
  Tag,
} from '@monorepo/ui'

import { KpiStatus } from '../config'
import { getTagUserList } from '../hooks'
import ExamineAssessDialog from './ExamineAssessDialog.vue'
import SubmitReviewForm from './SubmitReviewForm.vue'

const KpiInd = useKpiIndStore()

const name = ref('')
const select = ref('')
// 评估自己 | 评估他人
const whetherCommentSelf = ref(1)

const questionBankContainer = ref<HTMLDivElement>()

const { height } = useElementSize(questionBankContainer)

const list = computed(() => {
  return tableData.value.filter((item: any) => {
    if (!name.value) {
      return item
    }
    if (PinyinMatch.match(item.planName, name.value)) {
      return item
    }
  })
})

// 题库分类设置
const classifyDialogVisible = ref(false)

const kpiProcessNodeTypeEnum = [
  {
    label: '自评',
    value: 0,
  },
  {
    label: '上级评价(行政)',
    value: 1,
  },
  {
    label: '上级评价(业务)',
    value: 2,
  },
  {
    label: '指定负责人',
    value: 3,
  },
]

const getKpiType = (status: number) => {
  const kpiEnum = {
    0: '待评估',
    1: '草稿',
    2: '已评估',
    3: '撤回',
    5: '已归档',
    6: '待复核',
    7: '待被评人确认',
    8: '被评人有异议',
  }
  return kpiEnum[status as keyof typeof kpiEnum] || '-'
}

const getKpiProcessNodeType = (row: any) => {
  return (
    kpiProcessNodeTypeEnum.find((item) => item.value == row.kpiProcessNodeType)
      ?.label || '-'
  )
}

// 新增指标
const addIndicatorDialogVisible = ref(false)

const loading = ref(false)

const tableData = ref<any[]>([])

const getList = async () => {
  loading.value = true

  // 复审列表
  if (whetherCommentSelf.value == 3) {
    const res = await getListPageReviewApi()
    if (res.status) {
      tableData.value = res.info.records
    }

    loading.value = false
    return
  }

  // 复审列表
  if (whetherCommentSelf.value == 4) {
    const res = await getListPageUserConfirmApi()
    if (res.status) {
      tableData.value = res.info.records
    }

    loading.value = false
    return
  }

  const res = await kpiUserListPageApi({
    whetherCommentSelf: whetherCommentSelf.value == 1,
    whetherCommentOthers: whetherCommentSelf.value == 2,
  })

  if (res.status) {
    tableData.value = res.info.records
  }
  loading.value = false
}

let timer: any
watch(
  () => whetherCommentSelf.value,
  () => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      getList()
    }, 200)
  },
  { deep: true }
)

const questionList = ref<any[]>([])
const handlePreview = async (row: any) => {
  questionBank.value = row
}

const getTagType = (level: string) => {
  if (level == 'A') {
    return 'success'
  }
  if (level == 'B') {
    return 'primary'
  }
  if (level == 'C') {
    return 'info'
  }
  return 'danger'
}

const handleEdit = async (row: any, type?: 'edit' | 'view') => {
  let isParentComment: boolean =
    row.parentIsComment && whetherCommentSelf.value == 1 && type != 'edit'

  const res = await kpiUserDetailApi({
    id: isParentComment ? row.parentIsCommentUserKpiDetailId : row.id,
    queryType: isParentComment ? '2' : '1',
  })
  if (res.status) {
    eventbus.$emit('editIndicator', {
      ...res.info,
      id: row.id,
      isParentComment,
      parentIsCommentUserKpiDetailId: row.parentIsCommentUserKpiDetailId,
    })
  }
}

const handleArchive = (row: any) => {
  deleteData.value = row
  confirmDialogVisible.value = true
}

const archive = async () => {
  deleteLoading.value = true
  const res = await archiveKpiExaminePlanApi(deleteData.value.id)
  if (res.status) {
    confirmDialogVisible.value = false
    ElMessage.success('归档成功')
    getList()
  }
  deleteLoading.value = false
}

const getStatus = async () => {
  const res = await getStatusApi(KpiInd.taskId)
  if (res.status) {
    if (res.info == 7) {
      whetherCommentSelf.value = 4
    }
    handleEdit({ id: KpiInd.taskId })
    KpiInd.setTaskId('')
    setTimeout(() => {
      getList()
    }, 2000)
  }
}

const scoreStandard = ref<any[]>([])
const getScoreStandard = async () => {
  if (KpiInd.scoreStandard.length) {
    return
  }
  const res = await getScoreStandardApi()
  if (res.status) {
    // @ts-ignore
    scoreStandard.value = res.info
    KpiInd.setScoreStandard(res.info)
  }
}

const batchReviewDialogVisible = ref(false)
const tableRef = ref<VxeTableInstance<any>>()
const showBatchReviewDialog = () => {
  const $table = tableRef.value
  if ($table) {
    reviewIdList.value = []
    const selectRecords = $table.getCheckboxRecords()
    reviewIdList.value = selectRecords.map((item: any) => item.id)
    if (reviewIdList.value.length) {
      batchReviewDialogVisible.value = true
      return
    }

    ElMessage.warning('请选择复核数据')
  }
}

const reviewIdList = ref<string[]>([])
const submitReviewFormRef = ref<InstanceType<typeof SubmitReviewForm>>()
const handleBatchReviewConfirm = () => {
  submitReviewFormRef.value?.handleSubmit(() => {
    batchReviewDialogVisible.value = false
  })
}

onMounted(() => {
  if (KpiInd.taskId) {
    if (Number(KpiInd.taskId) == -1) {
      KpiInd.setTaskId('')
      whetherCommentSelf.value = 3
      return
    }

    getStatus()
  } else {
    getList()
  }

  getScoreStandard()
})

const questionBank = ref()

const confirmDialogVisible = ref(false)
const deleteData = ref()
const handleDelete = (row: any) => {
  deleteData.value = row
  confirmDialogVisible.value = true
}

const deleteLoading = ref(false)
const QuestionBankDelete = async () => {
  deleteLoading.value = true
  const res = await deleteKpiIndApi(deleteData.value.id)
  if (res.status) {
    deleteLoading.value = false
    confirmDialogVisible.value = false
    ElMessage.success('删除成功')
    getList()
  }
}

const handleSwitchStatus = async (row: any) => {
  const res = await changeStatusApi({
    id: row.id,
    status: row.status,
  })
  if (res.status) {
    ElMessage.success(row.status ? '启用成功' : '禁用成功')
    getList()
  }
}

watch([() => select.value, () => name.value], () => {
  getList()
})
</script>

<style scoped lang="scss">
.radio-group {
  :deep(.el-radio) {
    margin-right: 10px;
  }
}

.question-bank-container-table {
  background-color: var(--fill-dark);
  :deep(.vxe-cell) {
    //  height: auto !important;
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

// 表格滚动条样式
:deep(.vxe-table--body-wrapper) {
  &::-webkit-scrollbar {
    width: 8px !important;
    height: 8px !important;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--text-placeholder) !important;
    border-radius: 4px;
  }

  &::-webkit-scrollbar-track {
    background: var(--fill-light) !important;
  }
}

/* vxe-table 恢复 */
:deep(.vxe-table) {
  .vxe-table--scroll-y-handle {
    scrollbar-width: thin !important;
  }
  .vxe-table--scroll-x-handle {
    scrollbar-width: thin !important;
  }
}

:deep(.btns) {
  button {
    margin-left: 5px;
  }
}
</style>
