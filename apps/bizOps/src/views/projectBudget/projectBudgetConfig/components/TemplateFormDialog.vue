<template>
  <Dialog
    v-model:visible="visible"
    :title="mode === 'edit' ? '编辑预算模板' : '新增预算模板'"
    width="880px"
    :close-on-click-modal="false"
    destroy-on-close
    @close="handleClose"
  >
    <Form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="88px"
      label-position="left"
    >
      <div class="form-grid">
        <FormItem label="模板名称" prop="name">
          <Input
            v-model="form.name"
            clearable
            maxlength="50"
            placeholder="请输入模板名称（唯一）"
          />
        </FormItem>
        <FormItem label="适用项目类型" prop="projectType">
          <SelectV2
            v-model="form.projectType"
            :options="projectTypeOptions"
            clearable
            placeholder="不选则为通用模板"
            style="width: 100%"
          />
        </FormItem>
        <FormItem label="模板说明" prop="remark" class="form-grid__full">
          <Input
            v-model="form.remark"
            type="textarea"
            :rows="3"
            clearable
            maxlength="200"
            placeholder="请输入模板说明"
          />
        </FormItem>
        <FormItem label="排序" prop="sort">
          <InputNumber
            v-model="form.sort"
            :min="0"
            :controls="true"
            placeholder="请输入排序"
            style="width: 100%"
          />
        </FormItem>
      </div>
    </Form>

    <template #footer>
      <Button @click="handleClose">取消</Button>
      <Button type="primary" :loading="loading" @click="handleSubmit">
        保存
      </Button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import {
  BudgetTemplateVO,
  saveBudgetTemplateApi,
  SaveBudgetTemplateDTO,
} from '@bizOps/api/budget-template'
import { cloneDeep } from 'lodash-es'

import { reactive, ref } from 'vue'

import { ElMessage, FormInstance, FormRules } from 'element-plus'

import {
  Button,
  Dialog,
  Form,
  FormItem,
  Input,
  InputNumber,
  SelectV2,
} from '@monorepo/ui'

type DialogMode = 'create' | 'edit'

interface TemplateForm {
  id?: number | string
  name: string
  remark: string
  sort?: number | null
  projectType?: number | null
}

const projectTypeOptions = [
  { label: '市场开拓', value: 1 },
  { label: '签约转化', value: 2 },
]

const emit = defineEmits<{
  (
    e: 'success',
    payload: { mode: DialogMode; id?: number | string; name: string }
  ): void
}>()

const visible = ref(false)
const mode = ref<DialogMode>('create')
const loading = ref(false)
const formRef = ref<FormInstance>()

const baseForm: TemplateForm = {
  id: undefined,
  name: '',
  remark: '',
  sort: 0,
  projectType: null,
}

const form = ref<TemplateForm>(cloneDeep(baseForm))

const rules = reactive<FormRules>({
  name: [
    {
      required: true,
      message: '请输入模板名称',
      trigger: ['blur', 'change'],
    },
    {
      max: 50,
      message: '模板名称最长 50 个字符',
      trigger: ['blur', 'change'],
    },
  ],
  remark: [
    {
      max: 200,
      message: '模板说明最长 200 个字符',
      trigger: ['blur', 'change'],
    },
  ],
})

const resetForm = () => {
  form.value = cloneDeep(baseForm)
  formRef.value?.clearValidate()
}

const open = (openMode: DialogMode, row?: BudgetTemplateVO | null) => {
  mode.value = openMode
  if (openMode === 'edit' && row) {
    form.value = {
      id: row.id,
      name: row.name || '',
      remark: row.remark || '',
      sort: row.sort ?? 0,
      projectType: row.projectType ?? null,
    }
  } else {
    form.value = cloneDeep(baseForm)
  }
  visible.value = true
}

const handleClose = () => {
  visible.value = false
  resetForm()
}

const handleSubmit = async () => {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    loading.value = true
    try {
      const payload: SaveBudgetTemplateDTO = {
        name: form.value.name.trim(),
        remark: form.value.remark?.trim() || undefined,
        sort: form.value.sort ?? 0,
        projectType:
          form.value.projectType === undefined ||
          form.value.projectType === null ||
          (form.value.projectType as unknown) === ''
            ? null
            : form.value.projectType,
      }
      if (mode.value === 'edit' && form.value.id !== undefined) {
        payload.id = form.value.id
      }
      const { status, info } = await saveBudgetTemplateApi(payload)
      if (status) {
        ElMessage.success(mode.value === 'create' ? '新增成功' : '编辑成功')
        const savedId =
          mode.value === 'edit'
            ? form.value.id
            : (info as number | string | undefined)
        emit('success', {
          mode: mode.value,
          id: savedId,
          name: payload.name,
        })
        handleClose()
      }
    } catch (error) {
      console.error('保存预算模板失败:', error)
    } finally {
      loading.value = false
    }
  })
}

defineExpose({ open })
</script>

<style lang="scss" scoped>
@use '../../../../styles/formGrid.scss';

@use '../../../../styles/formLabelAlign.scss';
</style>
