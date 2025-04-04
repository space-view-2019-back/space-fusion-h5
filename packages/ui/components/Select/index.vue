<template>
  <el-select
    ref="selectRef"
    v-model="selectValue"
    @change="handleChange"
    @visible-change="handleVisibleChange"
    @remove-tag="handleRemoveTag"
    @clear="handleClear"
    @focus="handleFocus"
    @blur="handleBlur"
    :placeholder="props.placeholder"
    :multiple="props.multiple"
    :disabled="props.disabled"
    :value-key="props.valueKey"
    :clearable="props.clearable"
    :tag-type="props.tagType"
    :collapse-tags="props.collapseTags"
    :collapse-tags-tooltip="props.collapseTagsTooltip"
    :multi-line="props.multiLine"
    :max-collapse-tags="props.maxCollapseTags"
    :name="props.name"
    :effect="props.effect"
    :autocomplete="props.autocomplete"
    :popper-class="props.popperClass"
    :popper-append-to-body="props.popperAppendToBody"
    :popper-options="props.popperOptions"
    :automatic-dropdown="props.automaticDropdown"
    :clear-icon="props.clearIcon"
    :filterable="props.filterable"
    :allow-create="props.allowCreate"
    :filter-method="props.filterMethod"
    :remote="props.remote"
    :remote-method="props.remoteMethod"
    :loading="props.loading"
    :loading-text="props.loadingText"
    :fit-input-width="props.fitInputWidth"
    :suffix-icon="props.suffixIcon"
    :suffix-transition="props.suffixTransition"
    v-bind="$attrs"
    :validate-event="props.validateEvent"
    :no-match-text="props.noMatchText"
    :no-data-text="props.noDataText"
    :reserve-keyword="props.reserveKeyword"
    :default-first-option="props.defaultFirstOption"
    :teleported="props.teleported"
  >
    <slot></slot>
    <template #prefix v-if="$slots.prefix">
      <slot name="prefix"></slot>
    </template>
    <template #suffix v-if="$slots.suffix">
      <slot name="suffix"></slot>
    </template>
    <template #empty v-if="$slots.empty">
      <slot name="empty"></slot>
    </template>
    <template #tag="scope" v-if="$slots.tag">
      <slot name="tag" :item="scope"></slot>
    </template>
  </el-select>
</template>

<script lang="ts" setup>
import { Component, computed, ref } from 'vue'

import { ElSelect } from 'element-plus'

// 继承 Element Plus Select 的所有属性
interface Props {
  modelValue?:
    | string
    | number
    | boolean
    | object
    | Array<string | number | boolean | object>
  placeholder?: string
  multiple?: boolean
  disabled?: boolean
  valueKey?: string
  size?: string
  clearable?: boolean
  collapseTags?: boolean
  collapseTagsTooltip?: boolean
  multiLine?: boolean
  maxCollapseTags?: number
  name?: string
  effect?: string
  autocomplete?: string
  popperClass?: string
  popperAppendToBody?: boolean
  popperOptions?: any
  automaticDropdown?: boolean
  clearIcon?: string | Component
  filterable?: boolean
  allowCreate?: boolean
  filterMethod?: Function
  remote?: boolean
  remoteMethod?: Function
  loading?: boolean
  loadingText?: string
  noMatchText?: string
  noDataText?: string
  reserveKeyword?: boolean
  defaultFirstOption?: boolean
  teleported?: boolean
  persistent?: boolean
  fitInputWidth?: boolean
  suffixIcon?: string | Component
  suffixTransition?: boolean
  tagType?: 'primary' | 'success' | 'warning' | 'danger' | 'info'
  validateEvent?: boolean
  placement?: string
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: '请选择',
})

// 定义所有事件
const emit = defineEmits<{
  'update:modelValue': [value: Props['modelValue']]
  change: [value: Props['modelValue'], evt: Event]
  'visible-change': [visible: boolean]
  'remove-tag': [tagValue: Props['modelValue']]
  clear: []
  focus: [evt: FocusEvent]
  blur: [evt: FocusEvent]
}>()

// Select 实例引用
const selectRef = ref<any>()

// 内部值处理
const selectValue = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

// 事件处理器
const handleChange = (value: Props['modelValue'], evt: Event) => {
  emit('change', value, evt)
}

const handleVisibleChange = (visible: boolean) => {
  emit('visible-change', visible)
}

const handleRemoveTag = (value: Props['modelValue']) => {
  emit('remove-tag', value)
}

const handleClear = () => {
  emit('clear')
}

const handleFocus = (evt: FocusEvent) => {
  emit('focus', evt)
}

const handleBlur = (evt: FocusEvent) => {
  emit('blur', evt)
}

// 暴露方法
defineExpose({
  /**
   * 获取 Select 实例
   */
  selectRef,
  /**
   * 使选择器获取焦点
   */
  focus: () => selectRef.value?.focus(),
  /**
   * 使选择器失去焦点
   */
  blur: () => selectRef.value?.blur(),
})
</script>
