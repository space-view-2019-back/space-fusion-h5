<template>
  <el-time-picker
    v-model="value1"
    placeholder="Arbitrary time"
    v-bind="$attrs"
    :model-value="modelValue"
    @update:model-value="$emit('update:modelValue', $event)"
  />
</template>

<script setup lang="ts">
import { defineEmits, onMounted, ref, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    modelValue: string
  }>(),
  {
    modelValue: '',
  }
)

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
  (e: 'update:modelValue', modelValue: any): void
}>()

watch([() => props.modelValue], () => {
  emit('update:modelValue', props.modelValue)
})
</script>

<style scoped lang="scss"></style>
