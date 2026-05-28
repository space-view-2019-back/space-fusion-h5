<template>
  <div class="file-manager h-full" ref="fileTableRef">
    <div
      class="breadcrumb-container mb-4 flex items-center"
      v-if="searchRange != 'all'"
    >
      <Button @click="createFolder" size="small" v-if="dataBase.canEdit">
        <svg-icon icon-class="cnd-folder-add" size="16" color="#e7b260" />
      </Button>
      <el-breadcrumb separator="/" class="ml-[20px] flex-1">
        <el-breadcrumb-item
          v-for="(path, index) in currentPath"
          :key="index"
          @click="navigateTo(index)"
        >
          {{ path.name }}
        </el-breadcrumb-item>
      </el-breadcrumb>
      <Button v-if="currentPath.length > 1" @click="goBack" size="small">
        <el-icon class="mr-[10px]"><Back /></el-icon>
        返回上一层
      </Button>
      <Button
        v-if="selectedFiles.length > 0"
        type="primary"
        size="small"
        class="ml-2.5"
        @click="handleDownloadApply"
      >
        申请下载 ( {{ selectedFiles.length }} )
      </Button>
    </div>

    <vxe-table
      :data="list"
      :scroll-y="{ enabled: true, gt: 100 }"
      show-overflow
      ref="fileTable"
      :height="fileTableHeight - 70"
      align="center"
      border="none"
      :row-config="{ isHover: true }"
      class="data-base-file-list-table"
      @cell-dblclick="handleCellDblClick"
      @checkbox-all="handleCheckboxAll"
    >
      <vxe-column type="checkbox" width="50">
        <template #checkbox="data">
          <div
            class="checkbox-row flex items-center justify-center text-center"
            @click.stop="() => {}"
            @dblclick.stop="() => {}"
          >
            <Checkbox
              v-if="data.row.type == 'folder'"
              :value="false"
              class="w-full text-center"
              :disabled="data.row.type === 'folder'"
            />
            <Checkbox
              v-else
              v-model="data.checked"
              class="w-full text-center"
              @click="toggleCheckboxEvent(data.row)"
            />
          </div>
        </template>
      </vxe-column>

      <vxe-column
        field="name"
        title="名称"
        :min-width="AppStore.isMobile ? 400 : 300"
        align="left"
        resizable
      >
        <template #default="{ row }">
          <div class="flex items-center">
            <div
              class="flex h-[32px] w-[32px] items-center justify-center rounded-[4px]"
              :class="{ '!border-none': row.type === 'folder' }"
            >
              <svg-icon
                v-if="row.type === 'folder'"
                icon-class="cnd-folder"
                size="16"
                color="#e7b260"
              />

              <svg-icon
                v-if="row.type === 'file'"
                icon-class="文件"
                size="16"
                color="#66A4FB"
              />
            </div>
            <!-- <div
              class="flex items-center"
              draggable="true"
              @dragstart="handleDragStart(row)"
              @dragend="handleDragEnd"
              @dragover="handleDragOver"
              @drop="handleDrop(row)"
              :class="{ 'cursor-move': row.type === 'folder' }"
            >
              <div
                class="flex h-[32px] w-[32px] items-center justify-center rounded-[4px] border border-(--border-dark)"
              >
                <svg-icon
                  v-if="row.type === 'folder'"
                  icon-class="folder"
                  size="14"
                  color="var(--icon-primary)"
                />

                <svg-icon
                  v-if="row.type === 'file'"
                  icon-class="document"
                  size="14"
                  color="var(--icon-primary)"
                />
              </div>
            </div> -->

            <div class="ml-[0px] flex-1 text-left">
              <div
                class="data-base-file-name flex w-full items-center"
                ref="fileNameRef"
              >
                <EditableText
                  v-if="(dataBase.canEdit && editMap[row.id]) || !row.id"
                  :model-value="row._name"
                  :is-edit="editMap[row.id] || !row.id"
                  :is-textarea="true"
                  class="h-full w-full"
                  slotClass="w-full"
                  :rows="1"
                  :enter-save="true"
                  @change-visible="changeVisible($event, row)"
                  @save="handleSaveName($event, row)"
                  @click.stop="() => {}"
                  @dblclick.stop="() => {}"
                />
                <div
                  v-else
                  :style="{ maxWidth: fileNameWidth - 40 + 'px' }"
                  style="
                    word-wrap: break-word;
                    word-break: break-all;
                    white-space: normal;
                  "
                  class="break-spaces px-[10px] text-xs leading-[19px] text-(--text-primary)"
                >
                  <div class="flex items-center">
                    {{ row._name }}

                    <Button
                      v-if="dataBase.canEdit"
                      type="info"
                      size="small"
                      text
                      class="ml-[5px] !p-[5px] !px-0"
                      @click="handleEdit(row)"
                    >
                      <svg-icon
                        icon-class="edit2"
                        size="14"
                        color="var(--icon-primary)"
                        class="translate-y-[1px] cursor-pointer"
                      />
                    </Button>
                  </div>
                  <div class="text-(--text-regular)">
                    {{ row.type === 'folder' ? '' : getFileSize(row.size) }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </template>
      </vxe-column>

      <vxe-column field="createTime" title="创建时间" width="220">
        <template #default="{ row }">
          {{ formatDate(row.createTime) }}
        </template>
      </vxe-column>

      <vxe-column field="updateTime" title="更新时间" width="220">
        <template #default="{ row }">
          {{ formatDate(row.updateTime) }}
        </template>
      </vxe-column>

      <vxe-column field="updateUserId" title="更新用户" width="150">
        <template #default="{ row }">
          <div class="flex items-center justify-center" v-if="row.id">
            <Avatar
              :src="DataBaseStore.userMap[row.updateUserId]?.key"
              :size="24"
              class="mr-[5px] overflow-hidden !rounded-full border-[1px] border-(--border-dark)"
              :label="DataBaseStore.userMap[row.updateUserId]?.key"
            />
            <Tag type="primary" size="small" effect="plain">
              {{
                DataBaseStore.userMap[row.updateUserId]?.label ||
                row.updateUserId
              }}
            </Tag>
          </div>
        </template>
      </vxe-column>

      <vxe-column field="progress" title="解析状态" width="150">
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            <div v-if="row.progress == 1">
              <Tag type="success" size="small" effect="plain">解析成功</Tag>
            </div>
            <Tag
              type="primary"
              size="small"
              effect="plain"
              v-if="row.progress == 0"
              @click="handleAnalyze(row)"
            >
              <div class="flex cursor-pointer items-center">待解析</div>
            </Tag>
            <div v-if="row.progress > 0 && row.progress < 1" class="flex-1">
              <el-progress
                :text-inside="true"
                :stroke-width="26"
                :percentage="Number(Number(row.progress * 100).toFixed(2))"
              />
            </div>
            <div v-if="row.progress < 0">
              <Tag type="danger" size="small" effect="plain">解析失败</Tag>
            </div>
          </div>
        </template>
      </vxe-column>

      <vxe-column
        title="操作"
        width="200"
        :fixed="AppStore.isMobile ? '' : 'right'"
      >
        <template #default="{ row }">
          <div class="btns flex items-center justify-center">
            <!-- 当前不支持文件预览，先注释预览入口
            <Button
              v-if="row.type === 'file'"
              type="info"
              size="small"
              text
              @click="handlePreview(row)"
              class="!p-[5px]"
            >
              <el-icon size="18" color="var(--icon-primary)">
                <View />
              </el-icon>
            </Button>
            -->

            <Button
              v-if="dataBase.canEdit && row.type === 'file'"
              type="info"
              size="small"
              text
              class="!ml-[5px] !p-[6px]"
              @click="handleAnalyze(row)"
            >
              <svg-icon
                icon-class="refresh"
                size="16"
                color="var(--icon-primary)"
              />
            </Button>
            <!-- 文件夹下载按钮 -->
            <!-- <Button
              v-if="row.type === 'folder'"
              type="info"
              size="small"
              text
              class="!ml-[5px] !p-[6px]"
              @click="handleFolderDownload(row)"
            >
              <svg-icon
                icon-class="down"
                size="14"
                color="var(--icon-primary)"
              />
            </Button> -->
            <!-- 文件下载按钮 -->
            <!-- <Button
              v-if="row.type === 'file'"
              type="info"
              size="small"
              text
              class="!ml-[5px] !p-[6px]"
              @click="handleDownload(row)"
            >
              <svg-icon
                icon-class="down"
                size="14"
                color="var(--icon-primary)"
              />
            </Button> -->
            <Button
              v-if="row.type === 'file'"
              type="info"
              size="small"
              text
              class="ml-[5px]! p-[6px]!"
              @click="handleSingleDownloadApply(row)"
            >
              <svg-icon
                icon-class="down"
                size="14"
                color="var(--icon-primary)"
              />
            </Button>
            <Button
              v-if="dataBase.canEdit"
              type="info"
              size="small"
              text
              @click="handleDelete(row)"
              class="p-[5px]!"
            >
              <svg-icon
                icon-class="remove"
                size="22"
                color="var(--error-color)"
              />
            </Button>
          </div>
        </template>
      </vxe-column>
    </vxe-table>

    <DownloadApplyDialog
      v-model:visible="downloadApplyVisible"
      :dataBase="dataBase"
      :selectedFiles="selectedFiles"
      :singleFile="singleFile"
      @success="handleDownloadApplySuccess"
      @remove-file="handleRemoveFileFromApply"
    />
  </div>
</template>

<script setup lang="ts">
import { Back, View } from '@element-plus/icons-vue'
import {
  parseRegDatasetFile,
  stopBatchParseRegDatasetFile,
  updateRegDatasetFileName,
} from '@oa/api/reg-dataset'
import {
  createFolderApi,
  deleteFilesApi,
  getFolderTreeApi,
  renameFolderApi,
} from '@oa/api/reg-dataset/folderFiler'
import { FileItem, FolderItem } from '@oa/api/reg-dataset/types'
import { Doc } from '@oa/api/reg-dataset/types'
import { useAppStore, useDataBaseStore } from '@oa/store'
import eventbus from '@oa/utils/eventbus'
import { useElementSize } from '@vueuse/core'
import dayjs from 'dayjs'
import { debounce } from 'lodash-es'
import XEUtils from 'xe-utils'

import {
  computed,
  defineEmits,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
  withDefaults,
} from 'vue'

import { ElMessage, ElMessageBox, rowProps } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import {
  Button,
  Checkbox,
  ConfirmDialog,
  EditableText,
  FormLabel,
  Input,
  Pagination,
  Tag,
} from '@monorepo/ui'

import DownloadApplyDialog from './DownloadApplyDialog.vue'

const props = withDefaults(
  defineProps<{
    dataBase: any
    visible: boolean
    name: string
    searchRange: string
  }>(),
  {
    dataBase: () => ({}),
    visible: false,
    searchRange: '',
    name: '',
  }
)
const AppStore = useAppStore()
const fileTableRef = ref<HTMLElement>()
const { height: fileTableHeight } = useElementSize(fileTableRef)

// 表格数据
const tableData = ref<any[]>([])
const fileTable = ref()
const tableHeight = ref(600)

const DataBaseStore = useDataBaseStore()

// 当前路径
interface PathItem {
  id: string
  name: string
}

const fileNameRef = ref<HTMLElement>()
const { width: fileNameWidth } = useElementSize(fileNameRef)

const currentPath = ref<PathItem[]>([{ id: '0', name: '根目录' }]) // 使用对象数组存储路径信息

const emit = defineEmits<{
  (e: 'handleDownload', file: Doc): void
  (e: 'handlePreview', file: Doc): void
  (e: 'handleDelete', file: Doc): void
  (e: 'handleUpload'): void
  (e: 'handleSaveName', data: any): void
}>()

// 模拟数据
const Data = ref<FolderItem[]>([])

const toggleCheckboxEvent = (row: any) => {
  const $table = fileTable.value
  if ($table) {
    $table.toggleCheckboxRow(row)
    // 同步到持久化选中列表
    const isChecked = $table.isCheckedByCheckboxRow(row)
    const fileId = row.fileOutId || row.id
    if (isChecked && row.type === 'file') {
      // 避免重复添加
      if (
        !selectedFiles.value.some((f: any) => (f.fileOutId || f.id) === fileId)
      ) {
        selectedFiles.value.push(row)
      }
    } else {
      selectedFiles.value = selectedFiles.value.filter(
        (f: any) => (f.fileOutId || f.id) !== fileId
      )
    }
  }
}

// 处理全选/取消全选事件
const handleCheckboxAll = ({ checked, records }: any) => {
  const $table = fileTable.value
  if (!$table) return

  if (checked) {
    // 全选：将所有文件添加到下载申请列表（排除文件夹）
    const fileRecords = records.filter((row: any) => row.type === 'file')
    const selectedFileIds = new Set(
      selectedFiles.value.map((f: any) => f.fileOutId || f.id)
    )
    fileRecords.forEach((row: any) => {
      const fileId = row.fileOutId || row.id
      if (!selectedFileIds.has(fileId)) {
        selectedFiles.value.push(row)
      }
    })
  } else {
    // 取消全选：将当前页面的所有文件从下载申请列表移除
    const currentPageFileIds = new Set(
      list.value
        .filter((row: any) => row.type === 'file')
        .map((row: any) => row.fileOutId || row.id)
    )
    selectedFiles.value = selectedFiles.value.filter(
      (f: any) => !currentPageFileIds.has(f.fileOutId || f.id)
    )
  }
}

let timer: any
// 加载当前目录内容
const loadCurrentDirectory = async (repeatRequest?: boolean) => {
  if (!props.dataBase.id) {
    return
  }
  if (tableData.value[0] && !tableData.value[0]?.id && repeatRequest) {
    return setTimeout(() => {
      loadCurrentDirectory(true)
    }, 3000)
  }
  try {
    loading.value = true
    const res = await getFolderTreeApi(props.dataBase.id)
    if (res.status) {
      Data.value = res.info
    }

    // 根据当前路径ID获取文件夹内容
    const currentFolderId = currentPath.value[currentPath.value.length - 1].id
    eventbus.$emit('handleCurrentFolderId', currentFolderId)
    const currentFolder = findFolderById(Data.value, currentFolderId)

    if (currentFolder) {
      // 合并文件夹和文件
      const folderItems = currentFolder.children.map((folder) => ({
        ...folder,
        _name: folder.name,
        type: 'folder',
      }))
      const fileItems = currentFolder.files.map((file) => {
        const txt = file.fileName?.split('.')
        txt?.pop()
        return {
          ...file,
          _name: txt?.join('.'),
          type: 'file',
        }
      })

      const isLoadDone = fileItems.every(
        (item) => item.progress == 1 || item.progress < 0
      )

      if (!isLoadDone) {
        clearTimeout(timer)
        timer = setTimeout(() => {
          loadCurrentDirectory(true)
        }, 3000)
      }

      const selectedFileIds = new Set(
        selectedFiles.value.map((f: any) => f.fileOutId || f.id)
      )

      // 标记需要恢复 checkbox 状态的文件行
      const rowsToCheck: any[] = []
      fileItems.forEach((item: any) => {
        if (selectedFileIds.has(item.fileOutId || item.id)) {
          item.checked = true
          rowsToCheck.push(item)
        }
      })

      tableData.value = [...folderItems, ...fileItems]
      searchEvent()

      // 等待表格渲染后恢复 checkbox 视觉状态
      nextTick(() => {
        const $table = fileTable.value
        if ($table && rowsToCheck.length > 0) {
          $table.setCheckboxRow(rowsToCheck, true)
        }
      })
    } else {
      tableData.value = []
      searchEvent()
    }
  } catch (error) {
    ElMessage.error('加载目录失败')
  } finally {
    loading.value = false
  }
}

const batchDeleteFiles = () => {
  const selectedRows = fileTable.value
    .getCheckboxRecords()
    .filter((row: any) => row.type === 'file')
  if (selectedRows.length === 0) {
    ElMessage.info('请选择要删除的文件')
    return
  }

  // 批量删除确认弹窗
  ElMessageBox.confirm(
    `<div><span style="color: var(--error-color)">确定删除选中的${selectedRows.length}个文件吗？</span>${selectedRows.map((row: any, index: number) => `<div>${index + 1}. ${row.fileName}</div>`).join(' ')}</div>`,
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
      dangerouslyUseHTMLString: true,
    }
  ).then(() => {
    deleteFilesApi({
      fileIds: selectedRows.map((row: any) => row.fileOutId),
      datasetOutId: props.dataBase.datasetOutId,
    }).then(() => {
      ElMessage.success('删除成功')
      loadCurrentDirectory()
    })
  })
}

