<template>
  <el-upload
    class="upload-list-container"
    :class="{ 'mobile-upload': isMobile }"
    :file-list="uploadList"
    drag
    multiple
    :auto-upload="false"
    :on-change="handleChange"
    :disabled="disabled"
  >
    <div v-if="!isMobile">
      <el-icon class="el-icon--upload"><upload-filled /></el-icon>
      <div class="el-upload__text">
        将文件拖放到此处或
        <em>点击上传</em>
        <div class="el-upload__tip">
          {{ props.tip }}
        </div>
      </div>
    </div>
    <div v-else class="mobile-upload-text">
      <el-icon class="el-icon--upload" size="40"><upload-filled /></el-icon>
      <div>点击上传</div>
    </div>
    <template #tip>
      <div
        v-if="props.showList && uploadList.length"
        class="upload-list mt-[10px] max-h-[200px] min-h-[30px] overflow-y-auto"
      >
        <div v-for="item in uploadList" :key="item.uid" class="mb-[10px]">
          <el-alert
            :title="item.name"
            effect="dark"
            type="info"
            :closable="!props.disabled"
            @close="handleClose(item)"
          />
        </div>
      </div>
    </template>
  </el-upload>
</template>

<script setup lang="ts">
import { UploadFilled } from '@element-plus/icons-vue'

import { ref, watch } from 'vue'

import { ElMessage, ElUpload } from 'element-plus'
import type { UploadUserFile } from 'element-plus'

const props = withDefaults(
  defineProps<{
    systemId?: string
    fileList?: UploadUserFile[] | string[]
    tip?: string
    types?: string[]
    disabled?: boolean
    showList?: boolean
    single?: boolean
    isMobile?: boolean
    limit?: number
    modelValue?: string[]
  }>(),
  {
    tip: 'jpg/png files with a size less than 500MB',
    fileList: () => [],
    types: () => ['.pdf', '.docx', '.excel', '.xlsx'],
    disabled: false,
    showList: true,
    single: false,
    isMobile: false,
    systemId: '',
  }
)

const emit = defineEmits<{
  (e: 'update:fileList', fileList: UploadUserFile[]): void
  (e: 'update:modelValue', value: string[]): void
  (
    e: 'on-change',
    { file, uploadList }: { file: UploadUserFile; uploadList: UploadUserFile[] }
  ): void
}>()

function extractFilename1(url: string) {
    const parts = url.split('/');
    return parts.pop(); // 返回 "1976169610889912320_avatar2.png"
}
const getFileName = (url: string) => {
  const fullFilename = extractFilename1(url) // 使用上面的任一方法
  const parts = fullFilename?.split('_')
  if (!parts) {
    return fullFilename
  }
  return parts.length > 1 ? parts[1] : fullFilename
}

// 将字符串数组转换为 UploadUserFile 格式
function convertStringArrayToUploadFiles(
  stringArray: string[]
): UploadUserFile[] {
  return stringArray.map((url, index) => ({
    name: getFileName(url),
    url: url,
    uid: Date.now() + index,
    status: 'success' as const,
  }))
}

// 检查是否为字符串数组
function isStringArray(value: any): value is string[] {
  return (
    Array.isArray(value) && value.length > 0 && typeof value[0] === 'string'
  )
}

// 初始化 uploadList
const uploadList = ref<UploadUserFile[]>(
  isStringArray(props.fileList)
    ? convertStringArrayToUploadFiles(props.fileList)
    : (props.fileList as UploadUserFile[]) || []
)

watch(
  [() => props.fileList],
  () => {
    if (isStringArray(props.fileList)) {
      uploadList.value = convertStringArrayToUploadFiles(props.fileList)
    } else {
      uploadList.value = (props.fileList as UploadUserFile[]) || []
    }
  },
  {
    deep: true,
  }
)

const handleChange = (file: UploadUserFile) => {
  if (props.limit && uploadList.value.length >= props.limit) {
    ElMessage.warning(`最多上传${props.limit}个文件`)
    return
  }
  // 校验文件类型
  // if (file.name && !checkFileType(file.name, props.types)) {
  //   ElMessage.error('文件类型不支持')
  //   return
  // }

  // 校验文件大小
  if (file.size && file.size > 500 * 1024 * 1024) {
    ElMessage.warning('文件大小不能超过500MB')
    return
  }

  if (props.single) {
    uploadList.value = [file]
  } else {
    uploadList.value.push(file)
  }
  emit('update:fileList', uploadList.value)

  // if (props.systemId) {
  //   uploadFun()
  // } else {
  //   emit('update:fileList', uploadList.value)
  // }
}

const handleClose = (item: UploadUserFile) => {
  uploadList.value = uploadList.value.filter((i) => i.uid !== item.uid)
  emit('update:fileList', uploadList.value)

  // 如果原始数据是字符串数组，也要更新 modelValue
  if (isStringArray(props.fileList)) {
    const urlList = uploadList.value
      .map((file) => file.url)
      .filter((url): url is string => Boolean(url))
    emit('update:modelValue', urlList)
  }
}
</script>

<style lang="scss" scoped>
.upload-list-container {
  width: 100%;
  height: 100%;

  &.mobile-upload {
    :deep(.el-upload-dragger) {
      padding: 10px;

      & > div {
        line-height: 20px;
      }

      .el-icon--upload {
        margin-bottom: 0;
      }
    }
    .mobile-upload-text {
      div {
        font-size: var(--text-12);
        color: var(--text-placeholder);
      }
    }
    .upload-list {
      padding: 0;
      & > div {
        margin-bottom: 5px;
      }
    }

    .el-alert {
      padding: 8px;
      :deep(.el-alert__close-btn) {
        top: 50%;
        transform: translateY(-50%);
        width: 12px;
      }
      :deep(.el-alert__title) {
        line-height: var(--text-14);
        font-size: var(--text-12);
      }
    }
  }

  .el-upload {
    width: 100%;
    height: 100%;
  }

  :deep(.el-upload-dragger) {
    padding: 20px 10px;
  }

  :deep(.el-upload-list) {
    display: none;
  }

  // 展示滚动条
  .upload-list {
    padding: 0 10px;
    max-height: 200px;
    margin-top: 10px;
    overflow-y: auto;

    :deep(.el-alert__title) {
      padding-right: 20px;
    }

    &::-webkit-scrollbar {
      width: 10px !important;
      height: 10px !important;
      background-color: var(--form-label);
    }

    &::-webkit-scrollbar-thumb {
      background: var(--form-border) !important;
      border-radius: 10px;
    }

    &::-webkit-scrollbar-track {
      border-radius: 10px;
      // -webkit-box-shadow: inset 0 0 5px #f5f5f5 !important;
    }
  }
}
</style>
