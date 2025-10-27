<template>
  <Dialog
    v-model:visible="dialogVisible"
    title="拨款结果填写"
    width="600px"
    :destroy-on-close="true"
  >
    <div class="dialog-body">
      <Form
        ref="ruleFormRef"
        :model="form"
        :rules="rules"
        label-width="180px"
        label-position="right"
      >
        <FormItem
          label="确认节点金额（含税）"
          prop="validNodeAmountIncludingTax"
        >
          <InputNumber
            v-model="form.validNodeAmountIncludingTax"
            :min="0"
            :precision="6"
            placeholder="请输入有效节点含税金额"
            style="width: 100%"
          >
            <template #prefix>
              <span>￥</span>
            </template>
            <template #suffix>万元</template>
          </InputNumber>
        </FormItem>

        <FormItem label="节点收/支时间" prop="paymentDate">
          <DatePicker
            v-model="form.paymentDate"
            type="date"
            placeholder="请选择节点收/支时间"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 100%"
            clearable
          />
        </FormItem>
      </Form>
    </div>

    <template #footer>
      <Button @click="dialogVisible = false">取消</Button>
      <Button type="primary" @click="handleConfirm" :loading="loading">
        确定
      </Button>
    </template>
  </Dialog>
</template>

<script lang="ts" setup>
import { cloneDeep } from 'lodash-es'

import { computed, nextTick, reactive, ref, watch } from 'vue'

import { ElMessage, FormInstance, FormRules } from 'element-plus'

import {
  Button,
  DatePicker,
  Dialog,
  Form,
  FormItem,
  InputNumber,
} from '@monorepo/ui'

import { ContractNode, fundsResultApi } from '@/api/contract'

interface Props {
  modelValue: boolean
  nodeData?: ContractNode
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void
  (e: 'success'): void
}

const props = withDefaults(defineProps<Props>(), {})

const emit = defineEmits<Emits>()

const dialogVisible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
})

const ruleFormRef = ref<FormInstance>()

// 表单数据
const baseForm = {
  validNodeAmountIncludingTax: 0,
  paymentDate: '',
}

const form = ref(cloneDeep(baseForm))

// 表单验证规则
const rules = reactive<FormRules>({
  validNodeAmountIncludingTax: [
    {
      required: true,
      message: '请输入节点金额（含税）',
      trigger: ['blur', 'change'],
    },
    {
      type: 'number',
      min: 0.01,
      message: '节点金额（含税）不能小于0.01',
      trigger: ['blur', 'change'],
    },
  ],
  paymentDate: [
    {
      required: true,
      message: '请选择节点收/支时间',
      trigger: ['blur', 'change'],
    },
  ],
})

// 监听弹窗打开，初始化表单数据
watch(
  () => props.modelValue,
  (newValue) => {
    if (newValue) {
      if (props.nodeData) {
        form.value = {
          validNodeAmountIncludingTax:
            props.nodeData.validNodeAmountIncludingTax!,
          paymentDate: props.nodeData.paymentDate!,
        }
      }
      nextTick(() => {
        ruleFormRef.value?.clearValidate()
      })
    }
  },
  { immediate: true }
)

const loading = ref(false)

// 确认操作
const handleConfirm = async () => {
  if (!ruleFormRef.value) return

  try {
    const valid = await ruleFormRef.value.validate()
    if (!valid) return

    loading.value = true

    const { status } = await fundsResultApi(
      props.nodeData!.id!,
      form.value.validNodeAmountIncludingTax,
      form.value.paymentDate
    )
    if (status) {
      ElMessage.success('拨款结果填写成功')
      dialogVisible.value = false
      emit('success')
    }
  } catch (error) {
    console.error('操作失败:', error)
  } finally {
    loading.value = false
  }
}
</script>

<style lang="scss" scoped>
.dialog-body {
  padding: 20px 0;
}
</style>
