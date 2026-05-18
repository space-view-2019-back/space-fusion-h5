<template>
  <el-input-number
    v-model="inputValue"
    v-bind="$attrs"
    :min="min"
    :max="max"
    :formatter="formatter"
    :parser="parser"
    :controls-position="controlsPositionComputed"
    :size="size"
    @change="handleChange"
  >
    <template #prefix>
      <slot name="prefix"></slot>
    </template>
    <template #suffix>
      <slot name="suffix"></slot>
    </template>
  </el-input-number>
</template>

<script lang="ts" setup generic="T extends number | undefined">
import { computed, type PropType } from 'vue'

import { ElInputNumber } from 'element-plus'

const props = defineProps({
  modelValue: {
    type: Number,
    default: undefined,
  },
  min: {
    type: Number,
    default: Number.MIN_SAFE_INTEGER,
  },
  max: {
    type: Number,
    default: Number.MAX_SAFE_INTEGER,
  },
  /** 显式透传，避免仅依赖 $attrs 时未落到 el-input-number */
  formatter: {
    type: Function as PropType<(value: number | string | undefined) => string>,
    default: undefined,
  },
  parser: {
    type: Function as PropType<
      (displayValue: string) => string | number | undefined
    >,
    default: undefined,
  },
  controlsPosition: {
    type: String as () => '' | 'right',
    default: '',
  },
  size: {
    type: String as () => 'large' | 'default' | 'small',
    default: 'default',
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
