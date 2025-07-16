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
        <vxe-column field="title" title="名称" />
        <vxe-column field="categoryId" title="分类">
          <template #default="{ row }">
            {{ Exam.classifyMap[row.categoryId]?.name || '-' }}
          </template>
        </vxe-column>
        <vxe-column field="createUserId" title="创建用户">
          <template #default="{ row }">
            <Tag type="primary" size="small" effect="plain">
              {{ Exam.userNicknameMap[row.createdBy] || '-' }}
            </Tag>
          </template>
        </vxe-column>
        <vxe-column field="createdAt" title="创建时间" />
        <vxe-column field="trainStartTime" title="培训开始时间" />
        <vxe-column field="trainEndTime" title="培训结束时间" />
        <vxe-column title="状态" width="200" fixed="right">
          <template #default="{ row }">
            <el-dropdown placement="bottom">
              <Button type="primary">
                <span class="mr-2">{{ getStatusName(row.status) }}</span>
                <el-icon><ArrowDown /></el-icon>
              </Button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item
                    @click="handleStatus(row, PublicStatusEnum.PUBLISHED)"
                    v-if="
                      row.status === PublicStatusEnum.UNPUBLISHED ||
                      row.status === PublicStatusEnum.CANCEL
                    "
                  >
                    发布
                  </el-dropdown-item>
                  <el-dropdown-item
                    @click="handleStatus(row, PublicStatusEnum.CANCEL)"
                    v-if="row.status === PublicStatusEnum.PUBLISHED"
                  >
                    撤销
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
        </vxe-column>
        <vxe-column title="操作" width="200" fixed="right">
          <template #default="{ row }">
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
                  <el-dropdown-item @click="deleteTraining(row)">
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
    <AddOrUpdateTrainingDialog
      v-model:visible="addOrUpdateQuestionBankDialogVisible"
      @refresh="getList"
    />

    <StatisticsSummary
      v-model:modelValue="statisticsSummaryVisible"
      :data="currentTrainingData"
    />
    <UserSelect
      ref="userSelectRef"
      v-model:visible="userSelectVisible"
      v-model:model-value="assignInfo"
      :isMobile="isMobile"
      :options="Exam.userSelect"
      disabled
    />
  </div>
</template>

<script setup lang="ts">
import { ArrowDown, CloseBold, Search, Setting } from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'
import { cloneDeep } from 'lodash-es'
import PinyinMatch from 'pinyin-match'

import { computed, onBeforeMount, onBeforeUnmount, ref, watch } from 'vue'

import { useRoute } from 'vue-router'

import {
  ElDropdown,
  ElDropdownItem,
  ElDropdownMenu,
  ElMessage,
  ElMessageBox,
} from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import { Button, Cascader, Input, Tag, UserSelect } from '@monorepo/ui'

import { BCourse, getCourseListApi } from '@/api/course'
import { getLevelDictListApi } from '@/api/exam'
import { DictTypeEnum } from '@/api/exam/types'
import { getUserSelectList } from '@/api/sat-basic/UserModel'
import {
  BTraining,
  getTrainingListApi,
  KpiExamPlanRangeInfoDTO,
  PublicStatusEnum,
  pushTrainingApi,
} from '@/api/training'
import { useAppStore, useExamStore } from '@/store'
import eventbus from '@/utils/eventbus'

import AddOrUpdateTrainingDialog from './components/AddOrUpdateTrainingDialog.vue'
import ClassifyDialog from './components/ClassifyDialog.vue'
import StatisticsSummary from './components/StatisticsSummary.vue'

const Exam = useExamStore()
const appStore = useAppStore()
const isMobile = computed(() => appStore.isMobile)

const search = ref('')
const select = ref('')

const questionBankContainer = ref<HTMLDivElement>()

const { height } = useElementSize(questionBankContainer)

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

const userSelectVisible = ref(false)
const userSelectRef = ref<InstanceType<typeof UserSelect>>()
const assignInfo = ref<string[]>([])

// 题库分类设置
const classifyDialogVisible = ref(false)

const getStatusName = (status: PublicStatusEnum) => {
  if (status === PublicStatusEnum.UNPUBLISHED) {
    return '未发布'
  }
  if (status === PublicStatusEnum.PUBLISHED) {
    return '已发布'
  }
  if (status === PublicStatusEnum.END) {
    return '已结束'
  }
  if (status === PublicStatusEnum.CANCEL) {
    return '已取消'
  }
  return '-'
}

const handleStatus = (row: BTraining, status: PublicStatusEnum) => {
  let message = ''
  if (status === PublicStatusEnum.PUBLISHED) {
    message = `确定将发布【${row.title}】培训？`
  } else if (status === PublicStatusEnum.CANCEL) {
    message = `确定将撤销【${row.title}】培训？`
  }
  ElMessageBox.confirm(message, '提示', {
    confirmButtonText: '确定',
    showCancelButton: true,
    showConfirmButton: true,
  }).then(async () => {
    const { status: resStatus } = await pushTrainingApi(row.id!, status)
    if (resStatus) {
      ElMessage.success('操作成功')
      getList()
    }
  })
}

// 新增题库
const addOrUpdateQuestionBankDialogVisible = ref(false)

const loading = ref(false)

const tableData = ref<BTraining[]>([])

const getList = async () => {
  loading.value = true
  const categoryId: string = Array.isArray(select.value)
    ? select.value[select.value.length - 1]
    : select.value
  const { status, info } = await getTrainingListApi(categoryId, false)

  if (status) {
    tableData.value = info.records || []
  }
  loading.value = false
}

const courseList = ref<BCourse[]>([])
const getCourseList = async () => {
  const { status, info } = await getCourseListApi('', false)
  if (status) {
    courseList.value = info.records || []
  }
}
getCourseList()

const handlePreview = async (row: BTraining) => {
  if (row.assignAll) {
    ElMessageBox.alert('该培训分配给全体员工', '提示', {
      confirmButtonText: '确定',
      showCancelButton: false,
      showConfirmButton: true,
    })
    return
  } else {
    userSelectVisible.value = true
    const _assignInfo = JSON.parse(row.assignInfo || '[]')
    assignInfo.value = _assignInfo.reduce(
      (acc: string[], e: KpiExamPlanRangeInfoDTO) => {
        return [...acc, ...e.dataIds]
      },
      []
    )
  }
}

const handleEdit = async (row: BTraining) => {
  addOrUpdateQuestionBankDialogVisible.value = true
  const _row = cloneDeep(row)
  _row.assignInfo = JSON.parse(_row.assignInfo || '[]')
  _row.dateRange = [_row.trainStartTime, _row.trainEndTime]
  if (_row.courseList?.length && courseList.value.length === 0) {
    await getCourseList()
  }
  _row.courseContentList = courseList.value.filter((item) =>
    _row.courseList?.includes(item.id!)
  )
  eventbus.$emit('editTraining', _row)
}

const deleteTraining = async (row: BTraining) => {
  console.log(row)
  ElMessageBox.confirm(`确定删除培训【${row.title}】吗？`, '提示', {
    confirmButtonText: '确定',
    showCancelButton: true,
    showConfirmButton: true,
  }).then(async () => {
    console.log('确定')
  })
}

const handleStatistics = (row: any) => {
  ElMessage.warning('敬请期待')
  console.log(row)
  // 打开统计总结页面
  // currentTrainingData.value = row
  // statisticsSummaryVisible.value = true
}

watch(
  () => select.value,
  () => {
    getList()
  },
  { immediate: true }
)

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
onBeforeUnmount(() => {
  eventbus.$off('refreshClassifyList')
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
