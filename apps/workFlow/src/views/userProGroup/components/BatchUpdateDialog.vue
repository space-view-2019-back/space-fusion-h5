<template>
  <el-dialog
    v-model="visible"
    title="批量修改专业组"
    width="400px"
    :close-on-click-modal="false"
    @closed="resetForm"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      label-width="80px"
      class="pt-2"
    >
      <el-form-item label="专业组" prop="techGroup">
        <Input
          v-model="formData.techGroup"
          placeholder="请输入新的专业组"
          clearable
          class="w-full"
        />
      </el-form-item>
    </el-form>
    <div class="pl-[80px] text-sm text-(--el-text-color-secondary)">
      共选中 {{ ids.length }} 条记录，将统一修改为上方输入的专业组。
    </div>

    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" :loading="submitLoading" @click="handleSubmit">
        确定
      </el-button>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { reactive, ref } from 'vue'

import { ElMessage } from 'element-plus'

import { Input } from '@monorepo/ui'

import { batchUpdateTechGroupApi } from '@/api/userTechGroup'

const emit = defineEmits<{ (e: 'refresh'): void }>()

const visible = ref(false)
const submitLoading = ref(false)
const formRef = ref()
const ids = ref<string[]>([])

const formData = reactive({
  techGroup: '',
})

const rules = {
  techGroup: [{ required: true, message: '请输入专业组', trigger: 'blur' }],
}

function open(selectedIds: string[]) {
  ids.value = selectedIds
  visible.value = true
}

function resetForm() {
  formRef.value?.resetFields()
  formData.techGroup = ''
  ids.value = []
}

async function handleSubmit() {
  await formRef.value?.validate()
  submitLoading.value = true
  try {
    const res = await batchUpdateTechGroupApi({
      ids: ids.value,
      techGroup: formData.techGroup,
    })
    if (res.status) {
      ElMessage.success('批量修改成功')
      visible.value = false
      emit('refresh')
    }
  } finally {
    submitLoading.value = false
  }
}

defineExpose({ open })
</script>
