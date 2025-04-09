<template>
  <el-radio-group
    v-model="innerValue"
    v-bind="$attrs"
    @change="handleChange"
    :disabled="disabled"
  >
    <slot></slot>
  </el-radio-group>
</template>

<script lang="ts">
import { computed, defineComponent, PropType } from 'vue'

import { ElRadioGroup } from 'element-plus'

// 声明组件接收的属性类型，与 Element Plus 保持一致
export default defineComponent({
  inheritAttrs: false,
  props: {
    modelValue: {
      type: [String, Number, Boolean] as PropType<string | number | boolean>,
      default: '',
    },
    size: {
      type: String as PropType<'large' | 'default' | 'small'>,
      default: 'default',
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    textColor: {
      type: String,
      default: '',
    },
    fill: {
      type: String,
      default: '',
    },
    label: {
      type: [String, Number] as PropType<string | number>,
      default: undefined,
    },
    validateEvent: {
      type: Boolean,
      default: true,
    },
  },
  emits: ['update:modelValue', 'change'],
  setup(props, { emit }) {
    // 计算属性，用于双向绑定
    const innerValue = computed({
      get() {
        return props.modelValue
      },
      set(val) {
        emit('update:modelValue', val)
      },
    })

    // 处理 change 事件
    const handleChange = (val: string | number | boolean | undefined) => {
      emit('change', val)
    }

    return {
      innerValue,
      handleChange,
    }
  },
})
</script>

<style scoped>
/* 如果有自定义样式可以在这里添加 */
</style>
