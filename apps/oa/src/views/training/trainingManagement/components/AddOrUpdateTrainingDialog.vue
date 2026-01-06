<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="!isMobile"
      :isFullScreen="isMobile"
      destroy-on-close
      customClass="classify-dialog"
      @confirm="handleSubmit"
      :submitLoading="saveLoading"
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">
            {{ form.id ? '编辑培训' : '新增培训' }}
          </div>
        </div>
      </template>
      <div class="mt-[12px] h-[calc(100%-20px)]" ref="container">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-[10px]"></div>
        </div>
        <div
          class="mt-[12px] flex h-[calc(100%-40px)] flex-col"
          :class="isMobile ? 'pr-[4px] pl-[4px]' : 'pl-[10px]'"
        >
          <Form
            ref="formRef"
            :model="form"
            :rules="rules"
            :label-width="isMobile ? 'auto' : '200px'"
            :label-position="isMobile ? 'top' : 'left'"
            v-auto-animate
            :autoItemWidth="true"
            require-asterisk-position="left"
          >
            <CustomFormItem
              v-model="form.title"
              showType="dialog"
              form-type="input"
              prop="title"
              label="培训主题"
              placeholder="请输入培训主题"
              required
              :disabled="!hasEditAuth"
            />

            <CustomFormItem
              v-model="form.categoryId"
              prop="categoryId"
              form-type="cascader"
              label="培训分类"
              placeholder="请选择所属分类"
              showType="dialog"
              :disabled="!hasEditAuth"
              required
              :show-all-levels="false"
              :options="classifyList"
              :props="{
                value: 'id',
                label: 'name',
                children: 'children',
              }"
            />
            <CustomFormItem
              form-type=""
              label="培训内容"
              prop="courseList"
              v-model="form.courseList"
              showType="dialog"
              required
              className="!w-full"
            >
              <div
                :class="
                  isMobile
                    ? 'flex w-full flex-col gap-2'
                    : 'ml-auto flex w-1/2 items-center'
                "
              >
                <Button
                  type="primary"
                  link
                  @click="openCourseDialog"
                  v-auth="['新增或编辑培训', route]"
                  :class="isMobile ? 'w-full justify-center' : ''"
                >
                  {{ form.courseList.length ? '重新选择' : '选择课程' }}
                </Button>
                <span
                  :class="isMobile ? 'text-center' : 'ml-auto'"
                  class="text-sm text-(--text-primary)"
                >
                  已选课程{{ form.courseList.length }} 个
                </span>
              </div>
              <vxe-table
                v-show="form.courseList.length > 0"
                ref="tableRef"
                :data="form.courseList"
                :max-height="300"
                :scroll-y="{ enabled: true, gt: 100 }"
                align="center"
                :show-overflow="false"
                border="none"
              >
                <vxe-column
                  type="seq"
                  width="80"
                  title="序号"
                  v-if="!isMobile"
                />
                <vxe-column field="title" title="课程名称">
                  <template #default="{ row }">
                    {{ row.title }}
                  </template>
                </vxe-column>
                <vxe-column field="categoryId" title="分类">
                  <template #default="{ row }">
                    {{ courseClassifyMap[row.categoryId] || '-' }}
                  </template>
                </vxe-column>
                <vxe-column field="createUserId" title="创建用户">
                  <template #default="{ row }">
                    <div class="flex items-center justify-center gap-[6px]">
                      <img
                        v-if="row.creatInfo?.avatar"
                        :src="row.creatInfo?.avatar"
                        class="h-[20px] w-[20px] rounded-full"
                      />
                      <span>{{ row?.creatInfo?.nickname }}</span>
                    </div>
                  </template>
                </vxe-column>
                <vxe-column field="createdAt" title="创建时间" />
              </vxe-table>
            </CustomFormItem>
            <!-- PC端：时间段选择器 -->
            <CustomFormItem
              v-if="!isMobile"
              v-model="form.dateRange"
              prop="dateRange"
              form-type="datePicker"
              type="datetimerange"
              label="培训时间段"
              placeholder="请选择培训时间段"
              showType="dialog"
              format="YYYY-MM-DD HH:mm:ss"
              value-format="YYYY-MM-DD HH:mm:ss"
              required
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              :disabled="!hasEditAuth"
            />

            <!-- 移动端：分开的开始和结束时间 -->
            <template v-else>
              <CustomFormItem
                v-model="startTime"
                prop="dateRange"
                form-type="datePicker"
                type="datetime"
                label="培训开始时间"
                placeholder="请选择开始时间"
                showType="dialog"
                format="YYYY-MM-DD HH:mm:ss"
                value-format="YYYY-MM-DD HH:mm:ss"
                required
                :disabled="!hasEditAuth"
              />
              <CustomFormItem
                v-model="endTime"
                prop="dateRange"
                form-type="datePicker"
                type="datetime"
                label="培训结束时间"
                placeholder="请选择结束时间"
                showType="dialog"
                format="YYYY-MM-DD HH:mm:ss"
                value-format="YYYY-MM-DD HH:mm:ss"
                required
                :disabled="!hasEditAuth"
              />
            </template>
            <CustomFormItem
              v-model="form.assignAll"
              showType="dialog"
              form-type="radio"
              prop="assignAll"
              label="分配给全体员工"
              :options="[
                {
                  label: '是',
                  value: true,
                },
                {
                  label: '否',
                  value: false,
                },
              ]"
              required
              :disabled="!hasEditAuth"
            />
            <CustomFormItem
              v-if="!form.assignAll"
              form-type=""
              label="培训人员"
              prop="_assignInfo"
              showType="dialog"
              v-model="form._assignInfo"
              required
            >
              <div class="flex w-full flex-col items-start">
                <div v-if="Array.isArray(form._assignInfo)">
                  <div
                    v-if="form._assignInfo?.length"
                    @click="handleAssignInfoClick"
                    class="flex cursor-pointer flex-wrap items-center gap-[8px]"
                    :class="{
                      'justify-end': !isMobile,
                      'justify-left': isMobile,
                    }"
                  >
                    <Tag
                      effect="dark"
                      v-for="item in form._assignInfo"
                      :key="item"
                    >
                      {{ userSelectMap[item] }}
                    </Tag>
                  </div>
                  <div v-else>
                    <Tag
                      class="cursor-pointer"
                      @click="handleAssignInfoClick"
                      effect="plain"
                    >
                      请选择
                    </Tag>
                  </div>
                </div>
                <UserSelect
                  ref="userSelectRef"
                  v-model:visible="userSelectVisible"
                  v-model:model-value="form._assignInfo"
                  :isMobile="isMobile"
                  :options="userSelect"
                  :showDepartment="true"
                  @get-selected-items="handleSelectedItems"
                />
              </div>
            </CustomFormItem>
            <CustomFormItem
              v-model="form.beforeNotifyMinute"
              showType="dialog"
              prop="beforeNotifyMinute"
              form-type="inputNumber"
              label="提前通知时间（分钟）"
              required
              :disabled="!hasEditAuth"
            />
          </Form>
        </div>
      </div>
    </BaseDialog>
    <CourseDialog
      v-model:visible="courseDialogVisible"
      :selectedIds="form.courseList.map((item: any) => item.id)"
      :course-classify-map="courseClassifyMap"
      :course-list="courseList"
      @confirm="handleCourseConfirm"
    />
  </div>
