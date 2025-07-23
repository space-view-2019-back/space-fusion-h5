<!-- Radio.vue -->
<template>
  <label
    class="inline-flex cursor-pointer items-center"
    :class="{ 'cursor-not-allowed opacity-50': disabled }"
  >
    <div
      class="relative h-[12px] w-[12px] rounded-full border transition-colors duration-200"
      :class="{
        'border-[#a9dfd8]': modelValue && !disabled,
        'border-gray-300': !modelValue || disabled,
      }"
      @click="toggleRadio"
    >
      <div
        v-if="modelValue"
        class="absolute top-1/2 left-1/2 h-[6px] w-[6px] -translate-x-1/2 -translate-y-1/2 transform rounded-full transition-colors duration-200"
        :style="{
          backgroundColor: disabled ? '#cccccc' : '#a9dfd8',
        }"
      ></div>
    </div>
    <span
      v-if="$slots.default"
      class="ml-2"
      :class="{ 'text-gray-500': disabled }"
    >
      <slot></slot>
    </span>
  </label>
</template>

<script setup>
import { defineEmits, defineProps } from 'vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:modelValue', 'change'])

const toggleRadio = () => {
  if (!props.disabled) {
    emit('update:modelValue', true)
    emit('change', true)
  }
}
</script>
