<template>
  <ConfirmDialog
    v-model:visible="_visible"
    title="申请下载"
    width="560px"
    :close-on-click-modal="false"
    :confirm-text="'提交申请'"
    :confirm-type="'primary'"
    :loading="submitLoading"
    destroy-on-close
    @confirm="handleSubmit"
  >
    <div class="download-apply-dialog">
      <div class="section">
        <div class="section-title">
          申请文件
          <span class="count">({{ selectedFiles.length }})</span>
        </div>
        <div class="file-list">
          <div
            v-for="(file, idx) in selectedFiles"
            :key="file.fileOutId || file.id"
            class="file-item"
          >
            <span class="file-index">{{ idx + 1 }}</span>
            <svg-icon
              icon-class="文件"
              size="14"
              color="#66A4FB"
              class="file-icon shrink-0"
            />
            <span class="file-name">{{ file._name || file.fileName }}</span>
            <span v-if="file.size" class="file-size">
              {{ getFileSize(file.size) }}
            </span>
            <el-icon
              class="remove-btn cursor-pointer"
              @click="handleRemoveFile(file)"
            >
              <Close />
            </el-icon>
          </div>
          <div v-if="selectedFiles.length === 0" class="empty-tip">
            暂无选中文件
          </div>
        </div>
      </div>

      <div class="section">
        <div class="section-title">
          申请原因
          <span class="required">*</span>
        </div>
        <Input
          v-model="reason"
          type="textarea"
          placeholder="请输入申请原因"
          :rows="4"
          :maxlength="500"
          :show-word-limit="true"
        />
      </div>

      <div class="section">
        <div class="section-title">
          审批人
          <span class="required">*</span>
        </div>
        <UserSelectSearch
          v-model="applyList"
          :options="applyOptions"
          :inputFull="true"
          :maxTags="4"
          userDialogTitle="审批人"
          :Base="{ userNicknameMap: DBStore.userNicknameMap }"
        />
      </div>
    </div>
  </ConfirmDialog>

  <!-- 提交流程确认 -->
  <Dialog
    v-model:visible="visibleExamineProcess"
    :isFullScreen="false"
    modal
    title="提交"
    description=" "
    append-to-body
    submit-text="确认"
    :width="AppStore.isMobile ? '90%' : '30%'"
  >
    <ExamineProcess
      :templateList="filteredDownloadTemplate"
      :visible="visibleExamineProcess"
      :isMobile="AppStore.isMobile"
      :user="UserStore"
      class="dialog-examine-process"
      :class="[submitLoading ? 'use-vxe-loading' : '']"
      @cancel="visibleExamineProcess = false"
      @confirm="confirmSubmit"
    />
  </Dialog>
</template>

<script setup lang="ts">
import { Close } from '@element-plus/icons-vue'
import {
  getAllowedApprovalUserIds,
  startDatasetFileAccessApply,
} from '@oa/api/reg-dataset'
import { getTemplateConfigApi } from '@oa/api/space-cloud-office-platform/documentManage'
import { useAppStore, useDataBaseStore, useUserStore } from '@oa/store'

import { computed, onBeforeMount, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import {
  ConfirmDialog,
  Dialog,
  ExamineProcess,
  Input,
  UserSelectSearch,
} from '@monorepo/ui'

const AppStore = useAppStore()
const UserStore = useUserStore()
const DBStore = useDataBaseStore()

const applyList = ref<any[]>([])

// 审批模板配置
const downloadTemplate = ref<any[]>([])
const allowedApprovalUserIds = ref<string[]>([])
const getTemplateConfig = async () => {
  if (!UserStore.userInfo?.userId) {
    return setTimeout(() => {
      getTemplateConfig()
    }, 300)
  }

  const res = await getTemplateConfigApi({
    templateType: 7,
    // @ts-ignore
    systemId: AppStore.systemId || '',
    loginId: UserStore.userInfo.userId || '',
  })
  if (res.status) {
    downloadTemplate.value = res.info
  }
  getApprovalUserIds()
}

const applyOptions = computed(() => {
  return downloadTemplate.value
    .filter((item) => item.applyKey === 'rag_file_apply')
    .map((item) => {
      return item.handleInfos.map((handleInfo: any) => {
        return {
          label: handleInfo.nickname,
          value: handleInfo.id,
          key: handleInfo.key,
        }
      })
    })
    .flat()
})

// 根据已选择的审批人过滤审批模板数据
const filteredDownloadTemplate = computed(() => {
  return downloadTemplate.value.map((item) => {
    if (item.applyKey === 'rag_file_apply') {
      return {
        ...item,
        handleInfos: item.handleInfos.filter((handleInfo: any) =>
          applyList.value.includes(handleInfo.id)
        ),
      }
    }
    return item
  })
})

// 获取允许的审批用户ID列表
const getApprovalUserIds = async () => {
  const res = await getAllowedApprovalUserIds()
  if (res.status) {
    allowedApprovalUserIds.value = Array.isArray(res.info) ? res.info : []
    downloadTemplate.value = downloadTemplate.value.map((item) => {
      if (item.applyKey == 'rag_file_apply') {
        item.handleInfos = res.info
          .map((key: string) => {
            const user = DBStore.userMap[key]

            if (!user) {
              return {}
            }

            const data = {
              avatar: user.key,
              id: user.value,
              nickname: user.label,
              rootDeptId: user.key1,
              deptId: user.key1,
              ...user,
            }
            return data
          })
          .filter((i) => i.value)

        // 设置默认全部选中
        applyList.value = item.handleInfos.map(
          (handleInfo: any) => handleInfo.id
        )
      }
      return item
    })
  }
}

onBeforeMount(() => {
  getTemplateConfig()
})

const props = defineProps<{
  visible: boolean
  dataBase: {
    id: string | number
    datasetOutId: string | number
  }
  selectedFiles: any[]
  singleFile?: any // 单个文件申请，不影响多选列表
}>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
  success: []
  removeFile: [file: any]
}>()

