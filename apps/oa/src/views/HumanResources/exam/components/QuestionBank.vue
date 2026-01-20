<template>
  <div ref="questionBankContainer">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-[10px]">
        <Button
          size="small"
          @click="addOrUpdateQuestionBankDialogVisible = true"
          v-auth="['题库新增', route, 'questionBank']"
        >
          <el-icon class="rotate-[48deg]"><CloseBold /></el-icon>
          <span class="ml-[4px]">新增题库</span>
        </Button>
        <div>
          <Input
            v-model="search"
            placeholder="输入题库名称"
            size="small"
            :prefix-icon="Search"
          />
        </div>
        <div class="w-[100px]">
          <Cascader
            v-model="select"
            size="small"
            clearable
            placeholder="分类选择"
            :options="Exam.classifyList"
            :show-all-levels="false"
            :props="{
              value: 'id',
              label: 'name',
              children: 'children',
            }"
          />
        </div>
      </div>
      <div>
        <Button
          size="small"
          @click="classifyDialogVisible = true"
          v-auth="['分类设置', route, 'questionBank']"
        >
          <el-icon><Setting /></el-icon>
          <span class="ml-[4px]">题库分类设置</span>
        </Button>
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
        <vxe-column field="name" title="名称" min-width="180" resizable />
        <vxe-column field="categoryId" title="分类" width="200">
          <template #default="{ row }">
            {{ Exam.classifyMap[row.categoryId]?.name || '-' }}
          </template>
        </vxe-column>

        <vxe-column field="questionNum" title="题目数量" width="100" />

        <vxe-column field="paperNum" title="试卷数量" width="100" />

        <vxe-column field="createUserId" title="创建用户" width="120">
          <template #default="{ row }">
            <Tag type="primary" size="small" effect="plain">
              {{ Exam.userNicknameMap[row.createUserId] || '-' }}
            </Tag>
          </template>
        </vxe-column>
        <vxe-column field="createTime" title="创建时间" width="240" />
        <vxe-column field="updateTime" title="更新时间" width="240" />
        <vxe-column title="操作" width="200" fixed="right">
          <template #default="{ row }">
            <div class="btns">
              <Button
                type="info"
                size="small"
                text
                class="!p-[5px]"
                @click="handlePreview(row)"
                v-tippy="'题目总览'"
                v-auth="['题目新增', route, 'questionBank']"
              >
                <el-icon size="18" color="var(--icon-primary)">
                  <View />
                </el-icon>
              </Button>

              <Button
                type="info"
                size="small"
                text
                class="!p-[5px]"
                @click="handleAddQuestion(row)"
                v-tippy="'添加题目'"
                v-auth="['题目新增', route, 'questionBank']"
              >
                <el-icon size="18" color="var(--icon-primary)">
                  <Plus />
                </el-icon>
              </Button>

              <Button
                type="info"
                size="small"
                text
                class="!p-[5px]"
                @click="handleEdit(row)"
                v-tippy="'编辑题库'"
                v-auth="['题库新增', route, 'questionBank']"
              >
                <svg-icon
                  icon-class="edit"
                  size="22"
                  color="var(--icon-primary)"
                />
              </Button>

              <Switch
                size="small"
                v-model="row.status"
                class="!ml-[10px]"
                :active-value="1"
                :inactive-value="0"
                @change="handleSwitchStatus(row)"
                v-tippy="'启用/禁用'"
                v-auth="['题目状态切换', route, 'questionBank']"
              />

              <Button
                type="info"
                size="small"
                text
                class="!p-[5px]"
                @click="handleDelete(row)"
                v-tippy="'删除题库'"
                v-auth="['题库删除', route, 'questionBank']"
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

    <ClassifyDialog v-model:visible="classifyDialogVisible" :dict-type="0" />
    <AddOrUpdateQuestionBankDialog
      v-model:visible="addOrUpdateQuestionBankDialogVisible"
      @refresh="getList"
    />
    <AddQuestionDialog
      v-model:visible="addOrUpdateQuestionDialogVisible"
      :question-bank="questionBank"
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

