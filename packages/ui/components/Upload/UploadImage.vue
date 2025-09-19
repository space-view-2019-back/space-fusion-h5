<template>
  <div :class="{ 'mobile-upload-image': isMobile }">
    <el-upload
      v-model:file-list="fileList"
      list-type="picture-card"
      :auto-upload="false"
      :multiple="true"
      :on-preview="handlePictureCardPreview"
      :on-remove="handleRemove"
      :on-change="handleChange"
      :disabled="disabled"
    >
      <el-icon><Plus /></el-icon>
    </el-upload>

    <el-dialog
      v-model="dialogVisible"
      :show-close="true"
      class="upload-image-dialog"
    >
      <img
        w-full
        :src="dialogImageUrl"
        alt="Preview Image"
        style="max-height: 80vh; max-width: 80vw"
      />
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import { Plus } from '@element-plus/icons-vue'

import { ref, watch } from 'vue'

import { ElMessage } from 'element-plus'
import type { UploadProps, UploadUserFile } from 'element-plus'

import { uploadFileApi } from '../../../../apps/common/api/sat-basic/file'

const props = defineProps<{
  systemId: string
  modelValue?: string[]
  limit?: number
  isMobile: boolean
  disabled: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string[]]
}>()

// 内部管理的图片 URL 数组
const imageUrls = ref<string[]>(props.modelValue || [])

// 从 URL 数组更新 fileList
const updateFileListFromUrls = (urls: string[]) => {
  if (!Array.isArray(urls)) {
    return
  }

  fileList.value = urls.map((url, index) => ({
    name: `image-${index}`,
    url: url,
    uid: Date.now() + index,
    status: 'success' as const,
  }))
}

const fileList = ref<UploadUserFile[]>([])

const dialogImageUrl = ref('')
const dialogVisible = ref(false)

const handleRemove: UploadProps['onRemove'] = (uploadFile) => {
  // 从 imageUrls 中移除对应的 URL
  const urlToRemove = uploadFile.url
  if (urlToRemove) {
    imageUrls.value = imageUrls.value.filter((url) => url !== urlToRemove)
    emit('update:modelValue', [...imageUrls.value])
  }
}

const handlePictureCardPreview: UploadProps['onPreview'] = (uploadFile) => {
  dialogImageUrl.value = uploadFile.url!
  dialogVisible.value = true
}

let timer: any = null
const uploadList = ref<UploadUserFile[]>([])
const handleChange: UploadProps['onChange'] = (uploadFile, uploadFiles) => {
  uploadList.value.push(uploadFile)
  clearTimeout(timer)
  timer = setTimeout(() => {
    if (props.limit && uploadFiles.length > props.limit) {
      ElMessage.warning(`最多上传${props.limit}张图片`)
      uploadList.value.forEach((item) => {
        fileList.value = fileList.value.filter((file) => file.uid !== item.uid)
      })
      uploadList.value = []
      return
    }

    uploadFun()
  }, 500)
}

const uploadFun = async () => {
  const reqList = uploadList.value.map((item: any) => {
    return uploadFileApi(props.systemId, item.raw)
  })
  const res = await Promise.all(reqList)

  const urlList = res.map((item: any) => item.info)

  // 将新上传的 URLs 添加到现有数组中
  imageUrls.value = [...imageUrls.value, ...urlList]

  // 触发 v-model 更新
  emit('update:modelValue', [...imageUrls.value])

  // 更新 fileList 以显示所有图片
  updateFileListFromUrls(imageUrls.value)

  // 清空待上传列表
  uploadList.value = []
}

// 同步外部 v-model 的变化到内部状态
watch(
  () => props.modelValue,
  (newValue) => {
    if (newValue && Array.isArray(newValue)) {
      imageUrls.value = [...newValue]
      // 更新 fileList 以显示已有的图片
      updateFileListFromUrls(imageUrls.value)
    }
  },
  { immediate: true }
)
</script>

<style lang="scss" scoped>
.mobile-upload-image {
  :deep(.el-upload-list--picture-card) {
    justify-content: space-between;
    .el-upload-list__item,
    .el-upload--picture-card {
      flex: 1;
      min-width: 32%;
      height: 100px;
    }
  }
}

.el-dialog__header {
  display: block !important;
}
:deep(.upload-image-dialog) {
  background: transparent !important;
}
:deep(.el-dialog__body) {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 0;
}

:deep(.el-upload-list) {
  display: flex;
  gap: 10px;
}

:deep(.el-upload-list__item) {
  width: 100px;
  height: 100px;
  margin: 0;
}

:deep(.el-upload--picture-card) {
  width: 100px;
  height: 100px;
}
</style>