</template>

<script setup lang="ts">
import { hasAuth } from '@common/directive/vAuth'
import { BCourse, KpiExamPlanRangeInfoDTO } from '@oa/api/course'
import { getLevelDictListApi } from '@oa/api/exam'
import { DictTypeEnum } from '@oa/api/exam/types'
import { useAppStore } from '@oa/store'
import eventbus from '@oa/utils/eventbus'
import { cloneDeep } from 'lodash-es'
import { VXETable } from 'vxe-table'

import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  watch,
} from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import {
  BaseDialog,
  Button,
  CustomFormItem,
  Form,
  Tag,
  UserSelect,
} from '@monorepo/ui'
import { recursiveTree } from '@monorepo/utils'

import { useQuestionBank } from '../hooks/question'
import CourseDialog from './CourseDialog.vue'

const appStore = useAppStore()

const isMobile = computed(() => appStore.isMobile)
const route = useRoute()
const hasEditAuth = computed(() => hasAuth('新增或编辑培训', route))

// 移动端时间处理
const startTime = computed({
  get() {
    return form.value.dateRange?.[0] || ''
  },
  set(value) {
    if (!form.value.dateRange) {
      form.value.dateRange = ['', '']
    }
    form.value.dateRange[0] = value
  },
})

const endTime = computed({
  get() {
    return form.value.dateRange?.[1] || ''
  },
  set(value) {
    if (!form.value.dateRange) {
      form.value.dateRange = ['', '']
    }
    form.value.dateRange[1] = value
  },
})

