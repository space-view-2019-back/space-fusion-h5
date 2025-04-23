<template>
  <el-radio
    v-bind="$attrs"
    :modelValue="modelValue"
    :label="label"
    :disabled="disabled"
    :size="size"
    :border="border"
    :name="name"
    @update:model-value="updateValue"
    @change="handleChange"
  >
    <slot></slot>
  </el-radio>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue'

import { ElRadio } from 'element-plus'

export default defineComponent({
  inheritAttrs: false,
  props: {
    modelValue: {
      type: [String, Number, Boolean] as PropType<string | number | boolean>,
      default: '',
    },
    label: {
      type: [String, Number, Boolean] as PropType<string | number | boolean>,
      required: true,
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    size: {
      type: String as PropType<'large' | 'default' | 'small'>,
      default: '',
    },
    border: {
      type: Boolean,
      default: false,
    },
    name: {
      type: String,
      default: '',
    },
  },
  emits: ['update:modelValue', 'change'],
  setup(_, { emit }) {
    // 处理值的更新
    const updateValue = (val: string | number | boolean | undefined) => {
      emit('update:modelValue', val)
    }

    // 处理 change 事件
    const handleChange = (val: string | number | boolean | undefined) => {
      emit('change', val)
    }

    return {
      updateValue,
      handleChange,
    }
  },
})
</script>

<style lang="scss">
/* 如果有自定义样式可以在这里添加 */
.el-radio.is-checked.is-disabled {
  opacity: 0.8;
  border-color: var(--primary-color) !important;

  .el-radio__label {
    color: var(--primary-color) !important;
  }
  .el-radio__inner {
    background-color: var(--primary-color);

    &::after {
      background-color: var(--fill-base);
    }
  }
}
</style>
