<template>
  <el-dialog
    v-model="visible"
    :title="isEdit ? '编辑预计工时加权配置' : '新增预计工时加权配置'"
    width="500px"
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
      <el-form-item label="型号" prop="styleId">
        <Cascader
          v-model="formData.styleId"
          :options="styleOptions"
          filterable
          clearable
          :show-all-levels="false"
          placeholder="请选择型号"
          class="w-full"
        />
      </el-form-item>
      <el-form-item label="工作类型" prop="workType">
        <SelectV2
          v-model="formData.workType"
          :options="WORK_TYPE_OPTIONS"
          filterable
          clearable
          placeholder="请选择工作类型"
          class="w-full"
        />
      </el-form-item>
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
      <el-form-item label="权重" prop="weight">
        <InputNumber
          v-model="formData.weight"
          :min="0"
          :precision="1"
          :step="0.1"
          placeholder="请输入权重"
          class="w-full!"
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
import { computed, onMounted, reactive, ref } from 'vue'

import { ElMessage } from 'element-plus'

import { Cascader, InputNumber, SelectV2 } from '@monorepo/ui'

import { saveOrUpdateEstimateWorkDurationWeightApi } from '@/api/estimateWorkDurationWeight'
import {
  EstimateWorkDurationWeightVo,
  SaveEstimateWorkDurationWeightDTO,
  WORK_TYPE_OPTIONS,
  WorkTypeEnum,
} from '@/api/estimateWorkDurationWeight/types'
import { getAllTechGroupListApi } from '@/api/techGroup'
import { modeListApi } from '@/api/work'

const emit = defineEmits<{ (e: 'refresh'): void }>()

const visible = ref(false)
const submitLoading = ref(false)
const formRef = ref()
const currentId = ref<number | undefined>()

const isEdit = computed(() => !!currentId.value)

const styleOptions = ref<OptionType[]>([])
const techGroupOptions = ref<{ label: string; value: number }[]>([])

const formData = reactive<SaveEstimateWorkDurationWeightDTO>({
  styleId: undefined as unknown as number,
  workType: undefined as unknown as WorkTypeEnum,
  techGroupId: undefined as unknown as number,
  weight: undefined as unknown as number,
})

const rules = {
  styleId: [{ required: true, message: '请选择型号', trigger: 'change' }],
  workType: [{ required: true, message: '请选择工作类型', trigger: 'change' }],
  techGroupId: [{ required: true, message: '请选择专业组', trigger: 'change' }],
  weight: [{ required: true, message: '请输入权重', trigger: 'blur' }],
}

async function loadOptions() {
  // 加载型号选项
  const styleRes = await modeListApi()
  if (styleRes.status) {
    styleOptions.value = styleRes.info
  }
  // 加载专业组选项
  const techGroupRes = await getAllTechGroupListApi()
  if (techGroupRes.status) {
    techGroupOptions.value = techGroupRes.info.map((item) => ({
      label: item.techGroup,
      value: item.id,
    }))
  }
}

function open(row: EstimateWorkDurationWeightVo | null) {
  visible.value = true
  if (row) {
    currentId.value = row.id
    formData.styleId = row.styleId
    formData.workType = row.workType
    formData.techGroupId = row.techGroupId
    formData.weight = row.weight
  } else {
    currentId.value = undefined
  }
}

function resetForm() {
  formRef.value?.resetFields()
  formData.styleId = undefined as unknown as number
  formData.workType = undefined as unknown as WorkTypeEnum
  formData.techGroupId = undefined as unknown as number
  formData.weight = undefined as unknown as number
  currentId.value = undefined
}

async function handleSubmit() {
  await formRef.value?.validate()
  submitLoading.value = true
  try {
    // 处理级联选择器的值（取最后一级）
    const styleId = Array.isArray(formData.styleId)
      ? (formData.styleId[formData.styleId.length - 1] as number)
      : formData.styleId

    const res = await saveOrUpdateEstimateWorkDurationWeightApi({
      id: currentId.value,
      styleId,
      workType: formData.workType,
      techGroupId: formData.techGroupId,
      weight: formData.weight,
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

onMounted(() => {
  loadOptions()
})

defineExpose({ open })
</script>
