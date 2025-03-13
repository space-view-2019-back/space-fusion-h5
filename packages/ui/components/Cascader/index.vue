<template>
  <el-cascader
    :model-value="modelValue"
    v-bind="$attrs"
    :options="options"
    :props="cascaderProps"
    :size="size"
    :placeholder="placeholder"
    :disabled="disabled"
    :clearable="clearable"
    :show-all-levels="showAllLevels"
    :collapse-tags="collapseTags"
    :collapse-tags-tooltip="collapseTagsTooltip"
    :separator="separator"
    :filterable="filterable"
    :filter-method="filterMethod"
    :debounce="debounce"
    :popper-class="popperClass"
    :before-filter="beforeFilter"
    :teleported="teleported"
    :tag-type="tagType"
    :validate-event="validateEvent"
    @update:model-value="
      (val: CascaderValue | CascaderValue[]) => emit('update:modelValue', val)
    "
    @change="handleChange"
    @expand-change="handleExpandChange"
    @blur="handleBlur"
    @focus="handleFocus"
    @visible-change="handleVisibleChange"
    @remove-tag="handleRemoveTag"
  >
    <template v-if="$slots.default" #default="scope">
      <slot v-bind="scope"></slot>
    </template>
    <template v-if="$slots.empty" #empty>
      <slot name="empty"></slot>
    </template>
  </el-cascader>
</template>

<script lang="ts" setup>
import { computed } from 'vue'

import type {
  CascaderNode,
  CascaderNodePathValue,
  CascaderNodeValue,
  CascaderOption,
  CascaderValue,
  CascaderProps as ElCascaderProps,
} from 'element-plus'
import { ElCascader } from 'element-plus'

// 定义Props类型
interface Props {
  // 基础属性
  modelValue?: CascaderValue
  options?: Array<CascaderOption | any>
  props?: Partial<ElCascaderProps>
  size?: 'large' | 'default' | 'small'
  placeholder?: string
  disabled?: boolean
  clearable?: boolean
  showAllLevels?: boolean
  collapseTags?: boolean
  collapseTagsTooltip?: boolean
  separator?: string
  filterable?: boolean
  filterMethod?: (node: CascaderNode, keyword: string) => boolean
  debounce?: number
  beforeFilter?: (value: string) => boolean | Promise<any>
  popperClass?: string
  teleported?: boolean
  tagType?: 'success' | 'info' | 'warning' | 'danger'
  validateEvent?: boolean
  multiple?: boolean
}

// 定义Emits类型
type Emits = {
  (e: 'update:modelValue', value: CascaderValue | CascaderValue[]): void
  (e: 'change', value: CascaderValue | CascaderValue[]): void
  (e: 'expand-change', value: CascaderValue): void
  (e: 'blur', event: FocusEvent): void
  (e: 'focus', event: FocusEvent): void
  (e: 'visible-change', value: boolean): void
  (e: 'remove-tag', value: CascaderNodePathValue | CascaderNodeValue): void
}

// 定义Props默认值
const props = withDefaults(defineProps<Props>(), {
  options: () => [],
  placeholder: '请选择',
  disabled: false,
  clearable: false,
  showAllLevels: true,
  collapseTags: false,
  collapseTagsTooltip: false,
  separator: '/',
  filterable: false,
  debounce: 300,
  beforeFilter: () => true,
  popperClass: '',
  teleported: true,
  tagType: 'info',
  validateEvent: true,
  multiple: false,
})

// 定义emits
const emit = defineEmits<Emits>()

// 处理cascader的props配置
const cascaderProps = computed(() => {
  if (!props.props) return undefined
  return {
    ...props.props,
    multiple: props.multiple,
  }
})

// 事件处理函数
const handleChange = (value: CascaderValue | CascaderValue[]) => {
  emit('change', value)
}

const handleExpandChange = (value: CascaderValue) => {
  emit('expand-change', value)
}

const handleBlur = (event: FocusEvent) => {
  emit('blur', event)
}

const handleFocus = (event: FocusEvent) => {
  emit('focus', event)
}

const handleVisibleChange = (value: boolean) => {
  emit('visible-change', value)
}

const handleRemoveTag = (value: CascaderNodePathValue | CascaderNodeValue) => {
  emit('remove-tag', value)
}

// 组件属性定义
defineOptions({
  name: 'CustomCascader',
  inheritAttrs: false,
})
</script>

<style lang="scss"></style>
