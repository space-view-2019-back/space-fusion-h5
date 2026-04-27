<template>
  <div ref="questionBankContainer">
    <!-- 移动端布局 -->
    <div v-if="isMobile" class="mb-[12px]">
      <div class="flex flex-col gap-[10px]">
        <div class="flex items-center gap-[8px]">
          <Button
            size="small"
            @click="addOrUpdateQuestionBankDialogVisible = true"
            v-auth="['新增或编辑培训', route]"
            class="flex-shrink-0"
          >
            <el-icon class="rotate-[48deg]"><CloseBold /></el-icon>
            <span class="ml-[4px]">新增</span>
          </Button>
          <div class="min-w-0 flex-1">
            <Input
              v-model="search"
              placeholder="培训名称"
              size="small"
              :prefix-icon="Search"
              clearable
            />
          </div>
        </div>
        <div class="flex items-center gap-[8px]">
          <div class="min-w-0 flex-1">
            <Cascader
              v-model="select"
              size="small"
              clearable
              placeholder="分类选择"
              :options="trainingClassifyList"
              :show-all-levels="false"
              :props="{
                value: 'id',
                label: 'name',
                children: 'children',
              }"
            />
          </div>
          <Button
            v-auth="['培训分类设置', route]"
            size="small"
            @click="classifyDialogVisible = true"
            class="flex-shrink-0"
          >
            <el-icon><Setting /></el-icon>
            <span class="ml-[4px]">分类设置</span>
          </Button>
        </div>
      </div>
    </div>

    <!-- PC端布局 -->
    <div v-else class="flex items-center justify-between">
      <div class="flex items-center gap-[10px]">
        <Button
          size="small"
          @click="addOrUpdateQuestionBankDialogVisible = true"
          v-auth="['新增或编辑培训', route]"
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
            clearable
          />
        </div>
        <div class="w-[100px]">
          <Cascader
            v-model="select"
            size="small"
            clearable
            placeholder="分类选择"
            :options="trainingClassifyList"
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
          v-auth="['培训分类设置', route]"
          size="small"
          @click="classifyDialogVisible = true"
        >
          <el-icon><Setting /></el-icon>
          <span class="ml-[4px]">培训分类设置</span>
        </Button>
      </div>
    </div>

    <div class="mt-[12px]">
      <vxe-table
        class="question-bank-container-table"
        :data="list"
        :height="isMobile ? height - 110 : height - 40"
        :scroll-y="{ enabled: true, gt: 100 }"
        align="center"
        :row-config="{ isHover: true, height: 40 }"
        show-overflow
        :loading="loading"
        border="none"
      >
        <vxe-column type="seq" width="80" title="序号" />
        <vxe-column field="title" title="名称" min-width="180" />
        <vxe-column field="categoryId" title="分类" min-width="120">
          <template #default="{ row }">
            {{ trainingClassifyMap[row.categoryId] || '-' }}
          </template>
        </vxe-column>
        <vxe-column field="createUserId" title="创建用户" min-width="120">
          <template #default="{ row }">
            <Tag type="primary" size="small" effect="plain">
              {{ userSelectMap[row.createdBy] || '-' }}
            </Tag>
          </template>
        </vxe-column>
        <vxe-column field="createdAt" title="创建时间" min-width="160" />
        <vxe-column
          field="trainStartTime"
          title="培训开始时间"
          min-width="160"
        />
        <vxe-column field="trainEndTime" title="培训结束时间" min-width="160" />
        <vxe-column title="状态" width="160">
          <template #default="{ row }">
            <el-dropdown placement="bottom" size="small">
              <Button
                :type="
                  row.status === PublicStatusEnum.PUBLISHED ? 'primary' : 'info'
                "
                v-auth="['培训发布', route]"
                size="small"
              >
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
                    发布培训
                  </el-dropdown-item>
                  <el-dropdown-item
                    @click="handleStatus(row, PublicStatusEnum.CANCEL)"
                    v-if="row.status === PublicStatusEnum.PUBLISHED"
                  >
                    撤销培训
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
        </vxe-column>
        <vxe-column title="操作" width="200" fixed="right">
          <template #default="{ row }">
            <Button
              type="primary"
              size="small"
              link
              @click="getUserProgress(row)"
            >
              培训统计
            </Button>
            <!-- <Button
              type="primary"
              size="small"
              link
              @click="handlePreview(row)"
            >
              查看人员
            </Button> -->
            <Button type="success" size="small" link @click="handleEdit(row)">
              编辑
            </Button>
            <Button
              type="danger"
              size="small"
              link
              @click="deleteTraining(row)"
              v-auth="['删除培训', route]"
            >
              删除
            </Button>
          </template>
          <!-- <template #default="{ row }">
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
                  <el-dropdown-item
                    @click="deleteTraining(row)"
                    v-auth="['删除培训', route]"
                  >
                    删除
                  </el-dropdown-item>
                  <el-dropdown-item @click="handleStatistics(row)">
                    统计总结
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template> -->
        </vxe-column>
      </vxe-table>
    </div>

    <ClassifyDialog
      v-model:visible="classifyDialogVisible"
      :dict-type="DictTypeEnum.TRAINING_TYPE"
    />
    <AddOrUpdateTrainingDialog
      v-model:visible="addOrUpdateQuestionBankDialogVisible"
      :user-select="userSelect"
      :user-select-map="userSelectMap"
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
      :options="userSelect"
      disabled
    />

    <Dialog
      v-model:visible="userProgressDialogVisible"
      title="培训统计详情"
      width="1100px"
      destroy-on-close
    >
      <div class="flex h-[60vh] flex-col">
        <div class="mb-[10px] flex items-center justify-between">
          <div class="text-[13px] text-(--text-regular)">
            培训名称：{{ currentTrainingTitle || '-' }}
          </div>
          <Button
            size="small"
            type="primary"
            plain
            @click="handleExportProgressTable"
          >
            导出表格
          </Button>
        </div>
        <div ref="progressTableContainer" class="min-h-0 flex-1">
          <vxe-table
            ref="progressTableRef"
            :data="userProgressList"
            :height="progressTableHeight"
            :loading="progressLoading"
            :export-config="{}"
            :scroll-y="{ enabled: true, gt: 20 }"
            :row-config="{ useKey: true, keyField: 'id' }"
            align="center"
            border="full"
          >
            <vxe-column type="seq" title="序号" width="70" />
            <vxe-column
              field="userInfo.nickname"
              title="姓名"
              min-width="120"
            />
            <vxe-column
              field="userInfo.department"
              title="部门"
              min-width="120"
            />
            <vxe-column field="status" title="状态" min-width="100">
              <template #default="{ row }">
                <Tag
                  :type="row.status === 1 ? 'success' : 'warning'"
                  size="small"
                >
                  {{ row.status === 1 ? '已完成' : '进行中' }}
                </Tag>
              </template>
            </vxe-column>
            <vxe-column
              field="createdAt"
              title="培训下发时间"
              min-width="160"
            />
            <vxe-column
              field="updatedAt"
              title="完成培训时间"
              min-width="160"
            />
          </vxe-table>
        </div>
      </div>
      <template #footer>
        <Button @click="userProgressDialogVisible = false">关 闭</Button>
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ArrowDown, CloseBold, Search, Setting } from '@element-plus/icons-vue'
import { BCourse, getCourseListApi } from '@oa/api/course'
import { DictTypeEnum } from '@oa/api/exam/types'
import {
  BTraining,
  deleteTrainingApi,
  getTrainingListApi,
  KpiExamPlanRangeInfoDTO,
  PublicStatusEnum,
  pushTrainingApi,
  TrainingUserProgress,
  userProgressApi,
} from '@oa/api/training'
import { useAppStore } from '@oa/store'
import eventbus from '@oa/utils/eventbus'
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

