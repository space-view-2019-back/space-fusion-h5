<template>
  <el-dialog
    v-model="visible"
    :title="isEdit ? '编辑专业组' : '新增专业组'"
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
          placeholder="请输入专业组名称"
          clearable
          class="w-full"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" :loading="submitLoading" @click="handleSubmit">
        确定
      </el-button>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { computed, reactive, ref } from 'vue'

import { ElMessage } from 'element-plus'

import { Input } from '@monorepo/ui'

import { saveOrUpdateTechGroupApi } from '@/api/techGroup'
import { BTechGroup } from '@/api/techGroup/types'

const emit = defineEmits<{ (e: 'refresh'): void }>()

const visible = ref(false)
const submitLoading = ref(false)
const formRef = ref()
const currentId = ref<number | undefined>()

const isEdit = computed(() => !!currentId.value)

const formData = reactive({
  techGroup: '',
})

const rules = {
  techGroup: [{ required: true, message: '请输入专业组名称', trigger: 'blur' }],
}

function open(row: BTechGroup | null) {
  visible.value = true
  if (row) {
    currentId.value = row.id
    formData.techGroup = row.techGroup
  } else {
    currentId.value = undefined
  }
}

function resetForm() {
  formRef.value?.resetFields()
  formData.techGroup = ''
  currentId.value = undefined
}

async function handleSubmit() {
  await formRef.value?.validate()
  submitLoading.value = true
  try {
    const res = await saveOrUpdateTechGroupApi({
      id: currentId.value,
      techGroup: formData.techGroup,
    })
    if (res.status) {
      ElMessage.success(isEdit.value ? '编辑成功' : '新增成功')
      visible.value = false
      emit('refresh')
    }
  } finally {
    submitLoading.value = false
  }
}

defineExpose({ open })
</script>
