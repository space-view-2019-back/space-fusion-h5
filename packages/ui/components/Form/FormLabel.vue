<template>
  <div
    :class="[
      {
        'picker-label': label,
      },
      pickerLabelClass,
    ]"
  >
    <div class="picker-label-text" v-if="label">{{ label }}</div>
    <slot v-bind="$attrs"></slot>
  </div>
</template>

<script lang="ts" setup>
import { defineOptions } from 'vue'

import type { DatePickerProps } from 'element-plus'

type Props = Partial<DatePickerProps> & {
  label?: string
  pickerLabelClass?: string
}

// 禁用根元素自动继承属性
defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<Props>(), {})
</script>

<style lang="scss" scoped>
.picker-label {
  display: flex;
  align-items: stretch;
  justify-content: center;
  border-radius: 4px;

  .picker-label-text {
    display: flex;
    align-items: center;
    padding: 0 6px;
    text-align: center;
    color: var(--el-text-color-placeholder);
    background-color: var(--form-label);
    border-top-left-radius: 4px;
    border-bottom-left-radius: 4px;
    border: 1px solid var(--form-border);
    border-right: none;
    font-size: var(--text-14);
    // 禁止换行
    white-space: nowrap;
  }

  :deep(.el-date-editor) {
    box-sizing: border-box !important;
  }

  :deep(.el-input__wrapper) {
    background: var(--fill-blank) !important;
  }

  :deep(.el-input__wrapper),
  :deep(.el-select__wrapper) {
    height: var(--el-component-size);
    box-shadow: none !important;
    // background-color: var(--fill-base);
    border-top-left-radius: 0px;
    border-bottom-left-radius: 0px;
    border: 1px solid var(--form-border);
  }
}
</style>
