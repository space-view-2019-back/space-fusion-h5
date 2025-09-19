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
    :scroll-to-error="props.scrollToError"
    :scroll-into-view-options="props.scrollIntoViewOptions"
    :class="[{ 'mobile-form': isMobile && autoItemWidth }]"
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

import { isMobileDevice } from '@monorepo/utils'

interface Props extends Partial<FormProps> {
  // 必须的属性单独声明，其他可选属性通过 Partial<FormProps> 继承
  model?: Record<string, any>
  rules?: FormRules
  labelWidth?: string | number // 添加此行
  labelPosition?: 'left' | 'right' | 'top'
  inline?: boolean
  autoItemWidth?: boolean
  scrollToError?: boolean
  scrollIntoViewOptions?: {
    block?: 'start' | 'center' | 'end'
    behavior?: 'auto' | 'smooth'
  }
}

const isMobile = ref(isMobileDevice())
window.addEventListener('resize', () => {
  isMobile.value = isMobileDevice()
})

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

<style lang="scss">
/* 移动端适配 */
@media screen and (max-width: 768px) {
  .mobile-form {
    flex-direction: column; /* 垂直排列 */
    margin-bottom: 12px !important;
    .el-form-item {
      flex-direction: column; /* 垂直排列 */
      margin-bottom: 12px !important;
    }
    .el-form-item__label {
      text-align: left !important;
      width: 100% !important;
      padding: 0 0 8px 0 !important;
    }

    .el-form-item__content {
      width: 100% !important;
      margin-left: 0 !important;
      max-width: 100%;
      & > div {
        width: 100% !important;
        margin: 0 !important;
        max-width: 100%;
        flex: 1;
      }

      // input适配
      .el-input__wrapper {
        width: 100% !important;
      }

      // el-cascader 适配
      .el-cascader,
      .el-input-number,
      .el-select {
        width: 100% !important;
        max-width: 100%;
        flex: 1;
      }
    }

    .el-input,
    .el-select {
      width: 100% !important;
      flex: 1;
    }

    .el-form-item__label {
      transition: all 0.3s;
    }
  }
}
</style>
