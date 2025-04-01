<template>
  <el-checkbox
    v-bind="$attrs"
    :model-value="modelValue"
    :label="label"
    @update:model-value="$emit('update:modelValue', $event)"
    @change="$emit('change', $event)"
  >
    <slot>{{ label }}</slot>
  </el-checkbox>
</template>

<script lang="ts">
import { defineComponent } from 'vue'

import { ElCheckbox } from 'element-plus'

export default defineComponent({
  name: 'CustomCheckbox',
  components: { ElCheckbox },
  inheritAttrs: false,
  props: {
    modelValue: {
      type: Boolean,
      default: false,
    },
    label: {
      type: [String, Number, Boolean],
      default: '',
    },
  },
  emits: ['update:modelValue', 'change'],
})
</script>
