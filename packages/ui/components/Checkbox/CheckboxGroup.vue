<template>
  <el-checkbox-group
    v-bind="$attrs"
    :model-value="modelValue"
    @update:model-value="$emit('update:modelValue', $event)"
    @change="$emit('change', $event)"
  >
    <slot></slot>
  </el-checkbox-group>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue'

import { ElCheckboxGroup } from 'element-plus'

export default defineComponent({
  name: 'CustomCheckboxGroup',
  components: { ElCheckboxGroup },
  inheritAttrs: false,
  props: {
    modelValue: {
      type: [String, Number, Array] as PropType<string[] | number[]>,
      default: [],
    },
  },
  emits: ['update:modelValue', 'change'],
})
</script>
