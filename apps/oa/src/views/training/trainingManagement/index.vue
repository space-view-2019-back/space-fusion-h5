<template>
  <div ref="questionBankContainer">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-[10px]">
        <Button
          size="small"
          @click="addOrUpdateQuestionBankDialogVisible = true"
        >
          <el-icon class="rotate-[48deg]"><CloseBold /></el-icon>
          <span class="ml-[4px]">新增培训</span>
        </Button>
        <div>
          <Input
            v-model="search"
            placeholder="输入培训名称"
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
        <Button size="small" @click="classifyDialogVisible = true">
          <el-icon><Setting /></el-icon>
          <span class="ml-[4px]">培训分类设置</span>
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
        :row-config="{ isHover: true }"
        show-overflow
        :loading="loading"
        border="none"
      >
        <vxe-column type="seq" width="80" title="序号" />
        <vxe-column field="name" title="名称" />
        <vxe-column field="categoryId" title="分类">
          <template #default="{ row }">
            {{ Exam.classifyMap[row.categoryId]?.name || '-' }}
          </template>
        </vxe-column>
        <vxe-column field="createUserId" title="创建用户">
          <template #default="{ row }">
            <Tag type="primary" size="small" effect="plain">
              {{ Exam.userNicknameMap[row.createUserId] || '-' }}
            </Tag>
          </template>
        </vxe-column>
        <vxe-column field="createTime" title="创建时间" />
        <vxe-column field="updateTime" title="更新时间" />
        <vxe-column title="操作" width="200" fixed="right">
          <template #default="{ row }">
            <!-- <div class="btns">
              <Button
                type="info"
                size="small"
                text
                class="!p-[5px]"
                @click="handlePreview(row)"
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
                @click="handleEdit(row)"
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
              />

              <Button
                type="info"
                size="small"
                text
                class="!p-[5px]"
                @click="handleDelete(row)"
              >
                <svg-icon
                  icon-class="remove"
                  size="22"
                  color="var(--error-color)"
                />
              </Button>
            </div> -->
            <el-dropdown placement="left">
              <Button link>
                <svg-icon icon-class="more" size="22" />
              </Button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="handlePreview(row)">
                    查看人员
                  </el-dropdown-item>
                  <el-dropdown-item @click="handleEdit(row)">
                    编辑
                  </el-dropdown-item>
                  <el-dropdown-item @click="handleDelete(row)">
                    删除
                  </el-dropdown-item>
                  <el-dropdown-item @click="handleStatistics(row)">
                    统计总结
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
        </vxe-column>
      </vxe-table>
    </div>

    <ClassifyDialog
      v-model:visible="classifyDialogVisible"
      :dict-type="DictTypeEnum.TRAINING_TYPE"
    />
    <AddOrUpdateTrainBankDialog
      v-model:visible="addOrUpdateQuestionBankDialogVisible"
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

    <StatisticsSummary
      v-model:modelValue="statisticsSummaryVisible"
      :data="currentTrainingData"
    />
  </div>
</template>

<script setup lang="ts">
import { CloseBold, Plus, Search, Setting } from '@element-plus/icons-vue'
import { View } from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'
import PinyinMatch from 'pinyin-match'

import {
  computed,
  onBeforeMount,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'

import { useRoute } from 'vue-router'

import { ElDropdown, ElDropdownItem, ElDropdownMenu } from 'element-plus'
import { ElMessage } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import {
  Button,
  Cascader,
  ConfirmDialog,
  Input,
  Switch,
  Tag,
} from '@monorepo/ui'

import {
  deleteExamQuestionBankApi,
  getExamQuestionBankListApi,
  getExamQuestionListApi,
  getLevelDictListApi,
  updateExamQuestionBankStatusApi,
} from '@/api/exam'
import { DictTypeEnum } from '@/api/exam/types'
import { getUserSelectList } from '@/api/sat-basic/UserModel'
import { useExamStore } from '@/store/modules/exam'
import eventbus from '@/utils/eventbus'
import { QuestionType } from '@/views/HumanResources/exam/enum'

import AddOrUpdateTrainBankDialog from './components/AddOrUpdateTrainBankDialog.vue'
import ClassifyDialog from './components/ClassifyDialog.vue'
import StatisticsSummary from './components/StatisticsSummary.vue'

const Exam = useExamStore()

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

// 题库分类设置
const classifyDialogVisible = ref(false)

// 新增题库
const addOrUpdateQuestionBankDialogVisible = ref(false)

const loading = ref(false)

const tableData = ref<any[]>([])

const getList = async () => {
  loading.value = true
  const res: any = await getExamQuestionBankListApi({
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
    eventbus.$emit('previewQuestionBank', questionList.value)
  }
}

const handleEdit = (row: any) => {
  addOrUpdateQuestionBankDialogVisible.value = true
  eventbus.$emit('editQuestionBank', row)
}

const questionBank = ref()

const confirmDialogVisible = ref(false)
const deleteData = ref()
const handleDelete = (row: any) => {
  deleteData.value = row
  confirmDialogVisible.value = true
}

const handleStatistics = (row: any) => {
  console.log(row)
  // 打开统计总结页面
  currentTrainingData.value = row
  statisticsSummaryVisible.value = true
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
onBeforeUnmount(() => {
  eventbus.$off('editQuestionBank')
  eventbus.$off('previewQuestionBank')
})

// 获取培训分类
const getCategory = async () => {
  const res = await getLevelDictListApi(DictTypeEnum.TRAINING_TYPE)
  if (!res.info) {
    return
  }
  Exam.setClassifyList(res.info)
  const map = convertTreeToMap(res.info)
  Exam.setClassifyMap(map)
}

/**
 * 将树形数据转换为以ID为键的对象映射
 * @param data 树形数据数组
 * @returns 以ID为键的对象映射
 */
function convertTreeToMap(data: any[]): any {
  const map: any = {}

  /**
   * 递归遍历树形结构，将所有节点添加到映射中
   * @param nodes 当前层级的节点数组
   */
  function traverse(nodes: any[]): void {
    for (const node of nodes) {
      // 将当前节点添加到映射中
      map[node.id] = node

      // 如果有子节点，递归处理
      if (node.children && node.children.length > 0) {
        traverse(node.children)
      }
    }
  }

  traverse(data)
  return map
}

/**
 * 获取用户下拉列表
 */
const userSelectList = async () => {
  const res = await getUserSelectList()
  if (res.status) {
    Exam.setUserSelect(res.info)
  }
}

onBeforeMount(() => {
  const route = useRoute()

  getCategory()
  userSelectList()

  eventbus.$on('refreshClassifyList', () => {
    getCategory()
  })
})

// 统计总结相关
const statisticsSummaryVisible = ref(false)
const currentTrainingData = ref<any>(null)
</script>

<style scoped lang="scss">
.question-bank-container-table {
  background-color: var(--fill-dark);
  :deep(.vxe-cell) {
    height: auto !important;
  }
}

:deep(.vxe-table--render-wrapper) {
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
