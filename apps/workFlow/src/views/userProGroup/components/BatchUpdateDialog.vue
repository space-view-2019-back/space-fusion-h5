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
      <el-form-item label="专业组" prop="techGroupId">
        <SelectV2
          v-model="formData.techGroupId"
          :options="techGroupOptions"
          filterable
          clearable
          placeholder="请选择专业组"
          class="w-full"
        />
      </el-form-item>
    </el-form>
    <div class="pl-[80px] text-sm text-(--el-text-color-secondary)">
      共选中 {{ ids.length }} 条记录，将统一修改为上方选择的专业组。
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
import { onMounted, reactive, ref } from 'vue'

import { ElMessage } from 'element-plus'

import { SelectV2 } from '@monorepo/ui'

import { getAllTechGroupListApi } from '@/api/techGroup'
import { batchUpdateTechGroupApi } from '@/api/userTechGroup'

const emit = defineEmits<{ (e: 'refresh'): void }>()

const visible = ref(false)
const submitLoading = ref(false)
const formRef = ref()
const ids = ref<number[]>([])

const formData = reactive({
  techGroupId: undefined as number | undefined,
})

const techGroupOptions = ref<{ label: string; value: number }[]>([])

const rules = {
  techGroupId: [{ required: true, message: '请选择专业组', trigger: 'change' }],
}

async function loadTechGroupOptions() {
  const res = await getAllTechGroupListApi()
  if (res.status) {
    techGroupOptions.value = res.info.map((item) => ({
      label: item.techGroup,
      value: item.id,
    }))
  }
}

function open(selectedIds: number[]) {
  ids.value = selectedIds
  visible.value = true
}

function resetForm() {
  formRef.value?.resetFields()
  formData.techGroupId = undefined
  ids.value = []
}

async function handleSubmit() {
  await formRef.value?.validate()
  submitLoading.value = true
  try {
    const res = await batchUpdateTechGroupApi({
      ids: ids.value,
      techGroupId: formData.techGroupId!,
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

onMounted(() => {
  loadTechGroupOptions()
})

defineExpose({ open })
</script>
