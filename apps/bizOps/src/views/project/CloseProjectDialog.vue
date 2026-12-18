<template>
  <Dialog
    v-model:visible="visibleModel"
    :title="dialogTitle"
    width="480px"
    :close-on-click-modal="false"
    destroy-on-close
  >
    <div class="close-body">
      <p class="tip-text">
        {{
          closeType === 2
            ? `确定将项目【${projectName}】转为订单吗？转订单后不可再填报进展。`
            : `确定关闭项目【${projectName}】吗？关闭后不可再填报进展。`
        }}
      </p>

      <Form
        ref="ruleFormRef"
        :model="form"
        :rules="rules"
        label-width="120px"
        label-position="left"
      >
        <FormItem
          v-if="closeType === 2"
          label="转订单金额"
          prop="transferAmount"
        >
          <InputNumber
            v-model="form.transferAmount"
            :min="0"
            :precision="2"
            :controls="false"
            placeholder="请输入转订单金额（万元）"
            style="width: 100%"
          />
        </FormItem>
      </Form>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <Button link @click="visibleModel = false">取消</Button>
        <Button type="primary" :loading="loading" @click="handleConfirm">
          确定
        </Button>
      </div>
    </template>
  </Dialog>
</template>

<script lang="ts" setup>
import { closeProjectApi, ProjectCloseType } from '@bizOps/api/project'

import { computed, ref, watch } from 'vue'

import { ElMessage, FormInstance, FormRules } from 'element-plus'

import { Button, Dialog, Form, FormItem, InputNumber } from '@monorepo/ui'

const props = defineProps<{
  visible: boolean
  projectId?: string | number
  projectName?: string
  /** 2-转订单 3-关闭 */
  closeType?: ProjectCloseType
}>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
  success: []
}>()

const visibleModel = computed({
  get: () => props.visible,
  set: (val) => emit('update:visible', val),
})

const closeType = computed<ProjectCloseType>(() => props.closeType ?? 3)

const dialogTitle = computed(() =>
  closeType.value === 2 ? '项目转订单' : '关闭项目'
)

const ruleFormRef = ref<FormInstance>()
const loading = ref(false)

const form = ref<{ transferAmount?: number }>({
  transferAmount: undefined,
})

const rules = computed<FormRules>(() => ({
  transferAmount: [
    {
      required: true,
      message: '转订单金额不能为空',
      trigger: ['blur', 'change'],
    },
    {
      type: 'number',
      min: 0,
      message: '转订单金额不能小于0',
      trigger: ['blur', 'change'],
    },
  ],
}))

watch(
  () => props.visible,
  (visible) => {
    if (visible) {
      form.value = { transferAmount: undefined }
      ruleFormRef.value?.clearValidate()
    }
  }
)

const handleConfirm = async () => {
  if (closeType.value === 2) {
    const valid = await ruleFormRef.value?.validate().catch(() => false)
    if (!valid) return
  }

  loading.value = true
  try {
    const { status } = await closeProjectApi({
      projectId: props.projectId ?? '',
      closeType: closeType.value,
      transferAmount:
        closeType.value === 2 ? form.value.transferAmount : undefined,
    })
    if (status) {
      ElMessage.success(closeType.value === 2 ? '转订单成功' : '项目已关闭')
      visibleModel.value = false
      emit('success')
    }
  } catch (error) {
    console.error('关闭项目失败:', error)
  } finally {
    loading.value = false
  }
}
</script>

<style lang="scss" scoped>
@use '../../styles/formLabelAlign.scss';

.close-body {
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
