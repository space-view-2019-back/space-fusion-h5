<template>
  <Dialog
    v-model:visible="visibleModel"
    title="项目进展填报"
    width="880px"
    :close-on-click-modal="false"
    destroy-on-close
  >
    <div class="progress-body">
      <p class="tip-text">
        项目【{{ projectName }}】本期进展与下期计划填报后，将计入项目进展历史。
      </p>

      <Form
        ref="ruleFormRef"
        :model="form"
        :rules="rules"
        label-width="100px"
        label-position="left"
      >
        <div class="form-grid">
          <FormItem
            label="当期进展"
            prop="currentProgress"
            class="form-grid__full"
          >
            <Input
              v-model="form.currentProgress"
              type="textarea"
              :rows="5"
              maxlength="2000"
              show-word-limit
              placeholder="请输入本期进展说明"
            />
          </FormItem>

          <FormItem label="下期计划" prop="nextPlan" class="form-grid__full">
            <Input
              v-model="form.nextPlan"
              type="textarea"
              :rows="5"
              maxlength="2000"
              show-word-limit
              placeholder="请输入下期计划安排"
            />
          </FormItem>
        </div>
      </Form>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <Button link @click="visibleModel = false">取消</Button>
        <Button type="primary" :loading="loading" @click="handleConfirm">
          提交
        </Button>
      </div>
    </template>
  </Dialog>
</template>

<script lang="ts" setup>
import { reportProjectProgressApi } from '@bizOps/api/project'

import { computed, ref, watch } from 'vue'

import { ElMessage, FormInstance, FormRules } from 'element-plus'

import { Button, Dialog, Form, FormItem, Input } from '@monorepo/ui'

const props = defineProps<{
  visible: boolean
  projectId?: string | number
  projectName?: string
}>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
  success: []
}>()

const visibleModel = computed({
  get: () => props.visible,
  set: (val) => emit('update:visible', val),
})

const ruleFormRef = ref<FormInstance>()
const loading = ref(false)

const form = ref({
  currentProgress: '',
  nextPlan: '',
})

const rules: FormRules = {
  currentProgress: [
    {
      required: true,
      message: '当期进展不能为空',
      trigger: ['blur', 'change'],
    },
    {
      max: 2000,
      message: '当期进展不能超过2000个字符',
      trigger: ['blur', 'change'],
    },
  ],
  nextPlan: [
    {
      required: true,
      message: '下期计划不能为空',
      trigger: ['blur', 'change'],
    },
    {
      max: 2000,
      message: '下期计划不能超过2000个字符',
      trigger: ['blur', 'change'],
    },
  ],
}

watch(
  () => props.visible,
  (visible) => {
    if (visible) {
      form.value = { currentProgress: '', nextPlan: '' }
      ruleFormRef.value?.clearValidate()
    }
  }
)

const handleConfirm = async () => {
  const valid = await ruleFormRef.value?.validate().catch(() => false)
  if (!valid) return

  loading.value = true
  try {
    const { status } = await reportProjectProgressApi({
      projectId: props.projectId ?? '',
      currentProgress: form.value.currentProgress.trim(),
      nextPlan: form.value.nextPlan.trim(),
    })
    if (status) {
      ElMessage.success('进展填报成功')
      visibleModel.value = false
      emit('success')
    }
  } catch (error) {
    console.error('项目进展填报失败:', error)
  } finally {
    loading.value = false
  }
}
</script>

<style lang="scss" scoped>
@use '../../styles/formGrid.scss';

@use '../../styles/formLabelAlign.scss';

.progress-body {
  padding: 4px 4px 0;
}

.tip-text {
  margin: 0 0 12px;
  color: var(--text-regular);
  font-size: 13px;
  line-height: 1.5;
}

.dialog-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
}
</style>
