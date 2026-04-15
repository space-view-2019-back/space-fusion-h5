<template>
  <div class="custom-upload-container" :class="{ disabled: props.disabled }">
    <el-upload
      ref="uploadRef"
      v-bind="uploadAttrs"
      :class="uploadClass"
      :accept="props.accept"
      :action="props.action"
      :auto-upload="props.autoUpload"
      :before-upload="handleBeforeUpload"
      :disabled="props.disabled"
      :drag="props.drag"
      :file-list="fileList"
      :headers="props.headers"
      :limit="props.limit"
      :list-type="props.listType"
      :multiple="props.multiple"
      :name="props.name"
      :on-exceed="onExceed"
      :on-error="onError"
      :on-preview="onPreview"
      :on-progress="onProgress"
      :on-remove="onRemove"
      :on-success="onSuccess"
      :on-change="onChange"
      :show-file-list="props.showFileList"
      :with-credentials="props.withCredentials"
    >
      <template v-if="slots.default">
        <slot></slot>
      </template>
      <template v-else-if="props.drag">
        <el-icon class="el-icon--upload"><upload-filled /></el-icon>
        <div class="el-upload__text">
          {{ props.dragText || '将文件拖到此处，或' }}
          <em>点击上传</em>
        </div>
      </template>
      <template v-else-if="props.listType === 'picture-card'">
        <el-icon><plus /></el-icon>
      </template>
      <template v-else>
        <el-button :type="props.buttonType" :size="props.size">
          <template v-if="props.buttonIcon">
            <el-icon class="mr-1"><component :is="props.buttonIcon" /></el-icon>
          </template>
          {{ props.buttonText || '点击上传' }}
        </el-button>
      </template>

      <template v-if="props.tip" #tip>
        <div class="el-upload__tip mt-1 text-gray-500">{{ props.tip }}</div>
      </template>

      <template v-if="slots.file" #file="scope">
        <slot name="file" v-bind="scope"></slot>
      </template>
    </el-upload>

    <!-- 操作按钮区域 -->
    <div
      v-if="props.showActionButtons && props.autoUpload === false"
      class="action-buttons mt-2"
    >
      <el-button
        type="primary"
        size="small"
        @click="submitUpload"
        :disabled="!hasFiles || props.disabled"
      >
        开始上传
      </el-button>
      <el-button
        size="small"
        @click="clearFiles"
        :disabled="!hasFiles || props.disabled"
      >
        清空文件
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Plus, UploadFilled } from '@element-plus/icons-vue'

import { computed, ref, useSlots, watch } from 'vue'

import { ElMessage } from 'element-plus'
import type {
  UploadFile,
  UploadFiles,
  UploadInstance,
  UploadRawFile,
  UploadUserFile,
} from 'element-plus'

// 定义属性
const props = withDefaults(
  defineProps<{
    // 基础配置
    action?: string
    headers?: Record<string, string>
    method?: string
    name?: string
    withCredentials?: boolean
    multiple?: boolean
    accept?: string
    drag?: boolean
    disabled?: boolean
    limit?: number

    // 文件列表相关
    fileList?: UploadUserFile[]
    showFileList?: boolean
    listType?: 'text' | 'picture' | 'picture-card'

    // 自动上传
    autoUpload?: boolean
    showActionButtons?: boolean

    // 按钮样式
    buttonType?:
      | 'primary'
      | 'success'
      | 'warning'
      | 'danger'
      | 'info'
      | 'default'
    buttonText?: string
    buttonIcon?: string
    size?: 'large' | 'default' | 'small'

    // 文本提示
    tip?: string
    dragText?: string

    // 文件限制
    maxSize?: number // 单位MB
    fileTypes?: string[] // 允许的文件类型数组
  }>(),
  {
    action: '',
    headers: () => ({}),
    method: 'post',
    name: 'file',
    withCredentials: false,
    multiple: false,
    drag: false,
    disabled: false,

    fileList: () => [],
    showFileList: true,
    listType: 'text',

    autoUpload: true,
    showActionButtons: true,

    buttonType: 'primary',
    size: 'default',

    maxSize: 10, // 默认10MB
    fileTypes: () => [],
  }
)

// 定义事件
const emit = defineEmits<{
  // 文件状态变更事件
  (e: 'update:fileList', fileList: UploadUserFile[]): void
  (e: 'change', file: UploadFile, fileList: UploadUserFile[]): void
  (
    e: 'success',
    response: any,
    file: UploadFile,
    fileList: UploadUserFile[]
  ): void
  (e: 'error', error: Error, file: UploadFile, fileList: UploadUserFile[]): void
  (
    e: 'progress',
    event: any,
    file: UploadFile,
    fileList: UploadUserFile[]
  ): void
  (e: 'preview', file: UploadFile): void
  (e: 'remove', file: UploadFile, fileList: UploadUserFile[]): void
  (e: 'exceed', files: File[], fileList: UploadUserFile[]): void
  (
    e: 'beforeUpload',
    file: UploadRawFile
  ): boolean | Promise<File | Blob | boolean | null>
}>()

