<template>
  <Dialog
    v-model:visible="dialogVisible"
    width="40%"
    class="share-dialog"
    title="报表分享"
  >
    <div class="share-form">
      <Form label-width="100px" label-position="left">
        <el-form-item label="当前报表:">
          <div class="share-report-title">
            {{ report?.reportName }}
          </div>
        </el-form-item>

        <el-form-item label="指定分享人:">
          <UserSelectSearch
            v-model="selectedUserIds"
            :options="userOptions"
            :Base="userBase"
            :maxTags="6"
            user-dialog-title="分享人"
            input-full
            @confirm="handleUserConfirm"
          />
        </el-form-item>
      </Form>
    </div>

    <template #footer>
      <div class="flex justify-end gap-2">
        <Button @click="handleCancel">取消</Button>
        <Button type="primary" :loading="confirmLoading" @click="handleConfirm">
          确认分享
        </Button>
      </div>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import type { ParamReportDetailVO } from '@satManager/api/generated/sat-basic/models/param-report-detail-vo'

import { computed, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { Button, Dialog, Form, Input, UserSelectSearch } from '@monorepo/ui'

import { useUserStore } from '@/store'
import { paramReoirtApi } from '@/utils/generatedRequest'

const props = defineProps<{
  visible: boolean
  report: ParamReportDetailVO | null
}>()

const emit = defineEmits<{
  'update:visible': [val: boolean]
  confirm: [shared: string[]]
}>()

const userStore = useUserStore()

const dialogVisible = ref(props.visible)
const selectedUserIds = ref<string[]>([])
const confirmLoading = ref(false)
const shareRemark = ref('仅允许查看报表结果，不允许修改原始规划条件。')

const userOptions = computed(() => userStore.userList as any[])
const userBase = computed(() => ({
  userNicknameMap: userStore.idNicknameMap,
}))

watch(
  () => props.visible,
  (val) => {
    dialogVisible.value = val
    if (val && props.report) {
      selectedUserIds.value = [...(props.report.sharedUserList || [])]
    }
  }
)

watch(dialogVisible, (val) => {
  emit('update:visible', val)
})

const handleUserConfirm = (value: string | string[]) => {
  selectedUserIds.value = Array.isArray(value) ? value : value ? [value] : []
}

const handleCancel = () => {
  dialogVisible.value = false
}

const handleConfirm = async () => {
  if (!props.report?.id) {
    ElMessage.warning('报表信息不完整，无法分享')
    return
  }

  confirmLoading.value = true
  try {
    const res = await paramReoirtApi.paramReportControllerShareReport({
      reportIds: [props.report.id],
      userIds: [...selectedUserIds.value],
    })
    if (res.data?.status) {
      ElMessage.success('分享成功')
      emit('confirm', [...selectedUserIds.value])
      dialogVisible.value = false
    }
  } catch (error) {
    console.error('分享失败:', error)
    ElMessage.error('分享失败')
  } finally {
    confirmLoading.value = false
  }
}
</script>

<style scoped lang="scss">
:deep(.share-dialog) {
  .share-form {
    padding: 24px;
  }

  .share-report-title {
    font-size: 14px;
    color: var(--el-text-color-primary);
    background: var(--fill-dark);
    border: 1px solid var(--border-dark);
    border-radius: 4px;
    padding: 8px 12px;
    width: 100%;
  }

  .left-container {
    display: none !important;
  }
}
</style>
