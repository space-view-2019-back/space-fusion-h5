<template>
  <el-upload
    ref="uploadRef"
    class="upload-list-container"
    :class="{ 'mobile-upload': isMobile }"
    drag
    multiple
    :auto-upload="false"
    :on-change="handleChange"
    :disabled="disabled"
    v-if="viewType == 'add'"
  >
    <div v-if="!isMobile">
      <div>
        <el-icon class="el-icon--upload"><upload-filled /></el-icon>
        <div class="el-upload__text">
          将文件拖放到此处或
          <em>点击上传</em>
          <div class="el-upload__tip">
            {{ props.tip }}
          </div>
          <div v-if="props.allowFolder" class="folder-upload-btn mt-10">
            <el-button type="primary" link @click.stop="triggerFolderSelect">
              <el-icon><FolderOpened /></el-icon>
              选择文件夹
            </el-button>
          </div>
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
        class="upload-list"
        :style="{
          maxHeight: maxHeight + 'px',
        }"
      >
        <div v-for="item in uploadList" :key="item.uid" class="mb-10">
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

  <div
    v-if="viewType == 'details' && props.showList && uploadList.length"
    class="upload-list"
    :style="{
      maxHeight: maxHeight + 'px',
    }"
  >
    <div
      v-for="(item, index) in uploadList"
      :key="item?.uid || index"
      class="upload-list-item"
    >
      <div class="file-item">
        <el-icon class="file-icon"><Document /></el-icon>
        <span class="file-name">{{ item.name }}</span>
        <el-button
          type="primary"
          link
          class="download-btn"
          @click.stop="handleDownload(item)"
        >
          <el-icon><Download /></el-icon>
        </el-button>
      </div>
    </div>
  </div>

  <!-- 隐藏的文件夹选择输入框 -->
  <input
    v-if="props.allowFolder"
    ref="folderInputRef"
    type="file"
    webkitdirectory
    directory
    multiple
    style="display: none"
    @change="handleFolderSelect"
  />
</template>

<script setup lang="ts">
import {
  Document,
  Download,
  FolderOpened,
  UploadFilled,
} from '@element-plus/icons-vue'

import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue'

import { ElMessage, ElUpload } from 'element-plus'
import type { UploadInstance, UploadUserFile } from 'element-plus'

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
    allowFolder?: boolean // 是否允许文件夹上传
    maxHeight?: number
    viewType: 'details' | 'add' | 'edit'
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
    allowFolder: false,
    maxHeight: 200,
    viewType: 'add',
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
  const parts = url.split('/')
  return parts.pop() // 返回 "1976169610889912320_avatar2.png"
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
const uploadList = ref<UploadUserFile[]>([])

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
    immediate: true,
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

  // 始终 emit update:fileList
  emit('update:fileList', uploadList.value)

  // 同时更新 modelValue（返回 URL 数组）
  const urlList = uploadList.value
    .map((file) => file.url)
    .filter((url): url is string => Boolean(url))
  emit('update:modelValue', urlList)
}

