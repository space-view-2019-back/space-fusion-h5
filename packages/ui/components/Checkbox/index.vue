<template>
  <el-checkbox
    v-bind="$attrs"
    v-model="model"
    :indeterminate="indeterminate"
    :label="props.label"
    @change="handleChange"
  >
    <template v-if="$slots.default">
      <slot></slot>
    </template>
  </el-checkbox>
</template>

<script lang="ts" setup>
import { computed } from 'vue'

import { ElCheckbox } from 'element-plus'
import type { CheckboxProps } from 'element-plus'

interface Props extends Omit<CheckboxProps, 'modelValue'> {
  modelValue?: boolean
  label?: string | number | boolean
}

defineOptions({
  inheritAttrs: false,
})

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  label: '',
})

const emits = defineEmits<{
  (e: 'update:modelValue', value: string | number | boolean): void
  (e: 'change', value: string | number | boolean): void
}>()

const model = computed({
  get() {
    return props.modelValue
  },
  set(val: string | number | boolean) {
    emits('update:modelValue', val)
  },
})

const handleChange = (val: string | number | boolean) => {
  emits('change', val)
}
</script>
