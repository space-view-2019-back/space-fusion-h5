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
      @close="handleClose"
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">
            {{ form.id ? '编辑课程' : '新增课程' }}
          </div>
        </div>
      </template>
      <div class="mt-[12px] h-[calc(100%-20px)]" ref="container">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-[10px]"></div>
        </div>
        <div
          class="mt-[12px] flex h-[calc(100%-40px)] flex-col overflow-auto"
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
              label="课程名称"
              placeholder="请输入课程名称"
              required
              :disabled="!hasEditAuth"
            />

            <CustomFormItem
              v-model="form.categoryId"
              prop="categoryId"
              form-type="cascader"
              label="所属分类"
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
              :disabled="!hasEditAuth"
            />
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
                    @click="openUserSelect"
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
                      @click="openUserSelect"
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
              form-type=""
              label="课程内容"
              prop="courseContentList"
              showType="dialog"
              v-model="form.courseContentList"
              required
            />
          </Form>
          <div
            :class="isMobile ? 'mt-[12px] ml-0' : 'ml-[80px]'"
            class="flex flex-col items-start"
          >
            <Button
              type="primary"
              link
              @click="handleUploadClick"
              :disabled="!hasEditAuth"
            >
              从本地上传
            </Button>
            <input
              ref="fileInputRef"
              type="file"
              :accept="allowedFormats.join(',')"
              class="hidden"
              @change="handleFileChange"
            />
            <div
              class="mt-[10px] text-xs text-(--text-regular)"
              :class="isMobile ? 'px-[8px]' : ''"
            >
              <div>提示:</div>
              <div>
                本地上传音视频最大支持3GB（文档最大支持200M），mp4
                H.264格式、ppt、pptx、pdf、doc、docx、xls、xlsx格式文件；
              </div>
            </div>
            <div class="mt-4" :class="isMobile ? 'w-full px-[8px]' : ''">
              <div
                ref="courseListContainer"
                :class="isMobile ? 'flex-col gap-2' : 'flex-wrap gap-3'"
                class="flex h-full w-full content-start overflow-y-auto"
                v-auto-animate
              >
                <CourseInfoItem
                  v-for="(item, index) in courseList"
                  :key="item.fileKey"
                  :item="item"
                  :index="index"
                  class="course-item"
                  @delete-course="deleteCourse"
                  @update-course="updateCourse"
                  :readonly="!hasEditAuth"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import { hasAuth } from '@common/directive/vAuth'
import {
  CourseContentDTO,
  courseUploadApi,
  CourseUploadRes,
  KpiExamPlanRangeInfoDTO,
} from '@oa/api/course'
import { getLevelDictListApi } from '@oa/api/exam'
import { DictTypeEnum } from '@oa/api/exam/types'
import { useAppStore } from '@oa/store'
import eventbus from '@oa/utils/eventbus'
import Sortable from 'sortablejs'

import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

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

import { useQuestionBank } from '../hooks/question'
import CourseInfoItem from './CourseInfoItem.vue'

const appStore = useAppStore()
const route = useRoute()

const container = ref<HTMLDivElement>()
const courseListContainer = ref<HTMLDivElement | null>(null)
let sortableInstance: Sortable | null = null
const userSelectRef = ref<InstanceType<typeof UserSelect>>()

const isMobile = computed(() => appStore.isMobile)

const { form, rules, formRef, submit, saveLoading, resetForm } =
  useQuestionBank()

const hasEditAuth = computed(() => {
  return hasAuth('新增或编辑课程', route)
})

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
const fileInputRef = ref<HTMLInputElement | null>(null)

// 上传状态管理
const uploadState = ref({
  isUploading: false,
  progress: 0,
  total: 0,
  completed: 0,
  currentFile: '',
  uploadedFiles: [] as Array<{
    file: File
    success: boolean
    error?: string
    result?: any
  }>,
})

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

const userSelectVisible = ref(false)

