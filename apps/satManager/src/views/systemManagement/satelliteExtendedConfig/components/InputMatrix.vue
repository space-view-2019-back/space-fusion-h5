<template>
  <div
    class="input-matrix-container"
    :class="{
      'is-disabled': disabled,
      'is-invalid': invalid,
    }"
  >
    <span class="input-matrix-bracket input-matrix-bracket-left">[</span>
    <div class="input-matrix-grid">
      <div v-for="row in rows" :key="row" class="input-matrix-row">
        <span class="input-matrix-row-bracket">[</span>
        <el-input
          v-for="col in cols"
          :key="`${row - 1}-${col - 1}`"
          :ref="(el: any) => setInputRef(row - 1, col - 1, el)"
          class="input-matrix-cell"
          :model-value="matrix[row - 1][col - 1]"
          :disabled="disabled"
          :size="size"
          placeholder="0"
          @update:model-value="(val: string) => handleCellInput(val, row - 1, col - 1)"
          @keydown="handleKeyDown($event, row - 1, col - 1)"
          @focus="handleFocus(row - 1, col - 1)"
          @paste="handlePaste($event)"
        />
        <span class="input-matrix-row-bracket">]</span>
        <span v-if="row < rows" class="input-matrix-comma">,</span>
      </div>
    </div>
    <span class="input-matrix-bracket input-matrix-bracket-right">]</span>
  </div>
</template>

<script lang="ts" setup>
import { nextTick, ref, watch } from 'vue'

import { ElInput } from 'element-plus'

interface InputMatrixProps {
  /** 矩阵值，JSON 字符串格式，如 "[[1,0,0],[0,1,0],[0,0,1]]" */
  modelValue?: string
  /** 行数 */
  rows?: number
  /** 列数 */
  cols?: number
  /** 是否禁用 */
  disabled?: boolean
  /** 是否处于错误状态 */
  invalid?: boolean
  /** 组件尺寸 */
  size?: 'large' | 'default' | 'small'
}