// 获取插槽
const slots = useSlots()

// 文件列表响应式处理
const fileList = ref<UploadUserFile[]>(props.fileList || [])

// 上传实例引用
const uploadRef = ref<UploadInstance>()

// 计算属性
const hasFiles = computed(() => fileList.value.length > 0)

const uploadClass = computed(() => ({
  'custom-upload': true,
  [`custom-upload--${props.listType}`]: true,
}))

// 上传附加属性
const uploadAttrs = computed(() => {
  const attrs: Record<string, any> = {
    method: props.method,
  }

  // 过滤掉已在模板中显式设置的属性
  return attrs
})

// 监听fileList变化
watch(
  () => props.fileList,
  (val) => {
    fileList.value = val
  },
  { deep: true }
)

// 上传前检查
const handleBeforeUpload = (file: UploadRawFile) => {
  // 检查文件大小
  if (props.maxSize > 0 && file.size / 1024 / 1024 > props.maxSize) {
    ElMessage.error(`文件大小不能超过 ${props.maxSize}MB`)
    return false
  }

  // 检查文件类型
  if (props.fileTypes.length > 0) {
    const extension = file.name.split('.').pop()?.toLowerCase() || ''
    const hasType = props.fileTypes.some((type) => {
      const typeValue = type.startsWith('.')
        ? type.toLowerCase()
        : `.${type.toLowerCase()}`
      return typeValue === `.${extension}`
    })

    if (!hasType) {
      ElMessage.error(`文件类型必须是 ${props.fileTypes.join(', ')}`)
      return false
    }
  }

  // 触发beforeUpload事件
  return emit('beforeUpload', file)
}

// 超出数量限制
const onExceed = (files: File[], uploadFiles: UploadFiles) => {
  ElMessage.warning(`最多允许上传 ${props.limit} 个文件`)
  emit('exceed', files, uploadFiles)
}

// 上传成功
const onSuccess = (
  response: any,
  file: UploadFile,
  uploadFiles: UploadFiles
) => {
  emit('success', response, file, uploadFiles)
  emit('update:fileList', uploadFiles)
  emit('change', file, uploadFiles)
}

// 上传错误
const onError = (error: Error, file: UploadFile, uploadFiles: UploadFiles) => {
  emit('error', error, file, uploadFiles)
  emit('change', file, uploadFiles)
}

// 上传进度
const onProgress = (event: any, file: UploadFile, uploadFiles: UploadFiles) => {
  emit('progress', event, file, uploadFiles)
}

// 点击文件列表中已上传的文件时的钩子
const onPreview = (file: UploadFile) => {
  emit('preview', file)
}

// 文件列表移除文件时的钩子
const onRemove = (file: UploadFile, uploadFiles: UploadFiles) => {
  emit('remove', file, uploadFiles)
  emit('update:fileList', uploadFiles)
  emit('change', file, uploadFiles)
}

// 文件变化时的钩子
const onChange = (file: UploadFile, uploadFiles: UploadFiles) => {
  emit('change', file, uploadFiles)
  emit('update:fileList', uploadFiles)
}

// 手动上传
const submitUpload = () => {
  uploadRef.value?.submit()
}

// 清空文件
const clearFiles = () => {
  uploadRef.value?.clearFiles()
  emit('update:fileList', [])
}

// 对外暴露方法
defineExpose({
  /** 手动上传文件列表 */
  submit: submitUpload,
  /** 清空已选择的文件 */
  clearFiles,
  /** 原始的上传实例 */
  uploadRef,
})
</script>

<style lang="scss" scoped>
.custom-upload-container {
  width: 100%;

  &.disabled {
    cursor: not-allowed;
    opacity: 0.7;
  }

  .custom-upload {
    &--picture-card {
      :deep(.el-upload--picture-card) {
        width: 100px;
        height: 100px;
        line-height: 100px;
      }

      :deep(.el-upload-list--picture-card .el-upload-list__item) {
        width: 100px;
        height: 100px;
      }
    }
  }

  :deep(.el-upload-dragger) {
    width: 100%;
    height: auto;
    min-height: 180px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;

    &:hover {
      border-color: var(--el-color-primary);
    }

    .el-icon--upload {
      font-size: 28px;
      color: #8c939d;
      margin-bottom: 10px;
    }

    .el-upload__text {
      color: #606266;
      font-size: 14px;
      text-align: center;

      em {
        color: var(--el-color-primary);
        font-style: normal;
      }
    }
  }

  .action-buttons {
    display: flex;
    gap: 8px;
  }
}
</style>
