<template>
  <div>
    <Dialog
      v-model:visible="visible"
      :close-on-click-modal="false"
      title="文件下载申请"
      destroy-on-close
      fullscreen
      append-to-body
      :show-close="showType != 'h5'"
      :class="{ 'h5-approval-dialog': showType === 'h5' }"
      @close="dialogClose"
    >
      <div
        class="approval-dialog-content"
        id="approval-detail-content"
        :class="{
          'max-h-[84vh] overflow-auto': appStore.isMobile,
          'flex w-full gap-x-[40px] px-[40px]': !appStore.isMobile,
        }"
      >
        <!-- 左边：申请信息 -->
        <div
          class="apply-info-section"
          :class="{
            'w-full px-[10px]': appStore.isMobile,
            'h-[calc(100vh-140px)] w-1/2 overflow-y-auto': !appStore.isMobile,
          }"
        >
          <!-- 状态信息 -->
          <div
            class="info-header mb-5 flex justify-between"
            :class="{
              'flex-wrap gap-y-[10px]': appStore.isMobile && showType !== 'h5',
            }"
          >
            <div class="flex-1 text-center">
              <div
                class="label mb-[5px] text-(--text-placeholder)"
                :class="{ 'text-[12px]': appStore.isMobile }"
              >
                当前状态
              </div>
              <Tag
                :type="getStatusType(processInfo.processStatus)"
                size="small"
              >
                {{ getStatus(processInfo.processStatus) }}
              </Tag>
            </div>
            <div class="flex-1 text-center">
              <div
                class="label mb-[5px] text-(--text-placeholder)"
                :class="{ 'text-[12px]': appStore.isMobile }"
              >
                发起人
              </div>
              <div class="flex items-center justify-center">
                <el-avatar
                  class="mr-[5px]"
                  shape="square"
                  :size="appStore.isMobile ? 16 : 20"
                  :src="processInfo.submitUser?.avatar"
                />
                <span :class="{ 'text-[12px]': appStore.isMobile }">
                  {{ processInfo.submitUser?.nickname || '-' }}
                </span>
              </div>
            </div>
            <div class="flex-1 text-center">
              <div
                class="label mb-[5px] text-(--text-placeholder)"
                :class="{ 'text-[12px]': appStore.isMobile }"
              >
                申请时间
              </div>
              <div :class="{ 'text-[12px]': appStore.isMobile }">
                {{ processInfo.obj?.createTime || processInfo.createAt || '-' }}
              </div>
            </div>
          </div>

          <!-- 申请详情 -->
          <div
            class="detail-box rounded-lg bg-(--fill-dark) p-[15px]"
            :class="{ 'p-[10px]': appStore.isMobile }"
          >
            <div
              v-if="!appStore.isMobile"
              class="detail-title mb-[15px] text-center font-bold text-(--text-primary)"
              :class="{ 'mb-[10px] text-[14px]': appStore.isMobile }"
            >
              文件下载申请
            </div>

            <!-- 申请文件 -->
            <div
              class="form-item border-b border-(--border-dark) py-2.5"
              :class="{ 'py-[8px]': appStore.isMobile }"
            >
              <div
                class="form-label pr-[15px] text-right text-(--text-placeholder)"
                :class="{
                  'w-[80px] text-[12px]': appStore.isMobile,
                  'w-[120px]': !appStore.isMobile,
                }"
              >
                申请文件
              </div>
              <div class="form-value flex-1">
                <div class="file-list-wrapper">
                  <div
                    v-for="(file, idx) in fileList"
                    :key="file.fileId || idx"
                    class="file-item"
                    :class="{ 'py-[6px] text-[12px]': appStore.isMobile }"
                  >
                    <svg-icon
                      :icon-class="
                        getFileIcon(file.fileName || file.name || file)
                      "
                      :size="appStore.isMobile ? 14 : 16"
                      :color="
                        getFileIconColor(file.fileName || file.name || file)
                      "
                      class="file-icon shrink-0"
                    />
                    <span class="file-name">
                      {{ file.fileName || file.name || file }}
                    </span>
                    <!-- 审批已通过时显示剩余次数和下载按钮 -->
                    <span
                      v-if="rowData?.applyStatus === ApplyStatus.APPROVED"
                      class="remaining-count"
                      :class="{
                        'is-exhausted':
                          !file.remainingAttempts ||
                          file.remainingAttempts <= 0,
                        'text-[10px]': appStore.isMobile,
                      }"
                    >
                      剩余次数: {{ file.remainingAttempts ?? 0 }}
                    </span>
                    <Button
                      v-if="rowData?.applyStatus === ApplyStatus.APPROVED"
                      :link="true"
                      size="small"
                      type="primary"
                      class="download-btn"
                      :disabled="
                        !file.remainingAttempts ||
                        file.remainingAttempts <= 0 ||
                        !isWithinAccessTime(file)
                      "
                      @click.stop="handleDownload(file)"
                    >
                      下载
                    </Button>
                  </div>
                  <div v-if="!fileList.length" class="empty-tip">
                    暂无文件信息
                  </div>
                </div>
              </div>
            </div>

            <!-- 下载时间段 -->
            <div
              v-if="rowData?.applyStatus === ApplyStatus.APPROVED"
              class="form-item border-b border-(--border-dark) py-2.5"
              :class="{ 'py-[8px]': appStore.isMobile }"
            >
              <div
                class="form-label pr-[15px] text-right text-(--text-placeholder)"
                :class="{
                  'w-[80px] text-[12px]': appStore.isMobile,
                  'w-[120px]': !appStore.isMobile,
                }"
              >
                下载时间段
              </div>
              <div class="form-value flex-1">
                <span
                  v-if="getAccessTimeRange()"
                  :class="{
                    'is-expired': !isAccessTimeValid(),
                    'text-[12px]': appStore.isMobile,
                  }"
                >
                  {{ getAccessTimeRange() }}
                </span>
                <span
                  v-else
                  class="text-(--text-placeholder)"
                  :class="{ 'text-[12px]': appStore.isMobile }"
                >
                  -
                </span>
              </div>
            </div>

            <!-- 申请原因 -->
            <div
              class="form-item py-2.5"
              :class="{ 'py-[8px]': appStore.isMobile }"
            >
              <div
                class="form-label pr-[15px] text-right text-(--text-placeholder)"
                :class="{
                  'w-[80px] text-[12px]': appStore.isMobile,
                  'w-[120px]': !appStore.isMobile,
                }"
              >
                申请原因
              </div>
              <div
                class="form-value flex-1 break-all whitespace-pre-wrap text-(--text-primary)"
                :class="{ 'text-[12px]': appStore.isMobile }"
              >
                {{ processInfo.obj?.applyReason || '-' }}
              </div>
            </div>
          </div>
        </div>

        <!-- 右边：审批流程 -->
        <div
          v-if="showExamine && processInfo.processNodeList?.length"
          :class="{
            'mt-5 w-full px-[10px]': appStore.isMobile,
            'w-full px-[10px]': appStore.isMobile && showType !== 'h5',
            'h-[calc(100vh-140px)] w-1/2 overflow-y-auto px-2.5':
              !appStore.isMobile,
          }"
        >
          <div
            class="mb-2.5 font-bold text-(--text-primary)"
            :class="{ 'mb-[10px] text-[12px]': appStore.isMobile }"
          >
            审批进度
          </div>
          <FlowTimeLine
            v-if="showType === 'h5'"
            :templateList="processInfo.processNodeList"
            :agreeType="agreeType"
            :visible="visible"
            :processInfo="processInfo"
            @apply-node="handleApplyNodeSuccess"
            @change-txt="changeTxt"
          />
          <LowCodeExamine
            v-else
            :templateList="processInfo.processNodeList"
            :processInfo="processInfo"
            :userStore="userStore"
            :sendDingApi="sendDingApi"
            class="dialog-examine-process"
          />

          <!-- 审批意见输入区域（仅非 H5 模式，H5 模式由 FlowTimeLine 组件处理） -->
          <div
            v-if="examine && processInfo.nodeId && showType !== 'h5'"
            class="mt-5"
            id="approval-examine"
          >
            <div class="mb-2.5 text-(--text-primary)">
              <span
                v-if="agreeType === ProcessStatus.COMPLETED"
                class="text-[#67c23a]"
              >
                【同意】
              </span>
              <span
                v-else-if="agreeType === ProcessStatus.REJECTED"
                class="text-[#f56c6c]"
              >
                【拒绝】
              </span>
              审批意见
            </div>
            <Input v-model="applyText" :rows="2" type="textarea" />
            <div class="mt-2.5 text-(--text-placeholder)">快速回复</div>
            <div class="mt-2.5 flex flex-wrap">
              <Tag
                v-for="item in quickReplyTags"
                :key="item"
                type="info"
                class="mr-2.5 mb-2.5 cursor-pointer"
                @click="applyText += item"
              >
                {{ item }}
              </Tag>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <div
          class="flex w-full gap-2"
          v-if="canApply"
          :class="{
            'fixed right-0 bottom-0 left-0 z-9999999 bg-(--bg-page) p-[8px]':
              appStore.isMobile,
          }"
        >
          <!-- 撤销按钮 -->
          <Button
            class="mr-auto"
            v-if="showRevoke"
            type="danger"
            @click="revokeDialogVisible = true"
          >
            撤销申请
          </Button>
          <div v-else class="flex-1"></div>

          <!-- 审批按钮 -->
          <div
            class="flex justify-end"
            v-if="processInfo.nodeId && showApprovalButtons"
          >
            <Button
              @click="handleReject"
              type="danger"
              v-if="!agreeType || agreeType === ProcessStatus.COMPLETED"
            >
              拒绝
            </Button>
            <Button
              @click="handleApply"
              type="success"
              v-if="!agreeType || agreeType === ProcessStatus.REJECTED"
            >
              同意
            </Button>
            <Button
              @click="handleApplyNode"
              type="primary"
              :disabled="!agreeType"
              :loading="submitLoading"
              v-if="agreeType"
            >
              提交({{
                agreeType === ProcessStatus.COMPLETED ? '同意' : '拒绝'
              }})
            </Button>
          </div>
        </div>

        <!-- 无审批权限时显示关闭按钮（仅非 H5） -->
        <div
          v-else-if="!canApply && !appStore.isMobile"
          :class="{
            'fixed right-0 bottom-0 left-0 z-9999999 bg-(--bg-page) p-[8px]':
              appStore.isMobile,
          }"
        >
          <Button class="ml-auto" @click="visible = false">关闭</Button>
        </div>
      </template>
    </Dialog>

    <!-- 撤销确认弹窗 -->
    <ConfirmDialog
      v-model:visible="revokeDialogVisible"
      title="确定撤销该申请吗？"
      confirm-text="撤销"
      confirm-type="warning"
      :loading="revokeLoading"
      @confirm="handleRevokeConfirm"
      :width="appStore.isMobile ? '90%' : '30%'"
    />
  </div>
