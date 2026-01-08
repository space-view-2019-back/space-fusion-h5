<template>
  <div ref="questionBankContainer">
    <div class="flex items-center justify-between">
      <div class="flex w-full items-center gap-[10px]">
        <Button
          size="small"
          @click="addIndicatorDialogVisible = true"
          v-auth="['新增指标模板', route, 'performance']"
        >
          <el-icon class="rotate-[48deg]"><CloseBold /></el-icon>
          <span class="ml-[4px]">新增指标模版</span>
        </Button>
        <div>
          <Input
            v-model="search"
            placeholder="输入指标模版名称"
            size="small"
            :prefix-icon="Search"
          />
        </div>

        <div class="flex flex-1 items-center justify-end">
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
        class="question-bank-container-table"
        :data="list"
        :height="height - 40"
        :scroll-y="{ enabled: true, gt: 100 }"
        align="center"
        :row-config="{ isHover: true, height: 40 }"
        show-overflow
        :loading="loading"
        border="none"
      >
        <vxe-column type="seq" width="80" title="序号" />
        <vxe-column field="name" title="模板名称" min-width="180" resizable />
        <vxe-column field="createUserId" title="指标计分方式" width="300">
          <template #default="{ row }">
            <div>
              <Tag type="primary" size="small">
                {{ getScoringMethod(row) }}
              </Tag>
            </div>
          </template>
        </vxe-column>
        <vxe-column field="categoryWeight" title="指标分类权重" width="150">
          <template #default="{ row }">
            <div>
              <Tag
                :type="row.categoryWeight ? 'success' : 'danger'"
                size="small"
              >
                {{ row.categoryWeight ? '是' : '否' }}
              </Tag>
            </div>
          </template>
        </vxe-column>
        <vxe-column field="conversionFactor" title="换算系数" width="150">
          <template #default="{ row }">
            <div>
              {{ row.conversionFactor || '-' }}
            </div>
          </template>
        </vxe-column>
        <vxe-column
          field="totalIndicatorWeight"
          title="总计指标权重"
          width="150"
        >
          <template #default="{ row }">
            <div>
              {{ row.totalIndicatorWeight || '-' }}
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
                @click="handleEdit(row)"
                v-auth="['新增指标模板', route, 'performance']"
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
                text
                class="!p-[5px]"
                @click="handleDelete(row)"
                v-auth="['删除', route, 'performance']"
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

    <PerformanceMouldDialog
      v-model:visible="addIndicatorDialogVisible"
      @refresh="getList"
    />

    <ConfirmDialog
      v-model:visible="confirmDialogVisible"
      :confirm-text="`确定`"
      :title="`确定删除【${deleteData?.name}】吗？`"
      :confirm-type="`danger`"
      @confirm="QuestionBankDelete"
      :loading="deleteLoading"
      append-to-body
    />
  </div>
</template>

<script setup lang="ts">
import { CloseBold, Plus, Search, Setting } from '@element-plus/icons-vue'
import { View } from '@element-plus/icons-vue'
import { updateExamQuestionBankStatusApi } from '@oa/api/exam'
import { deleteTemplateApi, listIndicatorTemplatePageApi } from '@oa/api/kpiInd'
import { useExamStore, useUserStore } from '@oa/store'
import eventbus from '@oa/utils/eventbus'
import { useElementSize } from '@vueuse/core'
import PinyinMatch from 'pinyin-match'

import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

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

import { scoringMethodEnum } from '../hooks/enum'
import PerformanceMouldDialog from './PerformanceMouldDialog.vue'

const route = useRoute()

const Exam = useExamStore()
const User = useUserStore()

const search = ref('')
const select = ref('')

const questionBankContainer = ref<HTMLDivElement>()

const { height } = useElementSize(questionBankContainer)

const list = computed(() => {
  return tableData.value.filter((item: any) => {
    if (!search.value) {
      return item
    }
    if (PinyinMatch.match(item.name, search.value)) {
      return item
    }
  })
})

const getScoringMethod = (row: any) => {
  return (
    scoringMethodEnum.find((item) => item.value == row.scoringMethod)?.label ||
    '-'
  )
}

// 新增指标
const addIndicatorDialogVisible = ref(false)

// 新增题目
const addOrUpdateQuestionDialogVisible = ref(false)

const loading = ref(false)

const tableData = ref<any[]>([])

const getList = async () => {
  loading.value = true
  const res = await listIndicatorTemplatePageApi({
    name: search.value,
  })
  if (res.status) {
    tableData.value = res.info.records
  }
  loading.value = false
}

const questionList = ref<any[]>([])
const handlePreview = async (row: any) => {
  questionBank.value = row
}

const handleEdit = (row: any) => {
  // addIndicatorDialogVisible.value = true
  eventbus.$emit('editPerformance', row)
}

const questionBank = ref()
const handleAddQuestion = (row: any) => {
  questionBank.value = row
  addOrUpdateQuestionDialogVisible.value = true
}

const confirmDialogVisible = ref(false)
const deleteData = ref()
const handleDelete = (row: any) => {
  deleteData.value = row
  confirmDialogVisible.value = true
}

const deleteLoading = ref(false)
const QuestionBankDelete = async () => {
  deleteLoading.value = true
  await deleteTemplateApi(deleteData.value.id)
  deleteLoading.value = false
  confirmDialogVisible.value = false
  ElMessage.success('删除成功')
  getList()
}

watch(
  [() => select.value, () => search.value],
  () => {
    getList()
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  eventbus.$off('editQuestionBank')
  eventbus.$off('previewQuestionBank')
})
</script>

<style scoped lang="scss">
.question-bank-container-table {
  background-color: var(--fill-dark);
  :deep(.vxe-cell) {
    // height: auto !important;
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

:deep(.btns) {
  button {
    margin-left: 5px;
  }
}
</style>