const handleUploadClick = () => {
  if (uploadState.value.isUploading) {
    ElMessage.warning('正在上传文件，请稍后...')
    return
  }
  fileInputRef.value?.click()
}
const allowedFormats = [
  '.mp4',
  '.mp3',
  '.wav',
  '.flac',
  '.ogg',
  '.m4a',
  '.aac',
  '.wma',
  '.opus',
  '.alac',
  '.amr',
  '.aiff',
  '.pcm',
  '.ppt',
  '.pptx',
  '.pdf',
  '.doc',
  '.docx',
  '.xls',
  '.xlsx',
]
const handleFileChange = async (event: Event) => {
  const target = event.target as HTMLInputElement
  if (!target.files || target.files.length === 0) return

  // 获取选中的文件（只有一个）
  const file = target.files[0]

  // 视频格式
  const videoFormats = ['.mp4']

  // 文档格式
  const documentFormats = allowedFormats.slice(1, -1)

  // 视频最大支持3GB (3 * 1024 * 1024 * 1024 bytes)
  const maxVideoSize = 3 * 1024 * 1024 * 1024

  // 文档最大支持200MB (200 * 1024 * 1024 bytes)
  const maxDocumentSize = 200 * 1024 * 1024

  // 获取文件扩展名
  const fileName = file.name.toLowerCase()
  const fileExtension = '.' + fileName.split('.').pop()

  // 检查文件格式是否被允许
  if (!allowedFormats.includes(fileExtension)) {
    ElMessage.error(`文件"${file.name}"格式不支持，请上传支持的格式文件`)
    // 清空input的值，以便用户可以重新选择文件
    target.value = ''
    return
  }

  // 检查文件大小
  if (videoFormats.includes(fileExtension)) {
    // 视频文件大小检查
    if (file.size > maxVideoSize) {
      ElMessage.error(`视频文件"${file.name}"大小超过3GB限制`)
      // 清空input的值，以便用户可以重新选择文件
      target.value = ''
      return
    }
  } else if (documentFormats.includes(fileExtension)) {
    // 文档文件大小检查
    if (file.size > maxDocumentSize) {
      ElMessage.error(`文档文件"${file.name}"大小超过200MB限制`)
      // 清空input的值，以便用户可以重新选择文件
      target.value = ''
      return
    }
  }

  // 清空input的值，以便用户可以重新选择文件
  target.value = ''

  // 开始上传单个文件
  // TODO: 在这里添加实际的文件上传逻辑
  const { status, info } = await courseUploadApi(file)
  if (status) {
    ElMessage.success(`上传成功`)
    courseList.value.push(info)
  } else {
    ElMessage.error(`上传失败`)
  }
}

const classifyList = ref<any[]>([])
const loading = ref(false)
const getList = async () => {
  loading.value = true
  const res = await getLevelDictListApi(DictTypeEnum.COURSE_TYPE)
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
    ElMessage.warning('您没有编辑或新增权限，请先获取权限')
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
      initSortable()
      nextTick(() => {
        // resetForm()
        setTimeout(() => {
          formRef.value?.clearValidate()
        }, 100)
      })
    } else {
      form.value.courseContentList = []

      if (sortableInstance) {
        sortableInstance.destroy()
        sortableInstance = null
      }
    }
  },
  {
    immediate: true,
  }
)

const handleClose = () => {
  courseList.value = []
}

onMounted(() => {
  eventbus.$on('editCourse', (row: any) => {
    if (row) {
      form.value = {
        ...row,
      }
      form.value._assignInfo = row.assignInfo.reduce(
        (acc: string[], e: KpiExamPlanRangeInfoDTO) => {
          return [...acc, ...e.dataIds]
        },
        []
      )
      form.value.sum = userSelectRef.value?.getUserLength || 0
      courseList.value = row.courseContentList.map((e: CourseContentDTO) => ({
        ...e,
        fileKey: e.fileKey,
        subId: e.subId || void 0,
        srcName: e.subTitle,
      }))
    }
  })
})
onBeforeUnmount(() => {
  eventbus.$off('editCourse')
})

const openUserSelect = () => {
  if (!hasEditAuth.value) return
  userSelectVisible.value = true
}