const batchDownloadFiles = () => {
  const selectedRows = fileTable.value
    .getCheckboxRecords()
    .filter((row: any) => row.type === 'file')
  if (selectedRows.length === 0) {
    ElMessage.info('请选择要下载的文件')
    return
  }
  ElMessage.info('开始下载')
  try {
    selectedRows.forEach((row: any, index: number) => {
      setTimeout(() => {
        handleDownload(row)
        if (index === selectedRows.length - 1) {
          setTimeout(() => {
            ElMessage.success('下载完成')
          }, 3000)
        }
      }, index * 100)
    })
  } catch (error) {
    ElMessage.warning('下载失败')
  }
}

onMounted(() => {
  eventbus.$on('batchDeleteFiles', () => {
    batchDeleteFiles()
  })
  eventbus.$on('batchDownloadFiles', () => {
    batchDownloadFiles()
  })
})

onBeforeUnmount(() => {
  clearTimeout(timer)
  eventbus.$off('batchDeleteFiles')
  eventbus.$off('batchDownloadFiles')
})

// 根据ID查找文件夹
const findFolderById = (
  folders: FolderItem[],
  id: string | number
): FolderItem | null => {
  for (const folder of folders) {
    if (folder.id === id) {
      return folder
    }
    if (folder.children.length > 0) {
      const found = findFolderById(folder.children, id)
      if (found) return found
    }
  }
  return null
}

