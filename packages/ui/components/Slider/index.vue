<template>
  <el-slider
    v-bind="$attrs"
    v-model="model"
    @change="handleChange"
    @input="handleInput"
    ref="sliderRef"
  >
    <template v-if="$slots.marker" #marker="scope">
      <slot name="marker" v-bind="scope"></slot>
    </template>
    <template v-if="$slots.button" #button="scope">
      <slot name="button" v-bind="scope"></slot>
    </template>
    <template v-if="$slots.default">
      <slot></slot>
    </template>
  </el-slider>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'

import { ElSlider } from 'element-plus'
import type { SliderInstance, SliderProps } from 'element-plus'

interface Props extends Omit<SliderProps, 'modelValue'> {
  modelValue?: number | number[]
}

defineOptions({
  name: 'CustomSlider',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<Props>(), {
  modelValue: 0,
})

const emits = defineEmits<{
  (e: 'update:modelValue', value: number | number[]): void
  (e: 'change', value: number | number[]): void
  (e: 'input', value: number | number[]): void
}>()

const sliderRef = ref<SliderInstance>()

const model = computed({
  get() {
    return props.modelValue
  },
  set(val: number | number[]) {
    emits('update:modelValue', val)
  },
})

const handleChange = (val: number | number[]) => {
  emits('change', val)
}

const handleInput = (val: number | number[]) => {
  emits('input', val)
}

defineExpose({
  /**
   * @description current value of slider
   */
  sliderValue: computed(() => model.value),
  /**
   * @description get slider instance
   */
  sliderInstance: computed(() => sliderRef.value),
})
</script>
