<template>
  <el-input
    :model-value="modelValue"
    v-bind="$attrs"
    :type="type"
    :size="size"
    :disabled="disabled"
    :clearable="clearable"
    :show-password="showPassword"
    :placeholder="placeholder"
    :show-word-limit="showWordLimit"
    :readonly="readonly"
    :max-length="maxLength"
    :min-length="minLength"
    :show-count="showCount"
    :resize="resize"
    :autofocus="autofocus"
    :tabindex="tabindex"
    :validate-event="validateEvent"
    @update:model-value="(val: string) => emit('update:modelValue', val)"
    @input="handleInput"
    @change="handleChange"
    @focus="handleFocus"
    @blur="handleBlur"
    @clear="handleClear"
    @keydown="handleKeydown"
    @compositionstart="handleCompositionStart"
    @compositionupdate="handleCompositionUpdate"
    @compositionend="handleCompositionEnd"
  >
    <!-- 前置内容 -->
    <template v-if="$slots.prefix" #prefix>
      <slot name="prefix"></slot>
    </template>

    <!-- 后置内容 -->
    <template v-if="$slots.suffix" #suffix>
      <slot name="suffix"></slot>
    </template>

    <!-- 前置元素 -->
    <template v-if="$slots.prepend" #prepend>
      <slot name="prepend"></slot>
    </template>

    <!-- 后置元素 -->
    <template v-if="$slots.append" #append>
      <slot name="append"></slot>
    </template>
  </el-input>
</template>

<script lang="ts" setup>
import { ElInput } from 'element-plus'

// 定义Props类型
interface Props {
  modelValue?: string | number
  type?: string
  size?: 'large' | 'default' | 'small'
  disabled?: boolean
  clearable?: boolean
  showPassword?: boolean
  placeholder?: string
  showWordLimit?: boolean
  readonly?: boolean
  maxLength?: number
  minLength?: number
  showCount?: boolean
  resize?: 'none' | 'both' | 'horizontal' | 'vertical'
  autofocus?: boolean
  tabindex?: string | number
  validateEvent?: boolean
}

// 定义Emits类型
type Emits = {
  (e: 'update:modelValue', value: string): void
  (e: 'input', value: string): void
  (e: 'change', value: string): void
  (e: 'focus', event: FocusEvent): void
  (e: 'blur', event: FocusEvent): void
  (e: 'clear'): void
  (e: 'keydown', event: KeyboardEvent): void
  (e: 'compositionstart', event: CompositionEvent): void
  (e: 'compositionupdate', event: CompositionEvent): void
  (e: 'compositionend', event: CompositionEvent): void
}

// 定义Props默认值
withDefaults(defineProps<Props>(), {
  type: 'text',
  disabled: false,
  clearable: false,
  showPassword: false,
  placeholder: '',
  showWordLimit: false,
  readonly: false,
  showCount: false,
  resize: 'none',
  size: 'default',
  autofocus: false,
  validateEvent: true,
})

// 定义emits
const emit = defineEmits<Emits>()

// 事件处理函数
const handleInput = (value: string) => {
  emit('input', value)
}

const handleChange = (value: string) => {
  emit('change', value)
}

const handleFocus = (event: FocusEvent) => {
  emit('focus', event)
}

const handleBlur = (event: FocusEvent) => {
  emit('blur', event)
}

const handleClear = () => {
  emit('clear')
}

const handleKeydown = (event: Event | KeyboardEvent) => {
  emit('keydown', event as KeyboardEvent)
}

const handleCompositionStart = (event: CompositionEvent) => {
  emit('compositionstart', event)
}

const handleCompositionUpdate = (event: CompositionEvent) => {
  emit('compositionupdate', event)
}

const handleCompositionEnd = (event: CompositionEvent) => {
  emit('compositionend', event)
}

// 组件属性定义
defineOptions({
  inheritAttrs: false,
})
</script>

<style scoped>
:deep(.el-input-group__prepend) {
  padding: 0 6px;
  user-select: none;
}
</style>