// 获取文件夹路径名称
const getFolderPath = (id: string): string => {
  const folder = findFolderById(Data.value, id)
  return folder ? folder.name : ''
}

// 导航到指定路径
const navigateTo = (index: number) => {
  currentPath.value = currentPath.value.slice(0, index + 1)
  loadCurrentDirectory()
}

// 进入文件夹
const enterFolder = (row: any) => {
  loading.value = true
  currentPath.value.push({ id: row.id, name: row.name })
  loadCurrentDirectory()
}

// 处理单元格双击
const loading = ref(false)
const handleCellDblClick = ({ row }: { row: any }) => {
  if (!row.id) {
    return
  }
  if (row.type === 'folder') {
    loading.value = true
    enterFolder(row)
    setTimeout(() => {
      loading.value = false
    }, 500)
  } else {
    // 当前不支持文件预览，保留文件夹双击进入能力，屏蔽文件双击预览
    return
  }
}

// 创建文件夹
const createFolder = async () => {
  if (!list.value[0]?.id && list.value.length > 0) {
    ElMessage.info('有文件夹待命名')
    return
  }

  // 判断是否在根目录
  list.value.unshift({
    id: '',
    name: '',
    parentId: '',
    datasetId: '',
    createUserId: '',
    createTime: '',
    children: [],
    files: [],
    _name: '',
    type: 'folder',
  })
}