</template>

<script lang="ts" setup>
import {
  accessRegDatasetFile,
  getDatasetFileApprovalDetail,
} from '@oa/api/reg-dataset'
import {
  applyNodeApi,
  revokeProcessApi,
  sendDingApi,
} from '@oa/api/space-cloud-office-platform/documentManage'
import type { getSendDetailRES } from '@oa/api/space-cloud-office-platform/types/documentManageModel'
import FlowTimeLine from '@oa/components/FlowTimeLine.vue'
import { useAppStore, useUserStore } from '@oa/store'

import { computed, nextTick, onMounted, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import {
  Button,
  ConfirmDialog,
  Dialog,
  Input,
  LowCodeExamine,
  Tag,
} from '@monorepo/ui'

import App from '@/App.vue'

import { ProcessStatus, ProcessStatusMap } from '../../documentManage/enum'
import { getIcon } from '../utils'

// 申请状态枚举
enum ApplyStatus {
  PENDING = 0, // 待审批
  APPROVED = 1, // 已通过
  REJECTED = 2, // 已拒绝
  CANCELLED = 3, // 已取消
}

// Props
const props = withDefaults(
  defineProps<{
    visible?: boolean
    showType?: string // h5 模式标识
    processInfo?: getSendDetailRES
    nodeId?: string | number
    showExamine?: boolean
    User?: any // 用户 store
    rowData?: any // 外部行数据，包含剩余次数等信息
  }>(),
  {
    visible: false,
    showType: '',
    processInfo: () => ({ obj: {}, processNodeList: [] }) as any,
    nodeId: '',
    showExamine: true,
    User: undefined,
    rowData: () => ({}),
  }
)

// Emits
const emit = defineEmits<{
  'update:visible': [value: boolean]
  'apply-node-success': []
  'apply-node': []
  preview: [row: any]
  'on-before-mount': []
  success: []
}>()

const appStore = useAppStore()
const userStore = props.User || useUserStore()

// 内部 visible 状态
const visible = ref(props.visible)

// 本地 processInfo 状态（用于审批成功后更新）
const localProcessInfo = ref<any>(
  props.processInfo || { obj: {}, processNodeList: [] }
)

// 监听 props.processInfo 变化，同步到本地
watch(
  () => props.processInfo,
  (val) => {
    if (val) {
      localProcessInfo.value = val
    }
  },
  { immediate: true, deep: true }
)

// 监听 showType，H5 模式自动打开
watch(
  () => props.showType,
  () => {
    if (props.showType === 'h5') {
      visible.value = true
    }
  },
  { immediate: true }
)

// 监听外部 visible 变化
watch(
  () => props.visible,
  (val) => {
    visible.value = val
  }
)

// 双向绑定
watch(visible, (val) => {
  emit('update:visible', val)
})

// 统一的 processInfo（优先使用本地更新后的数据）
const processInfo = computed(() => localProcessInfo.value || props.processInfo)

// Dialog 关闭回调
const dialogClose = () => {
  agreeType.value = undefined
  examine.value = false
  applyText.value = ''
}

// 根据文件名获取图标
const getFileIcon = (fileName: string): string => {
  const icon = getIcon(fileName)
  if (icon) return icon
  if (!fileName) return '文件'
  const ext = fileName.split('.').pop()?.toLowerCase()
  switch (ext) {
    case 'pdf':
      return 'pdf'
    case 'doc':
    case 'docx':
      return 'docx'
    case 'xls':
    case 'xlsx':
      return 'excel'
    case 'txt':
      return 'txt'
    case 'png':
    case 'jpg':
    case 'jpeg':
    case 'gif':
    case 'bmp':
      return 'image'
    default:
      return '文件'
  }
}

// 根据文件名获取图标颜色
const getFileIconColor = (fileName: string): string => {
  if (!fileName) return '#66A4FB'
  const ext = fileName.split('.').pop()?.toLowerCase()
  switch (ext) {
    case 'pdf':
      return '#E53935'
    case 'doc':
    case 'docx':
      return '#2196F3'
    case 'xls':
    case 'xlsx':
      return '#43A047'
    case 'txt':
      return '#757575'
    case 'png':
    case 'jpg':
    case 'jpeg':
    case 'gif':
    case 'bmp':
      return '#FF7043'
    default:
      return '#66A4FB'
  }
}

// 检查当前时间是否在有效期内
const isWithinAccessTime = (file: any): boolean => {
  // 优先从 rowData 获取时间段，其次从 processInfo.obj 或单个文件获取
  const startTime =
    props.rowData?.accessStartTime ||
    props.processInfo?.obj?.accessStartTime ||
    file.accessStartTime
  const endTime =
    props.rowData?.accessEndTime ||
    props.processInfo?.obj?.accessEndTime ||
    file.accessEndTime
  if (!startTime || !endTime) return true
  const now = new Date()
  const start = new Date(startTime)
  const end = new Date(endTime)
  return now >= start && now <= end
}

// 格式化时间段显示（只显示日期和时间部分，去掉秒）
const formatAccessTime = (time: string): string => {
  if (!time) return ''
  // 格式: "2026-04-13 20:30:52" -> "2026-04-13 20:30"
  return time.replace(/:\d{2}$/, '')
}

// 获取下载时间段范围（优先从 rowData 获取）
const getAccessTimeRange = (): string => {
  const startTime =
    props.rowData?.accessStartTime || props.processInfo?.obj?.accessStartTime
  const endTime =
    props.rowData?.accessEndTime || props.processInfo?.obj?.accessEndTime
  if (!startTime || !endTime) return ''
  return `${formatAccessTime(startTime)} ~ ${formatAccessTime(endTime)}`
}

// 检查下载时间段是否有效（优先从 rowData 获取）
const isAccessTimeValid = (): boolean => {
  const startTime =
    props.rowData?.accessStartTime || props.processInfo?.obj?.accessStartTime
  const endTime =
    props.rowData?.accessEndTime || props.processInfo?.obj?.accessEndTime
  if (!startTime || !endTime) return true
  const now = new Date()
  const start = new Date(startTime)
  const end = new Date(endTime)
  return now >= start && now <= end
}

// 获取审批结果类型
const getStatusType = (
  status: number
): 'success' | 'danger' | 'warning' | 'primary' | 'info' => {
  switch (status) {
    case ProcessStatus.COMPLETED:
      return 'success'
    case ProcessStatus.REJECTED:
      return 'danger'
    case ProcessStatus.IN_PROGRESS:
      return 'primary'
    case ProcessStatus.UN_START:
      return 'info'
    case ProcessStatus.REVOKED:
      return 'warning'
    default:
      return 'warning'
  }
}

const getStatus = (status: any) => {
  return ProcessStatusMap[status] || '未知'
}

// 文件列表处理
const localFileList = ref<any[]>([])

const initFileList = () => {
  const obj = processInfo.value?.obj
  if (!obj) {
    localFileList.value = []
    return
  }

  let files: any[] = []
  if (obj.fileList && Array.isArray(obj.fileList)) {
    files = obj.fileList
  } else if (obj.files) {
    if (typeof obj.files === 'string') {
      try {
        files = JSON.parse(obj.files)
      } catch {
        files = []
      }
    } else {
      files = obj.files
    }
  } else if (obj.fileIdList && Array.isArray(obj.fileIdList)) {
    files = obj.fileIdList.map((id: string) => ({ fileName: id }))
  }

  // 合入外部 rowData 的 remainingAttempts（优先使用文件自带的）
  if (props.rowData?.fileList && Array.isArray(props.rowData.fileList)) {
    files = files.map((file) => {
      if (
        file.remainingAttempts !== undefined &&
        file.remainingAttempts !== null
      ) {
        return file
      }
      const externalFile = props.rowData.fileList.find(
        (f: any) => f.fileId === file.fileId
      )
      return {
        ...file,
        remainingAttempts: externalFile?.remainingAttempts ?? 0,
      }
    })
  }

  localFileList.value = files
}

watch(
  processInfo,
  () => initFileList(),
  { immediate: true, deep: true }
)

const rowData = computed(() => props.rowData)
const fileList = computed(() => localFileList.value)

// 审批相关
const agreeType = ref<number | undefined>()
const examine = ref(false)
const applyText = ref('')
const submitLoading = ref(false)

// 快速回复
const agreeTags = ['确认', '收到', '已核实', '情况属实', '同意下载']
const rejectTags = ['材料不全', '权限不足', '内容敏感', '格式错误']
const quickReplyTags = computed(() => {
  if (agreeType.value === ProcessStatus.REJECTED) {
    return rejectTags
  }
  return agreeTags
})

// 同意按钮
const handleApply = () => {
  agreeType.value = ProcessStatus.COMPLETED
  examine.value = true
  nextTick(() => {
    const scrollElement = document.querySelector('#approval-examine')
    if (scrollElement) {
      scrollElement.scrollIntoView({ behavior: 'smooth' })
    }
  })
}

// 拒绝按钮
const handleReject = () => {
  agreeType.value = ProcessStatus.REJECTED
  examine.value = true
  nextTick(() => {
    const scrollElement = document.querySelector('#approval-examine')
    if (scrollElement) {
      scrollElement.scrollIntoView({ behavior: 'smooth' })
    }
  })
}

// 提交审批
const handleApplyNode = async () => {
  if (!userStore.userInfo?.userId) return
  submitLoading.value = true
  try {
    const res = await applyNodeApi({
      nodeId: processInfo.value.nodeId,
      processStatus: agreeType.value!,
      description: applyText.value,
      loginId: userStore.userInfo?.userId,
    })
    if (res.status) {
      handleApplyNodeSuccess()
    } else {
      ElMessage.error(res.msg)
    }
  } catch {
    ElMessage.error('审批失败')
    submitLoading.value = false
  }
}

// 审批成功回调
const handleApplyNodeSuccess = async () => {
  setTimeout(() => {
    ElMessage.success('审批成功')
    applyText.value = ''
    examine.value = false
    agreeType.value = undefined
    submitLoading.value = false
    emit('apply-node-success')
    emit('apply-node')
    getDetail()
  }, 3000)
}

const getDetail = async () => {
  // 重新获取审批详情
  const applyId =
    props.rowData?.id || props.nodeId || localProcessInfo.value?.obj?.id
  if (applyId) {
    try {
      const res = await getDatasetFileApprovalDetail(applyId)
      if (res.status) {
        // 更新本地 processInfo，触发页面数据刷新
        localProcessInfo.value = res.info
      }
    } catch {
      // 获取失败静默处理
    }
  }
}

// 修改审批意见
const changeTxt = (text: string) => {
  applyText.value = text
}

// 撤销相关
const revokeDialogVisible = ref(false)
const revokeLoading = ref(false)

const handleRevokeConfirm = async () => {
  try {
    revokeLoading.value = true
    const res = await revokeProcessApi(props.nodeId || processInfo.value.nodeId)
    if (res.status) {
      ElMessage.success('撤销成功')
      handleApplyNodeSuccess()
    } else {
      ElMessage.error(res.msg)
    }
  } catch {
    ElMessage.error('撤销失败')
  } finally {
    revokeLoading.value = false
    revokeDialogVisible.value = false
  }
}

// 撤销按钮显示条件
const showRevoke = computed(() => {
  return (
    processInfo.value.submitUser?.id === userStore.userInfo?.userId &&
    processInfo.value.processStatus !== ProcessStatus.REVOKED &&
    processInfo.value.processStatus !== ProcessStatus.REJECTED &&
    processInfo.value.processStatus !== ProcessStatus.COMPLETED
  )
})

// 是否显示审批按钮
const showApprovalButtons = computed(() => {
  return (
    processInfo.value.processStatus !== ProcessStatus.REVOKED &&
    processInfo.value.processStatus !== ProcessStatus.REJECTED &&
    processInfo.value.processStatus !== ProcessStatus.COMPLETED
  )
})

// 是否可以审批（有撤销权限或有审批按钮）
const canApply = computed(() => {
  if (showRevoke.value) return true
  return showApprovalButtons.value && processInfo.value.nodeId
})

// 下载文件
const handleDownload = async (file: any) => {
  if (!file.fileId) return

  if (!file.remainingAttempts || file.remainingAttempts <= 0) {
    ElMessage.warning('下载次数已用尽，无法下载')
    return
  }

  try {
    const res = await accessRegDatasetFile(
      file.fileId,
      'down',
      file.accessApplyId
    )
    if (res && res.data) {
      const blob = res.data
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = file.fileName || '未知文件'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)

      ElMessage.success('下载成功')
      // 更新本地文件列表的剩余次数
      const fileIndex = localFileList.value.findIndex(
        (f) => f.fileId === file.fileId
      )
      if (
        fileIndex !== -1 &&
        localFileList.value[fileIndex].remainingAttempts
      ) {
        localFileList.value[fileIndex].remainingAttempts -= 1
      }
      emit('success')
    }
  } catch (error: any) {
    ElMessage.error(error?.message || '下载失败')
  }
}

