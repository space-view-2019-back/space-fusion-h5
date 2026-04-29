<template>
  <div
    class="flex h-[48px] w-full flex-nowrap items-center overflow-x-scroll rounded-tl-[8px] rounded-tr-[8px] border-b border-(--border-dark) bg-(--bg-page) px-[10px] pt-[10px] pb-[8px]"
  >
    <Checkbox
      v-if="options.length"
      v-model="checkAll"
      label="全选"
      :indeterminate="isIndeterminate"
      size="large"
      @change="changeAll"
    />

    <!-- 组内必须用原生 el-checkbox：@monorepo/ui 的 Checkbox 写死 model-value，会破坏 group -->
    <ElCheckboxGroup
      :model-value="modelValue"
      class="checkbox-group-wrapper flex w-full flex-nowrap overflow-x-scroll px-[20px]"
      @update:model-value="handleCheckedChange"
    >
      <ElCheckbox
        v-for="value in options"
        :key="value.value"
        :label="value.value"
      >
        {{ value.label }}
      </ElCheckbox>
    </ElCheckboxGroup>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

import { Checkbox } from '@monorepo/ui'
import { ElCheckbox, ElCheckboxGroup } from 'element-plus'

import {
  type SatelliteOption,
  useSatelliteSelectBar,
} from '../hooks/useSatelliteSelectBar'

defineOptions({
  name: 'SatelliteSelectBar',
})

const props = defineProps<{
  options: SatelliteOption[]
  modelValue: string[]
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: string[]): void
}>()

const optionsRef = computed(() => props.options || [])
const modelRef = computed(() => props.modelValue || [])

const { checkAll, isIndeterminate, changeAll, handleCheckedChange } =
  useSatelliteSelectBar({
    options: optionsRef,
    model: modelRef,
    emit,
  })
</script>
