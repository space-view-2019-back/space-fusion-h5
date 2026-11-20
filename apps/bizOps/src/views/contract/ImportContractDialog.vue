<template>
  <Dialog
    v-model:visible="dialogVisible"
    width="560"
    title="导入合同"
    :close-on-click-modal="false"
    destroy-on-close
    @close="handleClose"
  >
    <div class="import-body">
      <p class="tip-text">
        上传合同模板文件后，解析结果将写入草稿箱，请在草稿中编辑并手动提交。
      </p>
      <UploadList
        v-model:file-list="fileList"
        tip="支持 xlsx、xls、csv 格式"
        :types="['.xlsx', '.xls', '.csv']"
        :limit="1"
        :single="true"
      />
    </div>

    <template #footer>
      <Button @click="handleClose">取消</Button>
      <Button type="primary" :loading="loading" @click="handleConfirm">
        确定
      </Button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import {
  ContractFormData,
  ContractImportRowVO,
  ContractNatureEnum,
  importContractApi,
} from '@bizOps/api/contract'
import { useUserStore } from '@common/store'

import { onBeforeUnmount, onMounted, ref } from 'vue'

import { ElMessage, type UploadUserFile } from 'element-plus'

import { Button, Dialog, UploadList } from '@monorepo/ui'

import eventbus from '@/utils/eventbus'

import { saveLocalContractDraft } from './utils/contractDraftStorage'

const userStore = useUserStore()

const dialogVisible = ref(false)
const loading = ref(false)
const fileList = ref<UploadUserFile[]>([])

const handleClose = () => {
  dialogVisible.value = false
  fileList.value = []
}

/** 按姓名匹配用户 ID（用户树叶子节点） */
const resolveHandlerIdByName = (name?: string): string => {
  const keyword = (name || '').trim()
  if (!keyword) return ''

  const stack = [...(userStore.userList as any[])]
  while (stack.length) {
    const node = stack.pop()
    if (!node) continue
    if (Array.isArray(node.children) && node.children.length) {
      stack.push(...node.children)
      continue
    }
    if (String(node.label || '').trim() === keyword) {
      return String(node.value ?? '')
    }
  }
  return ''
}

/** 导入行 → 合同表单草稿数据（标的/节点不参与导入） */
const mapImportRowToFormData = (row: ContractImportRowVO): ContractFormData => {
  return {
    contractName: (row.contractName || '').trim(),
    contractNumber: (row.contractNumber || '').trim(),
    counterpartyUnit: (row.counterpartyUnit || '').trim(),
    totalAmountIncludingTax: 0,
    totalAmountExcludingTax: 0,
    subjectList: [],
    contractNature: row.contractNature || ContractNatureEnum.RECEIVABLE,
    signingDate: row.signingDate || '',
    procurementMethod: (row.procurementMethod || '').trim(),
    projectId: [],
    contractHandlerId: resolveHandlerIdByName(row.contractHandlerName),
    systemNode: false,
    taxRate: '',
    // 保留姓名原文，便于经办人未匹配时人工核对
    contractHandlerName: (row.contractHandlerName || '').trim(),
  }
}

const handleConfirm = async () => {
  if (!fileList.value.length) {
    ElMessage.warning('请上传文件')
    return
  }

  const file = fileList.value[0]?.raw
  if (!file) {
    ElMessage.warning('请重新选择文件')
    return
  }

  loading.value = true
  try {
    if (!userStore.userList?.length) {
      await userStore.getUserListAndMap()
    }

    const { status, info } = await importContractApi(file)
    if (!status) return

    const rows = Array.isArray(info) ? info : []
    if (!rows.length) {
      ElMessage.warning('未解析到可导入的合同数据')
      return
    }

    let savedCount = 0
    rows.forEach((row, index) => {
      const formData = mapImportRowToFormData(row)
      const contractName =
        formData.contractName ||
        `导入合同_行${row.rowNum ?? index + 1}`
      formData.contractName = contractName
      saveLocalContractDraft({
        contractName,
        contractData: JSON.stringify(formData),
        sourceType: 'import',
      })
      savedCount += 1
    })

    ElMessage.success(`已导入 ${savedCount} 条合同到草稿箱`)
    handleClose()
    eventbus.$emit('openContractDraftDialog')
  } catch (error) {
    console.error('导入合同失败:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  eventbus.$on('openImportContractDialog', () => {
    dialogVisible.value = true
  })
})

onBeforeUnmount(() => {
  eventbus.$off('openImportContractDialog')
})
</script>

<style lang="scss" scoped>
.import-body {
  padding: 8px 4px 4px;
}

.tip-text {
  margin: 0 0 12px;
  color: var(--text-regular);
  font-size: 13px;
  line-height: 1.5;
}
</style>