onMounted(() => {
  nextTick(() => {
    emit('on-before-mount')
  })
})

defineExpose({
  visible,
})
</script>

<style lang="scss" scoped>
.form-item {
  display: flex;
}

.is-expired {
  color: var(--color-danger, #f56c6c);
}

.dialog-examine-process {
  background: var(--fill-dark);
  border-radius: 8px;
  padding: 10px;
}

.file-list-wrapper {
  .file-item {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 14px;
    border-radius: 4px;
    font-size: 13px;
    color: var(--text-primary);
    transition: background-color 0.15s;
    margin-bottom: 7px;

    &:last-child {
      margin-bottom: 0;
    }

    background-color: var(--fill-darker);

    .file-icon {
      flex-shrink: 0;
    }

    .file-name {
      word-break: break-all;
      line-height: 1.4;
      color: var(--text-primary);
    }

    .remaining-count {
      font-size: 12px;
      color: var(--text-placeholder);
      margin-left: 8px;
      flex-shrink: 0;

      &.is-exhausted {
        color: var(--color-danger, #f56c6c);
      }
    }

    .download-btn {
      margin-left: auto;
      flex-shrink: 0;

      &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
    }
  }

  .empty-tip {
    text-align: center;
    color: var(--text-placeholder);
    padding: 12px 0;
    font-size: 13px;
  }
}

// H5 移动端样式适配
.approval-dialog-content {
  &.max-h-\[84vh\] {
    .info-header {
      > div {
        min-width: 33.333%;
      }
    }

    .form-item {
      flex-wrap: wrap;
      align-items: flex-start;

      .form-label {
        width: 100%;
        text-align: left;
        padding-right: 0;
        margin-bottom: 4px;
      }

      .form-value {
        width: 100%;
      }
    }

    .file-list-wrapper {
      .file-item {
        padding: 8px 10px;
        flex-wrap: wrap;

        .file-name {
          flex: 1;
          min-width: 0;
        }

        .remaining-count {
          margin-left: 0;
          margin-top: 4px;
          width: 100%;
        }

        .download-btn {
          margin-left: 8px;
          margin-top: 0;
        }
      }
    }
  }
}
</style>

<style lang="scss">
// H5 模式下 Dialog 全局样式
.h5-approval-dialog {
  .el-dialog__footer {
    div {
      background-color: #fff !important;
    }
  }
}
</style>
