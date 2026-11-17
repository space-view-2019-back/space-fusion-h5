<template>
  <div class="json-code-editor" :class="{ invalid: !!errorMessage, focused }">
    <div class="json-code-editor__toolbar">
      <div class="toolbar-left">
        <span class="toolbar-title">JSON 对象</span>
        <span class="toolbar-hint">
          支持对象或数组，如 { A: 1 }、[{"label":"张三","value":"1"}]
        </span>
      </div>
      <div class="toolbar-right">
        <Button
          type="primary"
          link
          @mousedown.prevent
          @click="handleFormat(true)"
        >
          格式化
        </Button>
      </div>
    </div>

    <div class="json-code-editor__body">
      <div ref="gutterRef" class="line-gutter" aria-hidden="true">
        <div v-for="n in lineCount" :key="n" class="line-gutter__item">
          {{ n }}
        </div>
      </div>
      <textarea
        ref="textareaRef"
        v-model="localValue"
        class="json-textarea"
        placeholder='输入对象或数组，例如 { A: 1 } 或 [{"label":"张三","value":"1"}]'
        spellcheck="false"
        wrap="off"
        @keydown="onKeydown"
        @paste="onPaste"
        @scroll="syncScroll"
        @focus="focused = true"
        @blur="onBlur"
      />
    </div>

    <div class="json-code-editor__status" :class="{ error: !!errorMessage }">
      <span v-if="errorMessage" class="status-error">{{ errorMessage }}</span>
      <span v-else class="status-ok">对象校验通过 · 已可转为 JSON</span>
      <span class="status-meta">{{ statusMeta }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { Button } from '@monorepo/ui'

import {
  parseFlexibleObject,
  toCompactJsonString,
  toPrettyJsonString,
} from './parseFlexibleObject'

const props = withDefaults(
  defineProps<{
    modelValue?: string
  }>(),
  {
    modelValue: '',
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  validate: [payload: { valid: boolean; message: string }]
}>()

const textareaRef = ref<HTMLTextAreaElement | null>(null)
const gutterRef = ref<HTMLDivElement | null>(null)
const focused = ref(false)
const errorMessage = ref('')
const localValue = ref(props.modelValue || '')
let syncingFromParent = false

const lineCount = computed(() => {
  const text = localValue.value || ''
  return text.length ? text.split(/\r?\n/).length : 1
})

const statusMeta = computed(() => {
  const text = localValue.value || ''
  return `${lineCount.value} 行 · ${text.length} 字符`
})

const emitValidation = (text: string) => {
  const result = parseFlexibleObject(text)
  errorMessage.value = result.ok ? '' : result.message
  emit('validate', {
    valid: result.ok,
    message: result.ok ? '' : result.message,
  })
  return result
}

/** 合法对象（含 { A:1 }）转成标准 JSON 并格式化；仅在不打断输入时调用 */
const tryAutoFormat = () => {
  const pretty = toPrettyJsonString(localValue.value)
  if (!pretty || pretty === localValue.value) return !!pretty
  localValue.value = pretty
  return true
}

watch(
  () => props.modelValue,
  (val) => {
    const next = val || ''
    if (next === localValue.value) {
      emitValidation(next)
      return
    }
    syncingFromParent = true
    localValue.value = next
    emitValidation(next)
    nextTick(() => {
      syncingFromParent = false
    })
  },
  { immediate: true }
)

watch(localValue, (val) => {
  if (syncingFromParent) return
  emit('update:modelValue', val)
  emitValidation(val)
})

const syncScroll = () => {
  if (!textareaRef.value || !gutterRef.value) return
  gutterRef.value.scrollTop = textareaRef.value.scrollTop
}

const onKeydown = (event: KeyboardEvent) => {
  if (event.key !== 'Tab' || !textareaRef.value) return
  event.preventDefault()

  const el = textareaRef.value
  const start = el.selectionStart
  const end = el.selectionEnd
  const indent = '  '
  const value = localValue.value
  localValue.value = `${value.slice(0, start)}${indent}${value.slice(end)}`

  nextTick(() => {
    el.focus()
    el.selectionStart = el.selectionEnd = start + indent.length
  })
}

const onPaste = () => {
  // 粘贴完成后整理一次，不影响持续输入
  nextTick(() => {
    tryAutoFormat()
  })
}

const onBlur = () => {
  focused.value = false
  // 离开输入框后再格式化，避免光标跳动干扰编辑
  tryAutoFormat()
}

const handleFormat = (showToast = false) => {
  const text = localValue.value
  if (!text.trim()) {
    if (showToast) ElMessage.warning('请先输入对象内容')
    return false
  }

  const result = parseFlexibleObject(text)
  if (!result.ok) {
    if (showToast) {
      ElMessage.warning(result.message || '无法格式化')
    }
    return false
  }

  const pretty = JSON.stringify(result.data, null, 2)
  if (pretty === text) {
    if (showToast) ElMessage.info('当前已是格式化内容')
    return true
  }

  localValue.value = pretty
  if (showToast) ElMessage.success('已格式化')
  return true
}

/** 校验通过后返回紧凑 JSON 字符串，供保存提交 */
const toJsonString = (): string | null => {
  const json = toCompactJsonString(localValue.value)
  if (!json) {
    const result = parseFlexibleObject(localValue.value)
    errorMessage.value = result.ok ? '' : result.message
    return null
  }
  return json
}

defineExpose({
  validate: () => parseFlexibleObject(localValue.value).ok,
  format: () => handleFormat(true),
  toJsonString,
  /** 解析后的对象，校验失败返回 null */
  toObject: () => {
    const result = parseFlexibleObject(localValue.value)
    return result.ok ? result.data : null
  },
})

</script>

<style lang="scss" scoped>
.json-code-editor {
  width: 100%;
}

.json-code-editor__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 8px;
  padding: 0;
}

.toolbar-left {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.toolbar-title {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: var(--text-primary, #303133);
}

.toolbar-hint {
  font-size: 12px;
  color: var(--text-placeholder, #909399);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.toolbar-right {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

.json-code-editor__body {
  display: grid;
  grid-template-columns: 44px minmax(0, 1fr);
  height: 320px;
  border: 1px solid var(--border-color, #ebeef5);
  border-radius: 6px;
  overflow: hidden;
  background: var(--fill-base, #fff);
  transition:
    border-color 0.15s ease,
    box-shadow 0.15s ease;

  .json-code-editor.focused & {
    border-color: var(--primary-color, #409eff);
    box-shadow: 0 0 0 2px
      color-mix(in srgb, var(--primary-color, #409eff) 16%, transparent);
  }

  .json-code-editor.invalid & {
    border-color: var(--el-color-danger, #f56c6c);
  }

  .json-code-editor.invalid.focused & {
    box-shadow: 0 0 0 2px
      color-mix(in srgb, var(--el-color-danger, #f56c6c) 16%, transparent);
  }
}

.line-gutter {
  overflow: hidden;
  padding: 12px 0;
  background: var(--fill-dark, #f5f7fa);
  border-right: 1px solid var(--border-color, #ebeef5);
  text-align: right;
  user-select: none;
  pointer-events: none;
}

.line-gutter__item {
  height: 21px;
  padding-right: 10px;
  font-size: 12px;
  line-height: 21px;
  color: var(--text-regular, #909399);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}

.json-textarea {
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  min-width: 0;
  border: 0;
  outline: none;
  resize: none;
  padding: 12px;
  margin: 0;
  background: var(--fill-base, #fff);
  color: var(--text-primary, #303133);
  font-size: 13px;
  line-height: 21px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  white-space: pre;
  overflow: auto;
  tab-size: 2;
  caret-color: var(--primary-color, #409eff);

  &::placeholder {
    color: var(--text-placeholder, #c0c4cc);
  }
}

.json-code-editor__status {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 8px;
  padding: 0;
  font-size: 12px;
}

.status-ok {
  color: var(--el-color-success, #67c23a);
}

.status-error {
  color: var(--el-color-danger, #f56c6c);
}

.status-meta {
  color: var(--text-placeholder, #909399);
  flex-shrink: 0;
}
</style>