const props = withDefaults(defineProps<InputMatrixProps>(), {
  modelValue: '',
  rows: 3,
  cols: 3,
  disabled: false,
  invalid: false,
  size: 'default',
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

// 内部矩阵状态
const matrix = ref<string[][]>(
  Array.from({ length: props.rows }, () =>
    Array.from({ length: props.cols }, () => '')
  )
)

// 输入框引用
const inputRefs = ref<(any | null)[][]>(
  Array.from({ length: props.rows }, () =>
    Array.from({ length: props.cols }, () => null)
  )
)

const setInputRef = (row: number, col: number, el: any) => {
  if (el) {
    inputRefs.value[row][col] = el
  }
}

// 标记内部更新，防止 watch 反馈环
let isInternalUpdate = false

/** 解析 JSON 字符串为矩阵 */
const parseJsonToMatrix = (json: string): string[][] => {
  if (!json || !json.trim()) {
    return Array.from({ length: props.rows }, () =>
      Array.from({ length: props.cols }, () => '')
    )
  }
  try {
    const parsed = JSON.parse(json)
    if (!Array.isArray(parsed)) return createEmptyMatrix()
    return Array.from({ length: props.rows }, (_, r) =>
      Array.from({ length: props.cols }, (_, c) => {
        const val = parsed[r]?.[c]
        return val !== undefined && val !== null ? String(val) : ''
      })
    )
  } catch {
    return createEmptyMatrix()
  }
}

const createEmptyMatrix = (): string[][] =>
  Array.from({ length: props.rows }, () =>
    Array.from({ length: props.cols }, () => '')
  )

/** 从 modelValue 同步到内部状态 */
const syncFromProps = () => {
  const parsed = parseJsonToMatrix(props.modelValue)
  for (let r = 0; r < props.rows; r++) {
    for (let c = 0; c < props.cols; c++) {
      if (matrix.value[r][c] !== parsed[r][c]) {
        matrix.value[r][c] = parsed[r][c]
      }
    }
  }
}

/** 输出 JSON 字符串（保留数值精度，不截断） */
const emitUpdate = () => {
  const numMatrix = matrix.value.map((row) =>
    row.map((cell) => {
      if (cell === '' || cell === '-') return 0
      const num = Number(cell)
      return isNaN(num) ? 0 : num
    })
  )
  const json = JSON.stringify(numMatrix)
  isInternalUpdate = true
  emit('update:modelValue', json)
}

/** 聚焦指定单元格 */
const focusCell = (row: number, col: number) => {
  if (row < 0 || row >= props.rows || col < 0 || col >= props.cols) return
  nextTick(() => {
    const el = inputRefs.value[row][col]
    if (el) {
      el.focus()
      el.select()
    }
  })
}

// 外部 modelValue 变化时同步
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

/** 单元格输入处理 */
const handleCellInput = (value: string, row: number, col: number) => {
  // 允许：空、负号、负号+小数点、合法数字（含高精度小数）
  if (
    value !== '' &&
    value !== '-' &&
    value !== '-.' &&
    value !== '.' &&
    !/^-?\d*\.?\d*$/.test(value)
  ) {
    return
  }
  matrix.value[row][col] = value
  emitUpdate()
}

/** 键盘导航 */
const handleKeyDown = (
  event: KeyboardEvent | Event,
  row: number,
  col: number
) => {
  const key = (event as KeyboardEvent).key
  switch (key) {
    case 'Tab':
      event.preventDefault()
      if ((event as KeyboardEvent).shiftKey) {
        if (col > 0) {
          focusCell(row, col - 1)
        } else if (row > 0) {
          focusCell(row - 1, props.cols - 1)
        }
      } else {
        if (col < props.cols - 1) {
          focusCell(row, col + 1)
        } else if (row < props.rows - 1) {
          focusCell(row + 1, 0)
        }
      }
      break
    case 'ArrowLeft':
      if (col > 0) {
        event.preventDefault()
        focusCell(row, col - 1)
      }
      break
    case 'ArrowRight':
      if (col < props.cols - 1) {
        event.preventDefault()
        focusCell(row, col + 1)
      }
      break
    case 'ArrowUp':
      if (row > 0) {
        event.preventDefault()
        focusCell(row - 1, col)
      }
      break
    case 'ArrowDown':
      if (row < props.rows - 1) {
        event.preventDefault()
        focusCell(row + 1, col)
      }
      break
    case 'Enter':
      event.preventDefault()
      if (row < props.rows - 1) {
        focusCell(row + 1, col)
      }
      break
  }
}

/** 聚焦时全选 */
const handleFocus = (row: number, col: number) => {
  nextTick(() => {
    const el = inputRefs.value[row][col]
    if (el) {
      el.select()
    }
  })
}

/** 粘贴处理：支持粘贴完整矩阵 JSON */
const handlePaste = (event: ClipboardEvent) => {
  if (!event.clipboardData) return
  const pastedText = event.clipboardData.getData('text')
  if (!pastedText) return

  try {
    const parsed = JSON.parse(pastedText)
    if (Array.isArray(parsed) && Array.isArray(parsed[0])) {
      event.preventDefault()
      for (let r = 0; r < props.rows; r++) {
        for (let c = 0; c < props.cols; c++) {
          const val = parsed[r]?.[c]
          matrix.value[r][c] =
            val !== undefined && val !== null ? String(val) : ''
        }
      }
      emitUpdate()
    }
  } catch {
    // 非 JSON 格式，不拦截，让默认行为处理
  }
}
</script>

<style scoped lang="scss">
.input-matrix-container {
  display: flex;
  align-items: stretch;
  gap: 4px;
  padding: 12px;
  border-radius: 8px;
  background: var(--fill-color, #f5f7fa);
}

.input-matrix-bracket {
  font-size: 48px;
  font-weight: 200;
  line-height: 1;
  color: var(--el-text-color-secondary);
  display: flex;
  align-items: center;
  user-select: none;
}

.input-matrix-grid {
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
}

.input-matrix-row {
  display: flex;
  align-items: center;
  gap: 6px;
  position: relative;
}

.input-matrix-row-bracket {
  font-size: 28px;
  font-weight: 200;
  line-height: 1;
  color: var(--el-text-color-secondary);
  user-select: none;
  flex-shrink: 0;
}

.input-matrix-comma {
  position: absolute;
  right: -10px;
  bottom: -6px;
  font-size: 16px;
  color: var(--el-text-color-secondary);
  user-select: none;
}

.input-matrix-cell {
  flex: 1;
  min-width: 0;

  :deep(.el-input__inner) {
    font-size: 13px;
    font-family: Consolas, 'Courier New', monospace;
    text-align: center;
  }
}

.input-matrix-container.is-disabled {
  cursor: not-allowed;
  opacity: 0.7;
}

.input-matrix-container.is-invalid {
  :deep(.el-input__wrapper) {
    box-shadow: 0 0 0 1px var(--el-color-danger) inset;
  }
}
</style>