const _visible = computed({
  get: () => props.visible,
  set: (val: boolean) => emit('update:visible', val),
})

const reason = ref('')
const submitLoading = ref(false)
const selectedFiles = ref<any[]>([])
const visibleExamineProcess = ref(false)

const getFileSize = (bytes: number | string): string => {
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  let size = typeof bytes === 'string' ? parseFloat(bytes) : bytes
  if (!size) return ''
  let unitIndex = 0
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024
    unitIndex++
  }
  const decimals = unitIndex === 0 ? 0 : 2
  return `${size.toFixed(decimals)} ${units[unitIndex]}`
}

const handleRemoveFile = (file: any) => {
  const index = selectedFiles.value.indexOf(file)
  if (index > -1) {
    selectedFiles.value.splice(index, 1)
    emit('removeFile', file)
  }
}

const handleSubmit = async () => {
  if (selectedFiles.value.length === 0) {
    ElMessage.warning('请选择要下载的文件')
    return
  }
  if (!reason.value.trim()) {
    ElMessage.warning('请输入申请原因')
    return
  }

  if (applyList.value.length === 0) {
    ElMessage.warning('请选择审批人')
    return
  }

  // 显示审批流程确认弹窗
  visibleExamineProcess.value = true
}

const confirmSubmit = async () => {
  submitLoading.value = true
  try {
    const res = await startDatasetFileAccessApply({
      fileIdList: selectedFiles.value.map((f) => f.id),
      datasetId: props.dataBase.id,
      applyReason: reason.value.trim(),
      nodeVos: filteredDownloadTemplate.value,
    })
    if (res.status || res.code === 200) {
      ElMessage.success('申请提交成功')
      reason.value = ''
      selectedFiles.value = []
      visibleExamineProcess.value = false
      emit('success')
      _visible.value = false
    }
  } catch (error) {
    console.error('申请下载失败:', error)
    ElMessage.error('申请提交失败')
  } finally {
    submitLoading.value = false
  }
}

watch(
  () => props.visible,
  (val) => {
    if (val) {
      if (applyOptions.value.length === 0) {
        ElMessage.warning('暂无可选审批人，请联系知识库管理员配置')
      }
      // 单个文件申请时使用 singleFile，否则使用多选列表
      if (props.singleFile) {
        selectedFiles.value = [props.singleFile]
      } else {
        selectedFiles.value = [...props.selectedFiles]
      }
      reason.value = ''
    } else {
      reason.value = ''
    }
  }
)
</script>

<style scoped lang="scss">
.download-apply-dialog {
  padding: 4px 0;

  .section {
    margin-bottom: 20px;

    &:last-child {
      margin-bottom: 0;
    }

    .section-title {
      font-size: 14px;
      color: var(--text-primary);
      margin-bottom: 10px;

      .count {
        color: var(--text-placeholder);
        font-weight: 400;
      }

      .required {
        color: var(--error-color);
        margin-left: 2px;
      }
    }
  }

  .file-list {
    background-color: var(--fill-dark);
    border: 1px solid var(--border-dark);
    border-radius: 8px;
    padding: 8px;
    max-height: 300px;
    overflow-y: auto;

    .file-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 10px;
      border-radius: 6px;
      font-size: 13px;
      color: var(--text-primary);
      transition: background-color 0.15s;

      &:hover {
        background-color: var(--fill-light);

        .remove-btn {
          opacity: 1;
        }
      }

      .file-index {
        min-width: 18px;
        height: 18px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 11px;
        color: var(--text-placeholder);
        background-color: var(--bg-page);
        border-radius: 4px;
        flex-shrink: 0;
      }

      .file-icon {
        flex-shrink: 0;
      }

      .file-name {
        flex: 1;
        word-break: break-all;
        line-height: 1.4;
      }

      .file-size {
        color: var(--text-placeholder);
        white-space: nowrap;
        font-size: 12px;
        flex-shrink: 0;
      }

      .remove-btn {
        font-size: 16px;
        color: var(--text-placeholder);
        opacity: 0;
        transition:
          opacity 0.15s,
          color 0.15s;

        &:hover {
          color: var(--error-color);
        }
      }
    }

    .empty-tip {
      text-align: center;
      color: var(--text-placeholder);
      padding: 24px 0;
      font-size: 13px;
    }
  }
}

:deep(.el-textarea__inner) {
  background-color: var(--fill-dark) !important;
  box-shadow: none !important;
  border: 1px solid var(--border-dark);
  border-radius: 8px;
  color: var(--text-primary);
  font-size: 13px;

  &:focus {
    border-color: var(--primary-color);
  }
}

:deep(.el-input__count) {
  background-color: transparent !important;
  color: var(--text-placeholder);
  font-size: 12px;
}
</style>
