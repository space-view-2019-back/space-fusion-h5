<template>
  <el-form
    ref="formRef"
    v-bind="$attrs"
    :model="props.model"
    :rules="props.rules"
    @submit="handleSubmit"
    :label-width="props.labelWidth"
    :label-position="props.labelPosition"
    :inline="props.inline"
  >
    <template #default>
      <slot></slot>
    </template>
  </el-form>
</template>

<script lang="ts" setup>
import { ref } from 'vue'

import type { FormInstance, FormProps, FormRules } from 'element-plus'
import { ElForm } from 'element-plus'

interface Props extends Partial<FormProps> {
  // 必须的属性单独声明，其他可选属性通过 Partial<FormProps> 继承
  model?: Record<string, any>
  rules?: FormRules
  labelWidth?: string | number // 添加此行
  labelPosition?: 'left' | 'right'
  inline?: boolean
}

const props = defineProps<Props>()

// 定义所有事件
const emit = defineEmits<{
  submit: [evt: Event]
  validate: [prop: string | string[], isValid: boolean, message: string]
}>()

// Form 实例引用
const formRef = ref<FormInstance>()

// 事件处理
const handleSubmit = (evt: Event) => {
  evt.preventDefault()
  emit('submit', evt)
}

// 暴露方法
defineExpose({
  /**
   * 获取 Form 实例
   */
  formRef,

  /**
   * 对整个表单进行验证
   */
  validate: async (
    callback?: (isValid: boolean, invalidFields?: any) => void
  ) => {
    if (!formRef.value) return false
    return formRef.value.validate(callback)
  },

  /**
   * 对部分表单字段进行验证
   */
  validateField: (
    props?: string | string[],
    callback?: (isValid: boolean, invalidFields?: any) => void
  ) => {
    return formRef.value?.validateField(props, callback)
  },

  /**
   * 重置表单
   */
  resetFields: (props?: string[]) => {
    formRef.value?.resetFields(props)
  },

  /**
   * 清理表单验证信息
   */
  clearValidate: (props?: string | string[]) => {
    formRef.value?.clearValidate(props)
  },

  /**
   * 滚动到指定字段
   */
  scrollToField: (prop: string) => {
    formRef.value?.scrollToField(prop)
  },
})
</script>
