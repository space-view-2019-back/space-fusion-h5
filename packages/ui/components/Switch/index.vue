<template>
  <el-switch
    v-bind="$attrs"
    v-model="model"
    :disabled="disabled"
    :width="width"
    :active-icon-class="activeIconClass"
    :inactive-icon-class="inactiveIconClass"
    :active-text="activeText"
    :inactive-text="inactiveText"
    :active-color="activeColor"
    :inactive-color="inactiveColor"
    :active-value="activeValue"
    :inactive-value="inactiveValue"
    :name="name"
    :loading="loading"
    :validate-event="validateEvent"
    @change="handleChange"
    @input="handleInput"
  />
</template>

<script lang="ts" setup>
import { computed } from 'vue'

import { ElSwitch } from 'element-plus'

// 显式声明所有支持的 props
interface Props {
  modelValue?: boolean | string | number
  disabled?: boolean
  width?: number
  activeIconClass?: string
  inactiveIconClass?: string
  activeText?: string
  inactiveText?: string
  activeColor?: string
  inactiveColor?: string
  activeValue?: string | number | boolean
  inactiveValue?: string | number | boolean
  name?: string
  validateEvent?: boolean
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  disabled: false,
  validateEvent: true,
  activeValue: true,
  inactiveValue: false,
})

// 显式声明所有事件
const emits = defineEmits<{
  (e: 'update:modelValue', value: boolean | string | number): void
  (e: 'change', value: boolean | string | number): void
  (e: 'input', value: boolean | string | number): void
}>()

// 计算属性实现 v-model 双向绑定
const model = computed({
  get: () => props.modelValue,
  set: (val) => emits('update:modelValue', val),
})

// 事件处理
const handleChange = (val: boolean | string | number) => {
  emits('change', val)
}

const handleInput = (val: boolean | string | number) => {
  emits('input', val)
}
</script>
