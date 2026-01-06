<template>
  <div>
    <el-upload
      ref="uploadRef"
      :auto-upload="false"
      :action="action"
      class="upload-demo"
      :limit="1"
      accept=".kml,.shp"
      :multiple="false"
      :show-file-list="false"
      :on-change="onFileChange"
      :on-exceed="onFileExceed"
      :on-error="onUploadError"
      :file-list="fileList"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

import { ElMessage } from 'element-plus'

interface FileItem {
  raw: File
  status: string
  name: string
}

const uploadRef = ref()
const extension = ref('')
const fileList = ref<File[]>([])

const emit = defineEmits<{
  (e: 'uploadFile', type: 'kml' | 'shp', data: any): void
}>()

const action = () => ''

/**
 * 上传文件之前的钩子
 */
const beforeUploadFile = (file: any) => {
  extension.value = ''
  fileList.value = []
  uploadRef.value?.clearFiles()
  extension.value = file.name.substring(file.name.lastIndexOf('.') + 1)
  if (!['kml', 'shp'].includes(extension.value)) {
    ElMessage.warning('只能上传后缀是kml、shp的文件')
    return false
  }
  const fileSize = file.size / 1024 / 1024
  if (fileSize > 2) {
    ElMessage.warning('文件大小不得超过2M')
    return false
  }
  return true
}

/**
 * 文件状态改变时的钩子
 */
const onFileChange = async (file: FileItem) => {
  if (file.status !== 'ready') return
  if (!beforeUploadFile(file)) return
  fileList.value.push(file.raw)
  await uploadFile(file.raw)
}

/**
 * 文件上传
 */
const uploadFile = async (file: File) => {
  if (extension.value === 'kml') {
    uploadKml(file)
  } else if (extension.value === 'shp') {
    uploadShp(file)
  }
  fileList.value = []
  uploadRef.value?.clearFiles()
}

/**
 * 上传kml
 */
const uploadKml = (file: File) => {
  const reader = new FileReader()
  reader.readAsDataURL(file)
  reader.onload = () => {
    fetch(reader.result as string)
      .then((res) => res.text())
      .then((kmltext) => {
        const parser = new DOMParser()
        const kml = parser.parseFromString(kmltext, 'text/xml')
        emit('uploadFile', 'kml', kml)
      })
  }
}

/**
 * 上传shp
 */
const uploadShp = (file: File) => {
  const fileReader = new FileReader()
  fileReader.readAsArrayBuffer(file)
  fileReader.onload = function () {
    // @ts-ignore
    // import('shapefile').then((shapefile) => {
    //   shapefile.read(this.result).then((geojson: any) => {
    //     emit('uploadFile', 'shp', geojson)
    //   })
    // })
  }
}

/**
 * 文件超出个数限制时的钩子
 */
const onFileExceed = (files: File[]) => {
  ElMessage.warning(`当前限制选择 1 个文件，本次选择了 ${files.length} 个文件`)
}

/**
 * 文件上传失败时的钩子
 */
const onUploadError = (err: Error) => {
  ElMessage.error(`文件上传失败，原因：${err}`)
  fileList.value = []
  uploadRef.value?.clearFiles()
}
</script>

<style lang="scss" scoped>
.upload-demo {
  height: 0;
  overflow: hidden;
  .el-upload {
    .el-button {
      padding: 2px;
      margin: 0;
    }
  }
  :deep(.el-upload__tip),
  :deep(.el-upload-list) {
    display: none;
  }
}
</style>