/**
 * 简化版本的文件大小格式化函数
 * @param bytes - 文件大小（字节）
 * @returns 格式化后的文件大小字符串
 */
function getFileSize(bytes: number | string): string {
  const units: string[] = ['B', 'KB', 'MB', 'GB', 'TB']
  let size: number = typeof bytes === 'string' ? parseFloat(bytes) : bytes
  if (!size) return ''
  let unitIndex: number = 0

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024
    unitIndex++
  }

  // 根据单位调整小数位数
  const decimals = unitIndex === 0 ? 0 : 2
  return `${size.toFixed(decimals)} ${units[unitIndex]}`
}

// 格式化日期
const formatDate = (date: string) => {
  if (!date) {
    return ''
  }

  return dayjs(date).format('YYYY-MM-DD HH:mm:ss')
}

// 返回上一层
const goBack = () => {
  if (currentPath.value.length > 1) {
    currentPath.value.pop()
    loadCurrentDirectory()
  }
}

const editMap = ref<Record<string, boolean>>({})
const handleEdit = (row: Doc) => {
  editMap.value[row.id] = !editMap.value[row.id]
}
const handleBlur = (row: Doc) => {
  editMap.value[row.id] = false
}

// 拖拽相关
const dragItem = ref<any>(null)

// 下载申请相关
const downloadApplyVisible = ref(false)
const selectedFiles = ref<any[]>([])
const singleFile = ref<any>(null) // 单个文件申请，不影响多选列表