import {
  deleteExamQuestionBankApi,
  getExamQuestionBankListApi,
  getExamQuestionListApi,
  getLevelDictListApi,
  updateExamQuestionBankStatusApi,
} from '@oa/api/exam'
import { useExamStore, useUserStore } from '@oa/store'
import eventbus from '@oa/utils/eventbus'
import { QuestionType } from '@oa/views/HumanResources/exam/enum'

import { useClassify } from '../hooks/classify'
import { useQuestion, useQuestionBank } from '../hooks/question'
import AddOrUpdateQuestionBankDialog from './AddOrUpdateQuestionBankDialog.vue'
import AddQuestionDialog from './AddQuestionDialog.vue'
import ClassifyDialog from './ClassifyDialog.vue'

const Exam = useExamStore()
const User = useUserStore()

const search = ref('')
const select = ref('')
const route = useRoute()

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

// 题库分类设置
const classifyDialogVisible = ref(false)

// 新增题库
const addOrUpdateQuestionBankDialogVisible = ref(false)

// 新增题目
const addOrUpdateQuestionDialogVisible = ref(false)

const loading = ref(false)

const tableData = ref<any[]>([])

const getList = async () => {
  loading.value = true
  const res = await getExamQuestionBankListApi({
    categoryId: Array.isArray(select.value)
      ? select.value[select.value.length - 1]
      : select.value,
    keywords: search.value,
  })

  if (res.status) {
    tableData.value = res.info.records
  }
  loading.value = false
}

const questionList = ref<any[]>([])
const handlePreview = async (row: any) => {
  questionBank.value = row
  const res = await getExamQuestionListApi(row.id)
  if (res.status) {
    questionList.value = []
    res.info.forEach((item) => {
      // 单选
      if (item.type === QuestionType.SINGLE_CHOICE) {
        let options = item.options
        if (item.options.includes('[')) {
          options = JSON.parse(item.options)
        }
        questionList.value.push({
          ...item,
          options: options,
        })
      }
      // 多选
      if (item.type === QuestionType.MULTIPLE_CHOICE) {
        let options = item.options
        let answer = item.answer
        if (item.options.includes('[')) {
          options = JSON.parse(item.options)
        }

        if (item.answer.includes('[')) {
          answer = JSON.parse(item.answer)
        }
        questionList.value.push({
          ...item,
          options: options,
          answer: answer,
        })
      }
      // 判断
      if (item.type === QuestionType.JUDGMENT) {
        let options = item.options
        if (item.options.includes('[')) {
          options = JSON.parse(item.options)
        }
        questionList.value.push({
          ...item,
          options: options,
        })
      }
      // 填空
      if (item.type === QuestionType.FILL_BLANK) {
        let answer = item.answer
        if (item.answer.includes('[')) {
          answer = JSON.parse(item.answer)
        }
        questionList.value.push({
          ...item,
          answer: answer,
        })
      }
    })
    eventbus.$emit('previewQuestionBank', {
      list: questionList.value,
      type: 'preview',
    })
  }
}

const handleEdit = (row: any) => {
  addOrUpdateQuestionBankDialogVisible.value = true
  eventbus.$emit('editQuestionBank', row)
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
  await deleteExamQuestionBankApi(deleteData.value.id)
  deleteLoading.value = false
  confirmDialogVisible.value = false
  ElMessage.success('删除成功')
  getList()
}

const handleSwitchStatus = async (row: any) => {
  const res = await updateExamQuestionBankStatusApi({
    id: row.id,
    status: row.status,
  })
  if (res.status) {
    ElMessage.success(row.status ? '启用成功' : '禁用成功')
    getList()
  } else {
    ElMessage.error('操作失败')
  }
}

watch(
  [() => select.value, () => search.value],
  () => {
    getList()
  },
  { immediate: true }
)
onMounted(() => {
  getList()
})
</script>

<style scoped lang="scss">
.question-bank-container-table {
  background-color: var(--fill-dark);
  :deep(.vxe-cell) {
    // height: auto !important;
  }
}

:deep(.vxe-cell--col-resizable) {
  &::before {
    background-color: var(--fill-dark);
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
