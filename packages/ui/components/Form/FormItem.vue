<template>
  <el-form-item
    ref="formItemRef"
    v-bind="$attrs"
    :prop="props.prop"
    :label="props.label"
    :label-width="props.labelWidth"
    :required="props.required"
    :rules="props.rules"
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

import type { FormItemInstance, FormItemRule } from 'element-plus'
import { ElFormItem } from 'element-plus'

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
    type: [Object, Array] as unknown as () => FormItemRule | FormItemRule[],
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

// 弹窗表单
.dialog-form-item {
  position: relative;
  padding-top: 12px;
  margin-bottom: 24px;
  &:last-child {
    margin-bottom: 0;
    &:after {
      display: none;
    }
  }
  &:after {
    content: '';
    position: absolute;
    bottom: -18px;
    left: 0;
    width: 100%;
    border-bottom: 1px solid var(--border-dark);
  }

  :deep(.el-form-item__label) {
    position: relative;

    &::before {
      position: absolute;
      top: 50%;
      left: -10px;
      transform: translateY(-50%);
      font-size: var(--text-12);
    }
  }

  :deep(.el-form-item__error) {
    width: 50%;
    margin-left: 50%;
    max-width: calc(1 / 2 * 100%);
  }

  &.use-required.is-required {
    :deep(.el-form-item__label) {
      height: auto !important;

      &::before {
        display: none;
      }

      .label {
        position: relative;
        &::before {
          position: absolute;
          color: var(--el-color-danger);
          content: '*';
          margin-right: 4px;
          top: 50%;
          left: -10px;
          transform: translateY(-50%);
          font-size: var(--text-12);
        }
      }
    }
  }

  &.use-label {
    :deep(.el-form-item__label) {
      height: auto !important;
    }
  }
}

// 搜索表单
.search-form-item {
  :deep(.el-form-item__label-wrap) {
    min-width: 50px;
    margin-right: 0 !important;
    // background-color: #fff;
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
      // color: #000;
      text-align: center;
    }
  }

  // 下拉选择框
  :deep(.el-select__wrapper) {
    // height: 28px;
    min-height: 20px;
    // background-color: #2e3033;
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
