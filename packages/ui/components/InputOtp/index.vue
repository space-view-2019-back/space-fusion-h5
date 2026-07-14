<template>
  <div
    class="el-input-otp-container"
    :class="{
      'is-disabled': disabled,
      'is-invalid': invalid,
    }"
  >
    <el-input
      v-for="(_, index) in props.length"
      :key="index"
      :ref="(el) => (inputRefs[index] = el)"
      :class="['el-input-otp-item']"
      v-model="values[index]"
      :type="inputType"
      :placeholder="placeholder"
      :disabled="disabled"
      :size="size"
      :maxlength="1"
      :autofocus="index === 0 && autoFocus"
      @input="handleInput(index)"
      @keydown="handleKeyDown($event, index)"
      @focus="handleFocus(index)"
      @paste="handlePaste($event)"
    />
  </div>
</template>

<script lang="ts" setup>
import { nextTick, ref, watch } from 'vue'

import { ElInput } from 'element-plus'

interface InputOtpProps {
  /** 输入框数量 */
  length?: number
  /** 已经填入的值 */
  modelValue?: string
  /** 数字输入还是密码输入 */
  inputType?: 'text' | 'password' | 'number'
  /** 占位符 */
  placeholder?: string
  /** 是否自动聚焦首个输入框 */
  autoFocus?: boolean
  /** 是否禁用 */
  disabled?: boolean
  /** 是否处于错误状态 */
  invalid?: boolean
  /** 组件尺寸 */
  size?: 'large' | 'default' | 'small'
}

const props = withDefaults(defineProps<InputOtpProps>(), {
  length: 6,
  modelValue: '',
  inputType: 'text',
  placeholder: '',
  autoFocus: false,
  disabled: false,
  invalid: false,
  size: 'default',
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'complete', value: string): void
  (e: 'input', value: string): void
}>()

// 输入框的引用
const inputRefs = ref<any[]>([])

// 值的数组，每个格子一个字符
const values = ref<string[]>(Array(props.length).fill(''))

// 标记内部更新，防止 modelValue watch 反馈环
let isInternalUpdate = false

/**
 * 从 props 同步到内部状态（就地修改，避免创建新数组）
 * 仅当值真正变化时才修改，防止不必要的重渲染
 */
const syncFromProps = () => {
  const chars = props.modelValue.split('')
  for (let i = 0; i < props.length; i++) {
    const char = chars[i] || ''
    if (values.value[i] !== char) {
      values.value[i] = char
    }
  }
}

/**
 * 从内部状态同步到父组件（统一出口，内部更新时跳过 modelValue watch）
 */
const emitUpdate = () => {
  const value = values.value.join('')
  isInternalUpdate = true
  emit('update:modelValue', value)
  emit('input', value)

  if (value.length === props.length && !value.includes(' ')) {
    emit('complete', value)
  }
}

/**
 * 统一的焦点管理
 */
const focusInput = (index: number) => {
  if (index < 0 || index >= props.length) return
  nextTick(() => {
    const el = inputRefs.value[index]
    if (el) {
      el.focus()
      el.select()
    }
  })
}

// 仅在外部变更时同步（内部更新通过 isInternalUpdate 跳过，打破反馈环）
watch(
  () => props.modelValue,
  () => {
    if (isInternalUpdate) {
      isInternalUpdate = false
      return
    }
    syncFromProps()
  },
  { immediate: true }
)

// 输入处理
const handleInput = (index: number) => {
  emitUpdate()
  // 如果当前输入框有值，并且不是最后一个，则自动聚焦到下一个输入框
  if (values.value[index] && index < props.length - 1) {
    focusInput(index + 1)
  }
}

// 键盘事件处理
const handleKeyDown = (event: KeyboardEvent | Event, index: number) => {
  const key = (event as KeyboardEvent).key
  switch (key) {
    case 'Backspace':
      event.preventDefault()
      if (values.value[index]) {
        // 当前输入框有值：清空当前输入框
        values.value[index] = ''
        emitUpdate()
      } else if (index > 0) {
        // 当前输入框为空且不是第一个：清空前一个并聚焦
        values.value[index - 1] = ''
        emitUpdate()
        focusInput(index - 1)
      }
      break
    case 'ArrowLeft':
      event.preventDefault()
      if (index > 0) {
        focusInput(index - 1)
      }
      break
    case 'ArrowRight':
      event.preventDefault()
      if (index < props.length - 1) {
        focusInput(index + 1)
      }
      break
    default:
      break
  }
}

// 聚焦处理
const handleFocus = (index: number) => {
  nextTick(() => {
    if (inputRefs.value[index]) {
      inputRefs.value[index].select()
    }
  })
}

// 粘贴处理
const handlePaste = (event: ClipboardEvent) => {
  event.preventDefault()

  if (!event.clipboardData) return

  // 获取粘贴的文本
  const pastedText = event.clipboardData.getData('text')
  if (!pastedText) return

  // 过滤非法字符（仅数字）
  const sanitizedText =
    props.inputType === 'number'
      ? pastedText.replace(/[^0-9]/g, '')
      : pastedText

  // 将粘贴的文本分配到各个输入框（就地修改）
  const chars = sanitizedText.split('')
  for (let i = 0; i < props.length; i++) {
    if (chars[i]) {
      values.value[i] = chars[i]
    }
  }

  emitUpdate()

  // 聚焦到最后一个填入的输入框后面的一个
  focusInput(Math.min(props.length - 1, chars.length))
}
</script>

<style scoped lang="scss">
.el-input-otp-container {
  display: flex;
  gap: 4px;
}

.el-input-otp-item {
  :deep(.el-input__inner) {
    font-size: var(--text-14);
    text-align: center;
  }
}

.el-input-otp-container.is-disabled {
  cursor: not-allowed;
  opacity: 0.7;
}
</style>