const getSelectedFileCount = () => {
  return selectedFiles.value.length
}

const handleDownloadApply = () => {
  if (selectedFiles.value.length === 0) {
    ElMessage.info('请选择要下载的文件')
    return
  }
  downloadApplyVisible.value = true
}

// 单个文件发起下载申请
const handleSingleDownloadApply = (row: any) => {
  if (row.type !== 'file') {
    return
  }
  // 使用单个文件申请模式，不影响多选列表
  singleFile.value = row
  downloadApplyVisible.value = true
}

const handleDownloadApplySuccess = () => {
  // 根据是否为单个文件申请，决定清空策略
  if (singleFile.value) {
    // 单个文件申请成功，只清空单个文件状态，保留多选列表
    singleFile.value = null
  } else {
    // 多选申请成功，清空已选文件
    selectedFiles.value = []
    // 清除表格勾选状态
    const $table = fileTable.value
    if ($table) {
      $table.clearCheckboxRow()
    }
  }
}

// 从下载申请中移除文件后，同步取消表格勾选
const handleRemoveFileFromApply = (file: any) => {
  // 单个文件申请模式下移除文件，关闭对话框
  if (singleFile.value) {
    downloadApplyVisible.value = false
    singleFile.value = null
    return
  }

  // 多选模式下，同步取消表格勾选
  const fileId = file.fileOutId || file.id
  selectedFiles.value = selectedFiles.value.filter(
    (f: any) => (f.fileOutId || f.id) !== fileId
  )
  const $table = fileTable.value
  if (!$table || !file) return
  const records = $table.getCheckboxRecords() || []
  const match = records.find(
    (r: any) => r.fileOutId === file.fileOutId || r.id === file.id
  )
  if (match) {
    $table.toggleCheckboxRow(match)
  }
}

