<template>
  <el-radio-button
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
  </el-radio-button>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue'

import { ElRadioButton } from 'element-plus'

export default defineComponent({
  inheritAttrs: false,
  props: {
    modelValue: {
      type: [String, Number, Boolean] as PropType<string | number | boolean>,
      default: '',
    },
    label: {
      type: [String, Number, Boolean] as PropType<string | number | boolean>,
      required: false,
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

<style scoped>
/* 如果有自定义样式可以在这里添加 */
</style>
