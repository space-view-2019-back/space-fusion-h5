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
        v-model="form.reviewType"
        showType="dialog"
        prop="reviewType"
        form-type="radio"
        label="复核类型"
        :options="[
          {
            label: '直接确认',
            value: '0',
          },
          {
            label: '修改评级',
            value: '1',
          },
        ]"
        placeholder="请选择复核类型"
        :isMobile="app.isMobile"
        filterable
        required
        :clearable="false"
        :showSelectBorder="true"
      />

      <CustomFormItem
        v-if="form.reviewType == '1'"
        v-model="form.reviewLevel"
        showType="dialog"
        prop="reviewLevel"
        form-type="radio"
        label="复核类型"
        :options="options"
        placeholder="请选择复核类型"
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
import { submitBatchReviewApi, submitReviewApi } from '@oa/api/kpiInd'
import { useAppStore, useKpiIndStore, useUserStore } from '@oa/store'

import { computed, defineExpose, ref } from 'vue'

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
  dataId?: string
  scoreStandard: any[]
  dataIdList?: string[]
}>()

const app = useAppStore()

const form = ref({
  reviewType: '0' as '0' | '1',
  reviewLevel: '',
})

const options = computed(() => {
  return props.scoreStandard.map((item) => {
    return {
      label: `${item.gradeName}（${item.minScore}-${item.maxScore}）`,
      value: item.gradeName,
    }
  })
})

const rules = ref({
  reviewType: [{ required: true, message: '请选择复核类型', trigger: 'blur' }],
  reviewLevel: [{ required: true, message: '请选择复核等级', trigger: 'blur' }],
})

const formRef = ref<FormInstance>()

const handleSubmit = async (fun?: () => void) => {
  formRef.value?.validate(async (valid: any) => {
    if (valid) {
      // 单个复核
      if (props.dataId) {
        const res = await submitReviewApi({
          id: props.dataId,
          ...form.value,
        })
        if (res.status) {
          ElMessage.success('复核成功')
          fun?.()
        }
        return
      }

      // 批量复核
      if (props.dataIdList) {
        const res = await submitBatchReviewApi({
          idList: props.dataIdList,
          ...form.value,
        })

        if (res.status) {
          if (res.info && typeof res.info == 'string') {
            ElMessage.warning(res.info)
          } else {
            ElMessage.success('批量复核成功')
          }
          fun?.()
        }
      }
    }
  })
}

defineExpose({
  handleSubmit,
})
</script>

<style scoped lang="scss"></style>