// 开始拖拽
const handleDragStart = (row: any) => {
  dragItem.value = row
}

// 拖拽结束
const handleDragEnd = () => {
  dragItem.value = null
}

// 拖拽放置
const handleDrop = async (targetRow: any) => {
  if (!dragItem.value || dragItem.value.id === targetRow.id) return

  try {
    loading.value = true
    // 模拟移动延迟
    await new Promise((resolve) => setTimeout(resolve, 500))

    const currentFolderId = currentPath.value[currentPath.value.length - 1].id
    const currentFolder = findFolderById(Data.value, currentFolderId)
    const targetFolder = findFolderById(Data.value, targetRow.id)

    if (currentFolder && targetFolder) {
      if (dragItem.value.type === 'folder') {
        // 移动文件夹
        const folderIndex = currentFolder.children.findIndex(
          (item) => item.id === dragItem.value.id
        )
        if (folderIndex !== -1) {
          const [movedFolder] = currentFolder.children.splice(folderIndex, 1)
          targetFolder.children.push(movedFolder)
        }
      } else {
        // 移动文件
        const fileIndex = currentFolder.files.findIndex(
          (item) => item.id === dragItem.value.id
        )
        if (fileIndex !== -1) {
          const [movedFile] = currentFolder.files.splice(fileIndex, 1)
          targetFolder.files.push(movedFile)
        }
      }

      ElMessage.success('移动成功')
      loadCurrentDirectory()
    }
  } catch (error) {
    ElMessage.error('移动失败')
  } finally {
    loading.value = false
  }
}

// 允许放置
const handleDragOver = (e: DragEvent) => {
  e.preventDefault()
}

// 解析
const handleAnalyze = async (row: Doc) => {
  if (row.type != 'file') {
    return
  }

  // 判断是否在解析中
  if (row.progress > 0 && row.progress < 1) {
    // 文件在解析中，停止解析
    await stopBatchParseRegDatasetFile({
      datasetOutId: props.dataBase.datasetOutId,
      fileOutIds: [row.fileOutId],
    })
  }

  row.progress = 0.01
  Analyze([row.fileOutId])
}