const initSortable = () => {
  if (!courseListContainer.value) return
  // 初始化拖拽排序
  nextTick(() => {
    sortableInstance = new Sortable(courseListContainer.value!, {
      animation: 150, // 动画时间
      ghostClass: 'sortable-ghost', // 拖拽时占位符的样式类
      chosenClass: 'sortable-chosen', // 被选中项的样式类
      dragClass: 'sortable-drag', // 正在拖拽项的样式类
      draggable: '.course-item', // 可拖拽的元素选择器
      delay: 100, // 延迟开始拖拽
      delayOnTouchOnly: true, // 只在移动端延迟
      touchStartThreshold: 5, // 移动端触发阈值
      scroll: true, // 支持滚动
      scrollSensitivity: 30, // 滚动敏感度
      scrollSpeed: 10, // 滚动速度
      forceFallback: false, // 使用原生 HTML5 拖拽
      fallbackClass: 'sortable-fallback',
      fallbackOnBody: true,
      swapThreshold: 0.65, // 交换阈值
      direction: 'horizontal', // 拖拽方向自动检测，但主要是水平方向

      // 拖拽开始
      onStart: (evt) => {
        console.log('开始拖拽:', evt.oldIndex)
      },

      // 拖拽结束，更新数据
      onEnd: (evt) => {
        const { oldIndex, newIndex } = evt
        if (
          oldIndex !== undefined &&
          newIndex !== undefined &&
          oldIndex !== newIndex
        ) {
          // 获取要移动的元素
          const movedItem = courseList.value[oldIndex]
          // 创建新数组
          const newArray = [...courseList.value]
          // 先删除旧位置的元素
          newArray.splice(oldIndex, 1)
          // 在新位置插入元素
          newArray.splice(newIndex, 0, movedItem)
          // 更新数组
          courseList.value = newArray
        }
      },
      // 移动过程中
      onMove: (evt) => {
        // 可以在这里添加一些移动过程中的逻辑
        return true // 返回 false 可以取消移动
      },
    })
  })
}

// 组件卸载时清理 Sortable 实例
onBeforeUnmount(() => {
  if (sortableInstance) {
    sortableInstance.destroy()
    sortableInstance = null
  }
})

const courseList = ref<CourseUploadRes[]>([])

watch(
  () => courseList.value,
  () => {
    form.value.courseContentList = courseList.value.map((item) => ({
      fileKey: item.fileKey,
      subId: item.subId || void 0,
      subTitle: item.srcName,
    }))
    formRef.value?.validateField('courseContentList')
  },
  {
    deep: true,
  }
)

const deleteCourse = (fileKey: string) => {
  courseList.value = courseList.value.filter((item) => item.fileKey !== fileKey)
}

const updateCourse = (updatedItem: CourseUploadRes) => {
  const index = courseList.value.findIndex(
    (item) => item.fileKey === updatedItem.fileKey
  )
  if (index !== -1) {
    courseList.value[index] = updatedItem
  }
}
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

// 拖拽排序相关样式
.course-item {
  transition: all 0.2s ease;
  cursor: grab;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }

  &:active {
    cursor: grabbing;
  }
}

// 拖拽时的占位符样式
:deep(.sortable-ghost) {
  opacity: 0.4;
  transform: scale(0.95);
  background: var(--el-color-primary-light-9) !important;
  border: 2px dashed var(--el-color-primary) !important;
  border-radius: 8px;

  .course-item {
    opacity: 0.3;
  }
}

// 被选中项的样式
:deep(.sortable-chosen) {
  .course-item {
    transform: scale(1.02);
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
    border-color: var(--el-color-primary) !important;
    z-index: 999;
  }
}

// 正在拖拽项的样式
:deep(.sortable-drag) {
  opacity: 0.8;
  transform: rotate(5deg);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2);
  z-index: 1000;
}

// fallback 模式下的样式
:deep(.sortable-fallback) {
  opacity: 0.8;
  background: var(--el-bg-color-page);
  border: 2px solid var(--el-color-primary);
  border-radius: 8px;
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2);
  cursor: grabbing !important;
  z-index: 1001;
}
</style>