import { Button, Cascader, Dialog, Input, Tag, UserSelect } from '@monorepo/ui'

import { useHooks } from '../hooks'
import AddOrUpdateTrainingDialog from './components/AddOrUpdateTrainingDialog.vue'
import ClassifyDialog from './components/ClassifyDialog.vue'
import StatisticsSummary from './components/StatisticsSummary.vue'

const appStore = useAppStore()
const isMobile = computed(() => appStore.isMobile)
const route = useRoute()

const search = ref('')
const select = ref('')

const questionBankContainer = ref<HTMLDivElement>()

const { height } = useElementSize(questionBankContainer)
const progressTableContainer = ref<HTMLDivElement>()
const { height: progressTableHeight } = useElementSize(progressTableContainer)
const progressTableRef = ref<any>()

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

const getUserProgress = async (row: BTraining) => {
  if (!row.id) return
  progressLoading.value = true
  currentTrainingTitle.value = row.title || ''
  try {
    const res = await userProgressApi(row.id)
    if (res.status) {
      userProgressList.value = Array.isArray(res.info) ? res.info : []
      userProgressDialogVisible.value = true
    }
  } finally {
    progressLoading.value = false
  }
}

const handleExportProgressTable = () => {
  progressTableRef.value?.exportData({
    type: 'csv',
  })
}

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
    const { status } = await deleteTrainingApi(row.id!)
    if (status) {
      ElMessage.success('删除成功')
      getList()
    }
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

const {
  userSelect,
  userSelectMap,
  trainingClassifyList,
  trainingClassifyMap,
  userSelectList,
  getTrainingClassifyList,
} = useHooks()

onBeforeMount(() => {
  getTrainingClassifyList()
  userSelectList()

  eventbus.$on('refreshClassifyList', () => {
    getTrainingClassifyList()
  })
})
onBeforeUnmount(() => {
  eventbus.$off('refreshClassifyList')
})

// 统计总结相关
const statisticsSummaryVisible = ref(false)
const currentTrainingData = ref<any>(null)

const userProgressDialogVisible = ref(false)
const progressLoading = ref(false)
const currentTrainingTitle = ref('')
const userProgressList = ref<TrainingUserProgress[]>([])
</script>

<style scoped lang="scss">
.question-bank-container-table {
  background-color: var(--fill-dark);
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