const Analyze = async (ids: string[]) => {
  const res = await parseRegDatasetFile({
    datasetOutId: props.dataBase.datasetOutId,
    fileOutIds: ids,
  })
  if (res.status) {
    loadCurrentDirectory()
  }
}

const handleDelete = async (row: Doc) => {
  emit('handleDelete', row)
}

const handleDownload = async (row: Doc) => {
  emit('handleDownload', row)
}

/**
 * 递归获取文件夹内所有文件
 */
const getAllFilesInFolder = (folder: FolderItem): FileItem[] => {
  const allFiles: FileItem[] = []

  // 添加当前文件夹的文件
  if (folder.files && folder.files.length > 0) {
    allFiles.push(...folder.files)
  }

  // 递归处理子文件夹
  if (folder.children && folder.children.length > 0) {
    folder.children.forEach((child) => {
      allFiles.push(...getAllFilesInFolder(child))
    })
  }

  return allFiles
}

/**
 * 下载文件夹内所有文件
 */
const handleFolderDownload = (row: FolderItem) => {
  // 从 Data 中获取完整的文件夹数据（包含所有子文件夹和文件）
  const targetFolder = findFolderById(Data.value, row.id)

  if (!targetFolder) {
    ElMessage.warning('未找到文件夹')
    return
  }

  // 递归获取所有文件
  const allFiles = getAllFilesInFolder(targetFolder)

  if (allFiles.length === 0) {
    ElMessage.info('该文件夹为空')
    return
  }

  ElMessage.info(`开始下载 ${allFiles.length} 个文件`)

  // 依次下载每个文件
  allFiles.forEach((file, index) => {
    setTimeout(() => {
      emit('handleDownload', file as unknown as Doc)
      if (index === allFiles.length - 1) {
        setTimeout(() => {
          ElMessage.success('下载完成')
        }, 3000)
      }
    }, index * 100)
  })
}

const handlePreview = async (item: Doc) => {
  if (item.type === 'file') {
    emit('handlePreview', item)
  } else {
    handleCellDblClick({ row: item })
  }
}

const handleUpload = async () => {
  emit('handleUpload')
}

const saveFolder = async (name: string) => {
  const query = {
    name,
    datasetId: props.dataBase.id,
    parentId: '0',
  }

  if (currentPath.value.length > 1) {
    query.parentId = String(currentPath.value[currentPath.value.length - 1].id)
  }

  const res = await createFolderApi(query)
  if (res.code === 200) {
    ElMessage.success('创建成功')
    loadCurrentDirectory()
  }
}

let timer2: any = null
const handleSaveName = (name: string, row: Doc) => {
  clearTimeout(timer2)
  timer2 = setTimeout(() => {
    editMap.value[row.id] = false
    if (!name) {
      if (!row.id) {
        list.value.shift()
      }
      return
    }
    // @ts-ignore
    row._name = name
    if (!row.id) {
      saveFolder(name)
      return
    }
    saveName({ name, row })
  }, 100)
}

const saveName = async ({ name, row }: { name: string; row: Doc }) => {
  if (row.type === 'folder') {
    await renameFolderApi({
      folderId: row.id,
      newName: name,
    })
  } else {
    const query = {
      datasetOutId: props.dataBase.datasetOutId,
      name: name + '.' + row.fileName?.split('.')[1],
      fileOutId: row.fileOutId,
    }
    await updateRegDatasetFileName(query)
  }

  editMap.value[row.id] = false
  loadCurrentDirectory()
}

const changeVisible = (name: string, row: Doc) => {
  editMap.value[row.id] = false
}

watch(
  [() => props.name],
  debounce(() => {
    searchEvent()
  }, 100)
)

watch([() => props.searchRange], () => {
  if (props.searchRange != 'all') {
    loadCurrentDirectory()
  }
})

// 节流函数,间隔500毫秒触发搜索
const searchEvent = XEUtils.throttle(
  function () {
    handleSearch()
  },
  500,
  { trailing: true, leading: true }
)

