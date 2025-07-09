<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="true"
      :isFullScreen="false"
      destroy-on-close
      customClass="classify-dialog"
      @confirm="handleSubmit"
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">新增培训</div>
        </div>
      </template>
      <div class="mt-[12px] h-[calc(100%-20px)]" ref="container">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-[10px]"></div>
        </div>
        <div class="mt-[12px] flex h-[calc(100%-40px)] flex-col pl-[10px]">
          <Form
            ref="formRef"
            :model="form"
            :rules="rules"
            label-width="200px"
            label-position="left"
            v-auto-animate
            :autoItemWidth="true"
            require-asterisk-position="left"
          >
            <CustomFormItem
              v-model="form.name"
              showType="dialog"
              form-type="input"
              prop="name"
              label="培训主题"
              placeholder="请输入培训主题"
              required
            />

            <CustomFormItem
              v-model="form.categoryId"
              prop="categoryId"
              form-type="cascader"
              label="培训分类"
              placeholder="请选择所属分类"
              showType="dialog"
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
              <div class="ml-auto flex w-1/2 items-center">
                <Button type="primary" link @click="openCourseDialog">
                  选择课程
                </Button>
                <span class="ml-auto text-sm text-(--text-primary)">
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
                show-overflow
                border="none"
              >
                <vxe-column type="seq" width="80" title="序号" />
                <vxe-column field="name" title="课程名称">
                  <template #default="{ row }">
                    <Input v-model="row.name" />
                  </template>
                </vxe-column>
                <vxe-column field="categoryId" title="分类">
                  <template #default="{ row }">
                    {{ examStore.classifyMap[row.categoryId]?.name || '-' }}
                  </template>
                </vxe-column>
                <vxe-column field="createUserId" title="创建用户">
                  <template #default="{ row }">
                    <Tag type="primary" size="small" effect="plain">
                      {{ examStore.userNicknameMap[row.createUserId] || '-' }}
                    </Tag>
                  </template>
                </vxe-column>
                <vxe-column field="createTime" title="创建时间" />
                <vxe-column field="updateTime" title="更新时间" />
              </vxe-table>
            </CustomFormItem>
            <CustomFormItem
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
            />
            <CustomFormItem
              form-type=""
              label="培训人员"
              prop="trainUserIds"
              showType="dialog"
              v-model="form.trainUserIds"
              @update:model-value="handleTrainUserIdsChange"
              :required="form.trainType === '1'"
            >
              <div class="flex w-full flex-col items-start">
                <RadioGroup v-model="form.trainType" class="flex-1">
                  <Radio value="1" label="指定人员" />
                  <Radio value="2" label="无" />
                </RadioGroup>
                <div v-if="form.trainType === '1'">
                  <div
                    class="flex w-full flex-wrap gap-[10px]"
                    v-if="form.trainUserIds.length > 0"
                  >
                    <div
                      v-for="item in form.trainUserIds"
                      :key="item"
                      class="flex items-center gap-[10px]"
                    >
                      <Tag type="success" size="small" effect="plain">
                        {{ examStore.userNicknameMap[item] }}
                      </Tag>
                    </div>
                  </div>
                  <Button type="primary" link @click="userSelectVisible = true">
                    {{
                      form.trainUserIds.length > 0
                        ? '重新选择'
                        : '请选择培训人员'
                    }}
                  </Button>
                </div>
                <UserSelect
                  v-model:visible="userSelectVisible"
                  v-model:model-value="form.trainUserIds"
                  :isMobile="isMobile"
                  :options="examStore.userSelect"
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
            />
          </Form>
        </div>
      </div>
    </BaseDialog>
    <CourseDialog
      v-model:visible="courseDialogVisible"
      :selectedIds="form.courseList.map((item: any) => item.id)"
      @confirm="handleCourseConfirm"
    />
  </div>
</template>

<script setup lang="ts">
import { cloneDeep } from 'lodash-es'
import { VXETable, type VxeTablePropTypes } from 'vxe-table'

import { computed, defineEmits, onMounted, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import {
  BaseDialog,
  Button,
  CustomFormItem,
  Form,
  Input,
  Radio,
  RadioGroup,
  Tag,
  UserSelect,
} from '@monorepo/ui'

import { getLevelDictListApi } from '@/api/exam'
import { useAppStore, useExamStore } from '@/store'
import eventbus from '@/utils/eventbus'

import { useQuestionBank } from '../hooks/question'
import CourseDialog from './CourseDialog.vue'

const examStore = useExamStore()
const appStore = useAppStore()

const isMobile = computed(() => appStore.isMobile)
const container = ref<HTMLDivElement>()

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
  }>(),
  {}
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

const courseDialogVisible = ref(false)
const openCourseDialog = () => {
  courseDialogVisible.value = true
}

const handleCourseConfirm = (courses: any[]) => {
  form.value.courseList = cloneDeep(courses)
  formRef.value?.validateField('courseList')
}

const handleTrainUserIdsChange = () => {
  formRef.value?.validateField('trainUserIds')
}

const classifyList = ref<any[]>([])
const loading = ref(false)
const getList = async () => {
  loading.value = true
  const res = await getLevelDictListApi(0)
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
    } else {
      form.value.courseList = []
      // 清理验证状态
      formRef.value?.clearValidate('courseList')
      formRef.value?.clearValidate('trainUserIds')
    }
  },
  {
    immediate: true,
  }
)

onMounted(() => {
  eventbus.$on('editQuestionBank', (row: any) => {
    if (row) {
      form.value = {
        ...row,
      }
    }
  })
})

const mockCourseList = ref<any[]>(
  Array.from({ length: 6 }, (_, index) => ({
    id: index + 1,
    index: index + 1,
    title: `避险逃生技能培训`,
    content: `数智化时代，企业面临的安全风险日益复杂，如何有效提升员工的安全意识和应急能力。`,
    time: '2021-01-01 12:00:00',
  }))
)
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
