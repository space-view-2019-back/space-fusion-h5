<template>
  <div class="h-full px-[20px]">
    <Form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="200px"
      label-position="left"
      v-auto-animate
      :autoItemWidth="true"
      require-asterisk-position="left"
      class="h-full"
      :scrollToError="true"
      :scroll-into-view-options="{
        block: 'center',
        behavior: 'smooth',
      }"
    >
      <CustomFormItem
        v-model="form.status"
        showType="dialog"
        prop="status"
        form-type="radio"
        label="确认结果"
        :options="[
          {
            label: '确定',
            value: '2',
          },
          {
            label: '有异议',
            value: '8',
          },
        ]"
        placeholder="请选择确认结果"
        :isMobile="app.isMobile"
        filterable
        required
        :clearable="false"
        :showSelectBorder="true"
      />
    </Form>
  </div>
</template>

<script setup lang="ts">
import { submitConfirmApi } from '@oa/api/kpiInd'
import { useAppStore, useKpiIndStore, useUserStore } from '@oa/store'

import { defineExpose, ref } from 'vue'

import { ElMessage, type FormInstance } from 'element-plus'

import {
  BaseDialog,
  Button,
  ConfirmDialog,
  CustomFormItem,
  Dialog,
  Form,
  InputNumber,
  Tag,
  UploadList,
} from '@monorepo/ui'

const props = defineProps<{
  dataId: string
}>()

const app = useAppStore()

const form = ref({
  status: '' as '2' | '8',
})

const rules = ref({
  status: [{ required: true, message: '请选择确认结果', trigger: 'blur' }],
})

const formRef = ref<FormInstance>()

const handleSubmit = async (fun?: () => void) => {
  formRef.value?.validate(async (valid: any) => {
    if (valid) {
      const res = await submitConfirmApi({
        id: props.dataId,
        ...form.value,
      })
      if (res.status) {
        ElMessage.success('提交成功')
        fun?.()
      }
    }
  })
}

defineExpose({
  handleSubmit,
})
</script>

<style scoped lang="scss"></style>