// 当前目录搜索
const currentDirectorySearch = (filterVal: string) => {
  return tableData.value.filter((item) =>
    searchProps.some(
      (key) =>
        String(item[key]).toLowerCase().indexOf(filterVal) > -1 ||
        String(item._name).toLowerCase().indexOf(filterVal) > -1
    )
  )
}

// 全部目录搜索
const allDirectorySearch = (filterVal: string) => {
  let rest: any[] = []
  const deepFile = (list: any[]) => {
    list.forEach((item) => {
      const txt = item.fileName?.split('.')
      txt?.pop()
      const _name = txt?.join('.')

      if (
        (item.type == 'file' || item.type == 1) &&
        _name.toLowerCase().indexOf(filterVal) > -1
      ) {
        rest.push({
          ...item,
          _name,
          type: 'file',
        })
      }

      if (item.children) {
        deepFile(item.children)
      }
      if (item.files) {
        deepFile(item.files)
      }
    })
  }
  deepFile(Data.value)
  return rest
}

const searchProps = ['name']
const list = ref<any[]>([])
const handleSearch = () => {
  const filterVal = String(props.name).trim().toLowerCase()
  if (filterVal) {
    let rest = []

    if (props.searchRange == 'all') {
      rest = allDirectorySearch(filterVal)
    } else {
      rest = currentDirectorySearch(filterVal)
    }

    list.value = rest.map((row) => {
      // 搜索为克隆数据，不会污染源数据
      const item = XEUtils.clone(row)
      searchProps.forEach((key) => {
        item[key] = String(item[key])
      })
      return item
    })
  } else {
    list.value = tableData.value
  }
}

watch(
  [() => props.visible],
  () => {
    if (props.visible) {
      loadCurrentDirectory()
    }
  },
  {
    deep: true,
    immediate: true,
  }
)

// 监听下载申请对话框关闭，清空单个文件状态
watch(downloadApplyVisible, (val) => {
  if (!val) {
    singleFile.value = null
  }
})

onMounted(() => {
  eventbus.$on('autoAnalysis', (fileList: Doc[]) => {
    if (fileList && Array.isArray(fileList)) {
      Analyze(fileList.map((item) => item.id))
    }
  })
  eventbus.$on('autoAnalysis', () => {
    loadCurrentDirectory()
  })
})

onBeforeUnmount(() => {
  eventbus.$off('autoAnalysis')
})
</script>

<style scoped lang="scss">
.file-manager {
  height: 100%;
  background-color: var(--bg-page);
}

:deep(.vxe-table--render-wrapper) {
  border: 1px solid var(--border-dark);
  .vxe-table--header-inner-wrapper {
    background-color: var(--bg-page);
  }
  .vxe-table--scroll-y-virtual {
    display: none;
  }
}

.breadcrumb-container {
  padding: 10px;
  background-color: var(--fill-dark);
  border-radius: 4px;

  :deep(.el-breadcrumb__item) {
    cursor: pointer;

    &:hover {
      color: var(--primary-color);
    }
  }
}

.action-buttons {
  display: flex;
  gap: 10px;
}

:deep(.vxe-table) {
  background-color: transparent !important;

  .checkbox-row {
    .el-checkbox {
      display: flex;
      justify-content: center;
      align-items: center;
    }
    .el-checkbox__label {
      display: none;
    }
  }

  .vxe-header--row {
    background-color: transparent !important;
  }

  .vxe-table--border-line {
    border-color: transparent !important;
  }

  .vxe-table--render-wrapper {
    background-color: transparent !important;
    border-color: transparent !important;

    .vxe-table--body {
      background-color: transparent !important;
      border-color: transparent !important;
    }
  }
}

.upload-demo {
  width: 100%;
}

// 拖拽相关样式
.cursor-move {
  cursor: move;
}

:deep(.vxe-table--body-wrapper) {
  .vxe-body--row {
    &.dragging {
      opacity: 0.5;
    }

    &.drop-target {
      background-color: var(--primary-color-light);
    }
  }
}

.data-base-file-list-table {
  :deep(.vxe-cell) {
    // height: auto !important;
  }
}

:deep(.btns) {
  button {
    margin-left: 0;
  }
}
</style>
