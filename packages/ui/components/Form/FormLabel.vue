<template>
  <div
    v-bind="$attrs"
    :class="[
      {
        'picker-label': label,
      },
      pickerLabelClass,
    ]"
  >
    <div class="picker-label-text" :class="pickerLabelTextClass" v-if="label">
      {{ label }}
    </div>
    <slot v-bind="$attrs"></slot>
  </div>
</template>

<script lang="ts" setup>
import type { DatePickerProps } from 'element-plus'

type Props = Partial<DatePickerProps> & {
  label?: string
  pickerLabelClass?: string
  pickerLabelTextClass?: string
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
    justify-content: center;
    color: var(--el-text-color-placeholder);
    background-color: var(--form-label);
    border-top-left-radius: 4px;
    border-bottom-left-radius: 4px;
    border: 1px solid var(--form-border);
    border-right: none;
    // 禁止换行
    white-space: nowrap;
  }

  :deep(.el-date-editor) {
    box-sizing: border-box !important;
  }

  :deep(.el-input__wrapper) {
    background: var(--fill-base) !important;
  }

  :deep(.el-input__wrapper),
  :deep(.el-select__wrapper) {
    box-shadow: none !important;
    background-color: var(--fill-base);
    height: 100%;
    border-top-left-radius: 0px;
    border-bottom-left-radius: 0px;
    border: 1px solid var(--form-border);
  }
}
</style>