// 下载文件
const handleDownload = (item: UploadUserFile) => {
  if (!item.url) {
    ElMessage.warning('该文件无可用的下载链接')
    return
  }

  // 创建隐藏的 a 标签进行下载
  const link = document.createElement('a')
  link.href = item.url
  link.download = item.name || 'download'
  link.target = '_blank'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

// 文件夹上传相关
const uploadRef = ref<UploadInstance>()
const folderInputRef = ref<HTMLInputElement>()

// 触发文件夹选择
const triggerFolderSelect = () => {
  folderInputRef.value?.click()
}

// 处理文件夹选择
const handleFolderSelect = async (event: Event) => {
  const input = event.target as HTMLInputElement
  if (!input.files || input.files.length === 0) return

  const files = Array.from(input.files)
  addFilesToList(files)

  // 重置 input 以允许重复选择同一文件夹
  input.value = ''
}

// 递归遍历文件夹获取所有文件
const traverseFileTree = (
  item: FileSystemEntry,
  path = ''
): Promise<UploadUserFile[]> => {
  return new Promise((resolve) => {
    if (item.isFile) {
      ;(item as FileSystemFileEntry).file((file) => {
        const uploadFile: UploadUserFile = {
          name: file.name,
          size: file.size,
          raw: file,
          uid: Date.now() + Math.random(),
          status: 'ready',
        }
        resolve([uploadFile])
      })
    } else if (item.isDirectory) {
      const dirReader = (item as FileSystemDirectoryEntry).createReader()
      // readEntries 可能需要多次调用才能读取完所有条目
      const readAllEntries = (): Promise<FileSystemEntry[]> => {
        return new Promise((res) => {
          const allEntries: FileSystemEntry[] = []
          const readBatch = () => {
            dirReader.readEntries((entries) => {
              if (entries.length === 0) {
                res(allEntries)
              } else {
                allEntries.push(...entries)
                readBatch() // 继续读取下一批
              }
            })
          }
          readBatch()
        })
      }
      readAllEntries().then(async (entries) => {
        const files = await Promise.all(
          entries.map((entry) =>
            traverseFileTree(entry, path + item.name + '/')
          )
        )
        resolve(files.flat())
      })
    } else {
      resolve([])
    }
  })
}

// 添加文件到列表
const addFilesToList = (files: File[]) => {
  if (props.limit && uploadList.value.length + files.length > props.limit) {
    ElMessage.warning(`最多上传${props.limit}个文件`)
    return
  }

  files.forEach((file) => {
    // 校验文件大小
    if (file.size && file.size > 500 * 1024 * 1024) {
      ElMessage.warning(`文件 ${file.name} 大小超过500MB，已跳过`)
      return
    }

    const uploadFile: UploadUserFile = {
      name: file.name,
      size: file.size,
      raw: file,
      uid: Date.now() + Math.random(),
      status: 'ready',
    }

    if (props.single) {
      uploadList.value = [uploadFile]
    } else {
      uploadList.value.push(uploadFile)
    }
  })

  emit('update:fileList', uploadList.value)
}

// 处理拖拽事件（支持文件夹）
const handleDrop = async (e: DragEvent) => {
  // 阻止 el-upload 的默认处理
  e.preventDefault()
  e.stopPropagation()

  if (props.disabled || !props.allowFolder) return

  const items = e.dataTransfer?.items
  if (!items) return

  const allFiles: File[] = []

  for (let i = 0; i < items.length; i++) {
    const item = items[i]
    if (item.kind === 'file') {
      const entry = item.webkitGetAsEntry?.()
      if (entry) {
        // 如果是目录，递归获取文件；如果是文件，直接获取
        const files = await traverseFileTree(entry)
        files.forEach((f) => {
          if (f.raw) allFiles.push(f.raw)
        })
      } else {
        // 降级处理：无法通过 webkitGetAsEntry 获取 entry
        // 此时无法准确区分文件和文件夹，跳过该项目
        // 文件夹上传应通过"选择文件夹"按钮或支持 webkitGetAsEntry 的浏览器
        console.warn('无法识别拖拽项目类型，请使用"选择文件夹"按钮上传')
      }
    }
  }

  if (allFiles.length > 0) {
    addFilesToList(allFiles)
  }
}

// 监听拖拽事件
let dropHandler: ((e: DragEvent) => void) | null = null

onMounted(() => {
  if (props.allowFolder) {
    nextTick(() => {
      const dragger = uploadRef.value?.$el?.querySelector('.el-upload-dragger')
      if (dragger) {
        dropHandler = handleDrop as (e: DragEvent) => void
        // 使用捕获阶段（第三个参数为 true）确保优先于 el-upload 的默认处理
        dragger.addEventListener('drop', dropHandler as EventListener, true)
      }
    })
  }
})

onUnmounted(() => {
  if (dropHandler) {
    const dragger = uploadRef.value?.$el?.querySelector('.el-upload-dragger')
    if (dragger) {
      dragger.removeEventListener('drop', dropHandler as EventListener, true)
    }
  }
})
</script>

<style lang="scss" scoped>
.upload-list-item {
  margin-bottom: 4px;

  .file-item {
    display: flex;
    align-items: center;
    padding: 8px 12px;
    background-color: var(--el-color-info-light-9);
    border-radius: 4px;
    transition: background-color 0.2s;

    &:hover {
      background-color: var(--el-color-info-light-7);
    }

    .file-icon {
      color: var(--el-color-info);
      margin-right: 8px;
      font-size: 16px;
    }

    .file-name {
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      color: var(--el-text-color-primary);
      font-size: 14px;
    }

    .download-btn {
      margin-left: 8px;
      padding: 4px;

      :deep(.el-icon) {
        font-size: 14px;
      }
    }
  }
}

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

    .mb-10 {
      margin-bottom: 10px;
    }
  }
}
</style>
