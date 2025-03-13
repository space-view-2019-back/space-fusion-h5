<template>
  <el-form-item
    ref="formItemRef"
    v-bind="$attrs"
    :prop="props.prop"
    :label="props.label"
    :label-width="props.labelWidth"
    :required="props.required"
    :error="props.error"
    :for="props.for"
    :inline-message="props.inlineMessage"
    :show-message="props.showMessage"
    :size="sizeComputed"
    :class="[
      {
        'dialog-form-item': props.showType == 'dialog',
        'search-form-item': props.showType == 'search',
      },
    ]"
  >
    <slot></slot>
    <template #label v-if="$slots.label">
      <slot name="label"></slot>
    </template>
    <template #error v-if="$slots.error">
      <slot name="error"></slot>
    </template>
  </el-form-item>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'

import type { FormItemInstance, FormItemProps } from 'element-plus'
import { ElFormItem } from 'element-plus'

// 继承 Element Plus FormItem 的所有属性
interface Props extends Partial<FormItemProps> {
  prop?: string
  label?: string
  labelWidth?: string | number
  required?: any
  rules?: object | object[]
  error?: string
  validateStatus?: '' | 'error' | 'validating' | 'success'
  for?: string
  inlineMessage?: boolean | string
  showMessage?: boolean
  size?: 'large' | 'default' | 'small' | ''

  showType?: 'dialog' | '' | 'search' //  dialog 弹窗表单 |  '' 默认表单 | 'search' 搜索表单
}

const props = defineProps({
  prop: {
    type: String,
    default: '',
  },
  label: {
    type: String,
    default: '',
  },
  labelWidth: {
    type: [String, Number],
    default: '',
  },
  required: {
    type: Boolean,
    default: undefined,
  },
  rules: {
    type: [Object, Array],
    default: () => [],
  },
  error: {
    type: String,
    default: '',
  },
  validateStatus: {
    type: String,
    default: '',
  },
  for: {
    type: String,
    default: '',
  },
  inlineMessage: {
    type: Boolean,
    default: false,
  },
  showMessage: {
    type: Boolean,
    default: true,
  },
  size: {
    type: String as () => 'large' | 'default' | 'small' | '',
    default: '',
  },
  showType: {
    type: String,
    default: '',
  },
})

// 计算属性处理size
const sizeComputed = computed(() => {
  if (
    props.size === 'large' ||
    props.size === 'default' ||
    props.size === 'small' ||
    props.size === ''
  ) {
    return props.size
  }
  return ''
})

// FormItem 实例引用
const formItemRef = ref<FormItemInstance>()

// 暴露方法
defineExpose({
  /**
   * 获取 FormItem 实例
   */
  formItemRef,

  /**
   * 验证表单项
   */
  validate: async (
    trigger: string,
    callback?: (isValid: boolean, invalidFields?: any) => void
  ) => {
    if (!formItemRef.value) return false
    return formItemRef.value.validate(trigger, callback)
  },

  /**
   * 重置表单项
   */
  resetField: () => {
    formItemRef.value?.resetField()
  },

  /**
   * 清理表单项验证信息
   */
  clearValidate: () => {
    formItemRef.value?.clearValidate()
  },
})
</script>

<style lang="scss" scoped>
:deep(.el-form-item__content) {
  align-items: flex-start !important;
  // min-height: 38px !important;
}

.is-required {
  :deep(label.el-form-item__label) {
    &::before {
      display: none;
    }

    &::after {
      display: inline-block;
      margin-left: 10px;
      font-size: 20px;
      line-height: 10px;
      color: #f56c6c;
      content: '*';
      transform: translateY(5px);
    }
  }
}
// 弹窗表单
.dialog-form-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 70px;
  padding-right: 48px;
  border-bottom: 1px solid #25272c;

  :deep(.el-input__wrapper),
  :deep(.el-select) {
    background-color: #1c1e23;
  }

  :deep(.el-input__inner),
  :deep(.el-select__wrapper),
  :deep(.el-select__input-wrapper),
  :deep(.el-select__input),
  :deep(.el-switch) {
    height: 38px;
  }

  :deep(label) {
    position: relative;
    display: flex;
    align-items: center;
  }

  // 上传文件
  &.upload-file {
    height: auto;
  }
}

// 搜索表单
.search-form-item {
  :deep(.el-form-item__label-wrap) {
    min-width: 50px;
    margin-right: 0 !important;
    background-color: #fff;
    // 右边圆角
    border-top-left-radius: 4px;
    border-bottom-left-radius: 4px;

    label {
      display: inline-block;
      width: 100% !important;
      height: 100%;
      padding: 6px;
      font-size: var(--text-12);
      line-height: var(--text-14);
      color: #000;
      text-align: center;
    }
  }

  // 下拉选择框
  :deep(.el-select__wrapper) {
    height: 28px;
    min-height: 20px;
    background-color: #2e3033;
    border-top-left-radius: 0 !important;
    border-bottom-left-radius: 0 !important;
    box-shadow: none !important;

    .el-select__selected-item {
      span {
        font-size: var(--text-12);
      }
    }
  }

  // 输入框
  :deep(.el-input__wrapper) {
    border-top-left-radius: 0 !important;
    border-bottom-left-radius: 0 !important;

    input {
      height: 26px;
      font-size: var(--text-12);
    }
  }

  // 日期选择器
  :deep(.el-date-editor--date) {
    height: 26px;
    font-size: var(--text-12);
  }
}
</style>
