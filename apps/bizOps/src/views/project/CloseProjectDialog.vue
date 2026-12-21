<template>
  <Dialog
    v-model:visible="visibleModel"
    title="关闭/转订单"
    width="480px"
    :close-on-click-modal="false"
    destroy-on-close
  >
    <div class="close-body">
      <p class="tip-text">
        确定对项目【{{
          projectName
        }}】做关闭/转订单处理吗？处理后不可再填报进展。
      </p>

      <Form
        ref="ruleFormRef"
        :model="form"
        :rules="rules"
        label-width="120px"
        label-position="left"
      >
        <FormItem label="目前进展状态" prop="closeType">
          <SelectV2
            v-model="form.closeType"
            :options="closeTypeOptions"
            placeholder="请选择目前进展状态"
          />
        </FormItem>

        <FormItem
          v-if="form.closeType === CLOSE_TYPE.ORDER"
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

import {
  Button,
  Dialog,
  Form,
  FormItem,
  InputNumber,
  SelectV2,
} from '@monorepo/ui'

const props = defineProps<{
  visible: boolean
  projectId?: string | number
  projectName?: string
}>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
  success: []
}>()

/** 关闭类型：2-转订单 3-关闭 */
const CLOSE_TYPE = {
  ORDER: 2,
  CLOSE: 3,
} as const

const visibleModel = computed({
  get: () => props.visible,
  set: (val) => emit('update:visible', val),
})

/** 目前进展状态下拉选项 */
const closeTypeOptions = [
  { label: '关闭', value: CLOSE_TYPE.CLOSE },
  { label: '转订单', value: CLOSE_TYPE.ORDER },
]

const ruleFormRef = ref<FormInstance>()
const loading = ref(false)

const form = ref<{ closeType: ProjectCloseType; transferAmount?: number }>({
  closeType: CLOSE_TYPE.CLOSE,
  transferAmount: undefined,
})

const rules = computed<FormRules>(() => ({
  closeType: [
    {
      required: true,
      message: '目前进展状态不能为空',
      trigger: ['blur', 'change'],
    },
  ],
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
      form.value = { closeType: CLOSE_TYPE.CLOSE, transferAmount: undefined }
      ruleFormRef.value?.clearValidate()
    }
  }
)

const handleConfirm = async () => {
  const valid = await ruleFormRef.value?.validate().catch(() => false)
  if (!valid) return

  loading.value = true
  try {
    const isOrder = form.value.closeType === CLOSE_TYPE.ORDER
    const { status } = await closeProjectApi({
      projectId: props.projectId ?? '',
      closeType: form.value.closeType,
      transferAmount: isOrder ? form.value.transferAmount : undefined,
    })
    if (status) {
      ElMessage.success(isOrder ? '转订单成功' : '项目已关闭')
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
