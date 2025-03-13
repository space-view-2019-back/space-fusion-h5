<template>
  <div
    class="el-input-otp-container"
    :class="{
      'is-disabled': disabled,
      'is-invalid': invalid,
    }"
  >
    <el-input
      v-for="(_, index) in inputList"
      :key="index"
      :ref="
        (el) => {
          if (el) inputRefs[index] = el
        }
      "
      :class="[
        'el-input-otp-item',
        { 'el-input-otp-item-filled': values[index] },
      ]"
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
import { computed, nextTick, onMounted, ref, watch } from 'vue'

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

// 创建一个数组来控制 v-for 的渲染次数
const inputList = computed(() => Array(props.length).fill(null))

// 输入框的引用
const inputRefs = ref<any[]>([])

// 值的数组，每个格子一个字符
const values = ref<string[]>(Array(props.length).fill(''))

// 从 props 同步到内部状态
watch(
  () => props.modelValue,
  (newValue) => {
    // 拆分字符串到数组
    const chars = newValue.split('')
    values.value = Array(props.length)
      .fill('')
      .map((_, index) => chars[index] || '')
  },
  { immediate: true }
)

// 从内部状态同步到 props
const combinedValue = computed(() => values.value.join(''))
watch(combinedValue, (value) => {
  emit('update:modelValue', value)
  emit('input', value)

  if (value.length === props.length && !value.includes(' ')) {
    emit('complete', value)
  }
})

// 输入处理
const handleInput = (index: number) => {
  // 如果当前输入框有值，并且不是最后一个，则自动聚焦到下一个输入框
  if (values.value[index] && index < props.length - 1) {
    nextTick(() => {
      if (inputRefs.value[index + 1]) {
        inputRefs.value[index + 1].focus()
      }
    })
  }
}

// 键盘事件处理
const handleKeyDown = (event: KeyboardEvent | Event, index: number) => {
  switch ((event as KeyboardEvent).key) {
    case 'Backspace':
      // 如果当前输入框有值，清空当前输入框
      if (values.value[index]) {
        values.value[index] = ''
      }
      // 如果当前输入框没有值且不是第一个输入框，聚焦到前一个输入框
      else if (index > 0) {
        values.value[index - 1] = ''
        nextTick(() => {
          if (inputRefs.value[index - 1]) {
            inputRefs.value[index - 1].focus()
          }
        })
      }
      break
    case 'ArrowLeft':
      // 左箭头键聚焦到前一个输入框
      if (index > 0) {
        event.preventDefault()
        nextTick(() => {
          if (inputRefs.value[index - 1]) {
            inputRefs.value[index - 1].focus()
          }
        })
      }
      break
    case 'ArrowRight':
      // 右箭头键聚焦到后一个输入框
      if (index < props.length - 1) {
        event.preventDefault()
        nextTick(() => {
          if (inputRefs.value[index + 1]) {
            inputRefs.value[index + 1].focus()
          }
        })
      }
      break
    default:
      break
  }
}

// 聚焦处理
const handleFocus = (index: number) => {
  // 当聚焦到一个输入框时，选中其内容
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

  // 将粘贴的文本分配到各个输入框
  const chars = sanitizedText.split('')

  // 更新值数组
  values.value = values.value.map(
    (_, index) => chars[index] || values.value[index]
  )

  // 聚焦到最后一个填入的输入框后面的一个
  const focusIndex = Math.min(props.length - 1, chars.length)
  nextTick(() => {
    if (inputRefs.value[focusIndex]) {
      inputRefs.value[focusIndex].focus()
    }
  })
}

// 自动聚焦到第一个输入框
onMounted(() => {
  if (props.autoFocus && inputRefs.value[0]) {
    nextTick(() => {
      inputRefs.value[0].focus()
    })
  }
})
</script>

<style scoped lang="scss">
.el-input-otp-container {
  display: flex;
  gap: 4px;
}

.el-input-otp-item {
  &:nth-child(1) :deep(.el-input__inner) {
    overflow: hidden;
    border-top-left-radius: 4px !important;
    border-bottom-left-radius: 4px !important;
  }

  &:last-child :deep(.el-input__inner) {
    overflow: hidden;
    border-top-right-radius: 4px !important;
    border-bottom-right-radius: 4px !important;
  }

  :deep(.el-input__wrapper) {
    padding: 0;
    // box-shadow: none;
  }

  :deep(.el-input__inner) {
    font-size: var(--text-14);
    text-align: center;
    // background-color: #1c1e23;
    // border: 1px solid #3f3f46;
    transition: all 0.5s;
  }

  :deep(.is-focus) {
    .el-input__inner {
      font-size: var(--text-14);
      text-align: center;
      // background-color: #3f3f46;
      // border: 1px solid var(--PrimaryColor);
      transform: scale(1.05);
    }
  }
}

.el-input-otp-container.is-disabled {
  cursor: not-allowed;
  opacity: 0.7;
}

.el-input-otp-container.is-invalid :deep(.el-input__wrapper) {
  .el-input__inner {
    // border: 1px solid var(--el-color-danger) !important;
  }
}
</style>
