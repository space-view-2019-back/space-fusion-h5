<template>
  <el-dialog
    v-model="visible"
    :title="isEdit ? '编辑用户专业组' : '新增用户专业组'"
    width="480px"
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
      <el-form-item label="用户" prop="userId">
        <Cascader
          v-model="formData.userId"
          :options="userStore.userList"
          filterable
          clearable
          placeholder="请选择用户"
          class="w-full"
        />
      </el-form-item>
      <el-form-item label="专业组" prop="techGroup">
        <Input
          v-model="formData.techGroup"
          placeholder="请输入专业组"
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

import { Cascader, Input, SelectV2 } from '@monorepo/ui'

import { saveOrUpdateUserTechGroupApi } from '@/api/userTechGroup'
import { UserTechGroupVo } from '@/api/userTechGroup/types'
import { useUserStore } from '@/store'

const emit = defineEmits<{ (e: 'refresh'): void }>()

const userStore = useUserStore()
const visible = ref(false)
const submitLoading = ref(false)
const formRef = ref()
const currentId = ref<string | undefined>()

const isEdit = computed(() => !!currentId.value)

const formData = reactive({
  userId: undefined as string[] | string | undefined,
  techGroup: '',
})

const rules = {
  userId: [{ required: true, message: '请选择用户', trigger: 'change' }],
  techGroup: [{ required: true, message: '请输入专业组', trigger: 'blur' }],
}

function open(row: UserTechGroupVo | null) {
  visible.value = true
  if (row) {
    currentId.value = row.id
    formData.userId = row.userId
    formData.techGroup = row.techGroup
  } else {
    currentId.value = undefined
  }
}

function resetForm() {
  formRef.value?.resetFields()
  formData.userId = undefined
  formData.techGroup = ''
  currentId.value = undefined
}

async function handleSubmit() {
  await formRef.value?.validate()
  submitLoading.value = true
  try {
    const userId = Array.isArray(formData.userId)
      ? formData.userId[formData.userId.length - 1]
      : formData.userId || ''
    const res = await saveOrUpdateUserTechGroupApi({
      id: currentId.value,
      userId: userId,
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