// 设置全局z-index
VXETable.setConfig({
  tooltip: {
    zIndex: 9999,
  },
})

const { form, rules, formRef, submit, saveLoading, resetForm } =
  useQuestionBank()

const props = withDefaults(
  defineProps<{
    visible: boolean
    userSelect: any[]
    userSelectMap: Record<string, string>
  }>(),
  {
    visible: false,
    userSelect: () => [],
    userSelectMap: () => ({}),
  }
)

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
  (e: 'refresh'): void
}>()

const _visible = computed({
  get() {
    return props.visible
  },
  set(value) {
    emit('update:visible', value)
    if (!value) {
      resetForm()
    }
  },
})

const userSelectVisible = ref(false)

const handleAssignInfoClick = () => {
  if (!hasEditAuth.value) {
    ElMessage.warning('您没有编辑权限，请先获取权限')
    return
  }
  userSelectVisible.value = true
}

const courseDialogVisible = ref(false)
const openCourseDialog = () => {
  courseDialogVisible.value = true
}

const handleCourseConfirm = (courses: BCourse[]) => {
  form.value.courseList = cloneDeep(courses)
  formRef.value?.validateField('courseList')
}

const handleSelectedItems = (items: {
  userIds: string[]
  departmentIds: string[]
  sum: number
}) => {
  form.value.assignInfo = []
  if (items.userIds.length > 0) {
    form.value.assignInfo.push({
      user: true,
      dataIds: items.userIds,
    })
  }
  if (items.departmentIds.length > 0) {
    form.value.assignInfo.push({
      user: false,
      dataIds: items.departmentIds,
    })
  }
  form.value.sum = items.sum
  formRef.value?.validateField('_assignInfo')
}

/**
 * 培训分类
 */
const classifyList = ref<any[]>([])
const loading = ref(false)
const getList = async () => {
  loading.value = true
  const res = await getLevelDictListApi(DictTypeEnum.TRAINING_TYPE)
  if (!res.info) {
    loading.value = false
    return
  }
  classifyList.value = res.info

  setTimeout(() => {
    loading.value = false
  }, 300)
}

const handleSubmit = () => {
  if (!hasEditAuth.value) {
    ElMessage.warning('您没有编辑权限，请先获取权限')
    return
  }
  submit(() => {
    emit('refresh')
    _visible.value = false
  })
}

watch(
  () => props.visible,
  (visible) => {
    if (visible) {
      getList()
      nextTick(() => {
        setTimeout(() => {
          formRef.value?.clearValidate()
        }, 100)
      })
    } else {
      form.value.courseList = []
    }
  },
  {
    immediate: true,
  }
)
const userSelectRef = ref<InstanceType<typeof UserSelect>>()

/**
 * 获取课程分类
 */
const courseList = ref<any[]>([])
const courseClassifyMap = shallowRef<Record<string, string>>({})
const getCourseCategory = async () => {
  const res = await getLevelDictListApi(DictTypeEnum.COURSE_TYPE)
  if (!res.info) {
    return
  }
  courseList.value = res.info
  courseClassifyMap.value = {}
  recursiveTree(res.info as any, (item: any) => {
    courseClassifyMap.value[item.id] = item.name
  })
}
getCourseCategory()

onMounted(() => {
  eventbus.$on('editTraining', (row: any) => {
    if (row) {
      form.value = cloneDeep(row)
      form.value.courseList = form.value.courseContentList
      form.value._assignInfo = row.assignInfo.reduce(
        (acc: string[], e: KpiExamPlanRangeInfoDTO) => {
          return [...acc, ...e.dataIds]
        },
        []
      )
      form.value.sum = userSelectRef.value?.getUserLength || 0
    }
  })
})
onBeforeUnmount(() => {
  eventbus.$off('editTraining')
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
    background-color: var(--bg-page) !important;
    .vxe-table--header {
      border-bottom: 1px solid var(--border-dark) !important;
    }

    .vxe-table--body-inner-wrapper {
      background-color: var(--bg-page) !important;
    }
    .vxe-header--row {
      background-color: var(--bg-page) !important;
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

  // 移动端样式优化
  .right-container {
    @media (max-width: 768px) {
      padding: 16px 12px !important;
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

:deep(.vxe-table--render-wrapper) {
  .vxe-header--column {
    background-color: var(--fill-light) !important;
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
