<template>
  <el-input-number
    v-model="inputValue"
    v-bind="$attrs"
    :min="min"
    :max="max"
    :controls-position="controlsPositionComputed"
    :size="size"
    @change="handleChange"
  />
</template>

<script lang="ts" setup generic="T extends number | undefined">
import { computed } from 'vue'

import { ElInputNumber } from 'element-plus'

const props = defineProps({
  modelValue: {
    type: Number,
    default: undefined,
  },
  min: {
    type: Number,
    default: 1,
  },
  max: {
    type: Number,
    default: 3000,
  },
  controlsPosition: {
    type: String as () => 'right' | '',
    default: 'right',
  },
  size: {
    type: String as () => 'large' | 'default' | 'small',
    default: 'large',
  },
})

const emit = defineEmits(['update:modelValue', 'change'])

const inputValue = computed({
  get: () => props.modelValue,
  set: (value: T) => emit('update:modelValue', value),
})

// 计算属性处理controlsPosition
const controlsPositionComputed = computed(() => {
  if (props.controlsPosition === 'right') {
    return props.controlsPosition
  }
  return ''
})

const handleChange = (cur: number | undefined, prev: number | undefined) => {
  emit('change', cur, prev)
}
</script>
