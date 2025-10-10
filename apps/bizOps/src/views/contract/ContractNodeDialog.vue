<template>
  <Dialog
    v-model:visible="dialogVisible"
    :title="getTitle"
    width="600px"
    :destroy-on-close="true"
  >
    <div class="dialog-body">
      <Form
        ref="ruleFormRef"
        :model="form"
        :rules="rules"
        label-width="140px"
        label-position="right"
      >
        <FormItem label="节点名称" prop="nodeName">
          <Input
            v-model="form.nodeName"
            placeholder="请输入节点名称"
            clearable
          />
        </FormItem>

        <FormItem label="计划日期" prop="plannedDate">
          <DatePicker
            v-model="form.plannedDate"
            type="date"
            placeholder="请选择计划日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </FormItem>

        <FormItem label="节点含税金额" prop="nodeAmountIncludingTax">
          <InputNumber
            v-model="form.nodeAmountIncludingTax"
            :min="0"
            :precision="2"
            placeholder="请输入节点含税金额"
            style="width: 100%"
          />
        </FormItem>

        <FormItem label="实际完成日期" prop="actualCompletionDate">
          <DatePicker
            v-model="form.actualCompletionDate"
            type="date"
            placeholder="请选择实际完成日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 100%"
            clearable
          />
        </FormItem>

        <FormItem label="完成节点发票" prop="completeNodeInvoice">
          <Checkbox v-model="form.completeNodeInvoice">
            是否完成节点发票
          </Checkbox>
        </FormItem>

        <FormItem label="有效节点含税金额" prop="validNodeAmountIncludingTax">
          <InputNumber
            v-model="form.validNodeAmountIncludingTax"
            :min="0"
            :precision="2"
            placeholder="请输入有效节点含税金额"
            style="width: 100%"
          />
        </FormItem>

        <FormItem label="付款日期" prop="paymentDate">
          <DatePicker
            v-model="form.paymentDate"
            type="date"
            placeholder="请选择付款日期"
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
  Checkbox,
  DatePicker,
  Dialog,
  Form,
  FormItem,
  Input,
  InputNumber,
} from '@monorepo/ui'

import {
  ContractNode,
  ContractNodeCreateRequest,
  ContractNodeUpdateRequest,
  createContractNodeApi,
  updateContractNodeApi,
} from '@/api/contract'

interface Props {
  modelValue: boolean
  contractId?: string
  nodeData?: ContractNode
  mode?: 'create' | 'edit'
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void
  (e: 'success'): void
}

const props = withDefaults(defineProps<Props>(), {
  mode: 'create',
})

const emit = defineEmits<Emits>()

const dialogVisible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
})

const getTitle = computed(() => {
  return props.mode === 'create' ? '新增合同节点' : '编辑合同节点'
})

const ruleFormRef = ref<FormInstance>()

// 表单数据
const baseForm: ContractNode = {
  nodeName: '',
  plannedDate: '',
  nodeAmountIncludingTax: 0,
  actualCompletionDate: '',
  completeNodeInvoice: false,
  validNodeAmountIncludingTax: 0,
  paymentDate: '',
}

const form = ref<ContractNode>(cloneDeep(baseForm))

// 表单验证规则
const rules = reactive<FormRules>({
  nodeName: [
    {
      required: true,
      message: '请输入节点名称',
      trigger: ['blur', 'change'],
    },
  ],
  plannedDate: [
    {
      required: true,
      message: '请选择计划日期',
      trigger: ['blur', 'change'],
    },
  ],
  nodeAmountIncludingTax: [
    {
      required: true,
      message: '请输入节点含税金额',
      trigger: ['blur', 'change'],
    },
    {
      type: 'number',
      min: 0,
      message: '节点含税金额不能小于0',
      trigger: ['blur', 'change'],
    },
  ],
})

// 监听弹窗打开，初始化表单数据
watch(
  () => props.modelValue,
  (newValue) => {
    if (newValue) {
      if (props.mode === 'edit' && props.nodeData) {
        form.value = cloneDeep(props.nodeData)
      } else {
        form.value = cloneDeep(baseForm)
        if (props.contractId) {
          form.value.contractId = props.contractId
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

    if (props.mode === 'create') {
      if (!props.contractId) {
        ElMessage.error('合同ID不能为空')
        return
      }

      const createData: ContractNodeCreateRequest = {
        contractId: props.contractId,
        nodeName: form.value.nodeName,
        plannedDate: form.value.plannedDate,
        nodeAmountIncludingTax: form.value.nodeAmountIncludingTax,
        actualCompletionDate: form.value.actualCompletionDate,
        completeNodeInvoice: form.value.completeNodeInvoice,
        validNodeAmountIncludingTax: form.value.validNodeAmountIncludingTax,
        paymentDate: form.value.paymentDate,
      }

      const { status } = await createContractNodeApi(createData)
      if (status) {
        ElMessage.success('新增节点成功')
        dialogVisible.value = false
        emit('success')
      }
    } else {
      if (!form.value.id) {
        ElMessage.error('节点ID不能为空')
        return
      }

      const updateData: ContractNodeUpdateRequest = {
        id: form.value.id,
        contractId: form.value.contractId!,
        nodeName: form.value.nodeName,
        plannedDate: form.value.plannedDate,
        nodeAmountIncludingTax: form.value.nodeAmountIncludingTax,
        actualCompletionDate: form.value.actualCompletionDate,
        completeNodeInvoice: form.value.completeNodeInvoice,
        validNodeAmountIncludingTax: form.value.validNodeAmountIncludingTax,
        paymentDate: form.value.paymentDate,
      }

      const { status } = await updateContractNodeApi(updateData)
      if (status) {
        ElMessage.success('编辑节点成功')
        dialogVisible.value = false
        emit('success')
      }
    }
  } catch (error) {
    console.error('操作失败:', error)
    ElMessage.error('操作失败，请重试')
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
