<template>
  <div class="outline-block" :data-outline-key="node._key">
    <div
      class="outline-row"
      :class="[
        `is-l${node.level || 1}`,
        {
          'is-focused': focused,
          'is-saving': saving,
          'is-sub': node.configType === ConfigTypeEnum.SUBTOTAL,
          'is-sum': node.configType === ConfigTypeEnum.TOTAL,
          'is-addable': node.configType === ConfigTypeEnum.ADD,
          'is-input': node.configType === ConfigTypeEnum.INPUT,
        },
      ]"
      :style="{ '--depth': Math.max((node.level || 1) - 1, 0) }"
    >
      <button
        type="button"
        class="outline-row__handle"
        title="拖拽同级排序"
      >
        ⠿
      </button>

      <button
        v-if="hasChildren"
        type="button"
        class="outline-row__toggle"
        :aria-expanded="!node.collapsed"
        @click.stop="emit('toggle', node._key)"
      >
        <span :class="{ 'is-open': !node.collapsed }" />
      </button>
      <span v-else class="outline-row__toggle is-ghost" />

      <span v-if="(node.level || 1) === 1" class="outline-row__ord">
        {{ String(ordinal || 1).padStart(2, '0') }}
      </span>

      <!-- 名称 + 操作固定成一组，避免被拉开到行尾 -->
      <div class="outline-row__cluster">
        <input
          ref="inputRef"
          class="outline-row__input"
          :value="draft"
          maxlength="20"
          placeholder="科目名称 · Enter 同级 · Tab 缩进"
          @input="onInput"
          @focus="emit('focus-row', node._key)"
          @blur="onBlur"
          @keydown="onKeydown"
        />

        <div class="outline-row__side" @mousedown.prevent>
          <SelectV2
            :model-value="node.configType ?? ConfigTypeEnum.NORMAL"
            :options="configTypeOptions"
            class="outline-row__type"
            style="width: 120px"
            @change="onTypeChange"
          />
          <div class="outline-row__ops">
            <button
              v-if="(node.level || 1) < maxLevel"
              type="button"
              title="添加下级 (Ctrl+Enter)"
              @click="emit('add-child', node._key)"
            >
              下级
            </button>
            <Popconfirm
              v-if="!hasChildren"
              :title="`删除「${node.name || '未命名'}」？`"
              width="220"
              @confirm="emit('remove', node._key)"
            >
              <template #reference>
                <button
                  type="button"
                  class="is-danger"
                  :disabled="node.removeLoading"
                >
                  删
                </button>
              </template>
            </Popconfirm>
          </div>
        </div>
      </div>
    </div>

    <div v-if="hasChildren && !node.collapsed" class="outline-row__kids">
      <OutlineRow
        v-for="(child, idx) in node.children"
        :key="child._key"
        :node="child"
        :ordinal="idx + 1"
        :focused-key="focusedKey"
        :saving-key="savingKey"
        :max-level="maxLevel"
        :config-type-options="configTypeOptions"
        @focus-row="(k) => emit('focus-row', k)"
        @toggle="(k) => emit('toggle', k)"
        @save-name="(k, name) => emit('save-name', k, name)"
        @change-type="(k, t) => emit('change-type', k, t)"
        @add-child="(k) => emit('add-child', k)"
        @remove="(k) => emit('remove', k)"
        @enter="(k) => emit('enter', k)"
        @indent="(k) => emit('indent', k)"
        @outdent="(k) => emit('outdent', k)"
        @move="(k, d) => emit('move', k, d)"
        @navigate="(k, d) => emit('navigate', k, d)"
        @backspace-empty="(k) => emit('backspace-empty', k)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ConfigTypeEnum } from '@bizOps/api/budgetConfig'

import { computed, nextTick, ref, watch } from 'vue'

import { Popconfirm, SelectV2 } from '@monorepo/ui'

import type { OutlineNode } from '../hooks/useSubjectOutline'

const props = defineProps<{
  node: OutlineNode
  ordinal?: number
  focusedKey: string | null
  savingKey: string | null
  maxLevel: number
  configTypeOptions: Array<{ label: string; value: number }>
}>()

const emit = defineEmits<{
  (e: 'focus-row', key: string): void
  (e: 'toggle', key: string): void
  (e: 'save-name', key: string, name: string): void
  (e: 'change-type', key: string, type: number): void
  (e: 'add-child', key: string): void
  (e: 'remove', key: string): void
  (e: 'enter', key: string): void
  (e: 'indent', key: string): void
  (e: 'outdent', key: string): void
  (e: 'move', key: string, direction: -1 | 1): void
  (e: 'navigate', key: string, direction: -1 | 1): void
  (e: 'backspace-empty', key: string): void
}>()

const inputRef = ref<HTMLInputElement>()
const draft = ref(props.node.name || '')

const hasChildren = computed(() => props.node.children.length > 0)
const focused = computed(() => props.focusedKey === props.node._key)
const saving = computed(() => props.savingKey === props.node._key)

watch(
  () => props.node.name,
  (val) => {
    if (!focused.value) draft.value = val || ''
  }
)

watch(focused, async (val) => {
  if (!val) return
  await nextTick()
  inputRef.value?.focus()
  inputRef.value?.select()
})

const onInput = (e: Event) => {
  draft.value = (e.target as HTMLInputElement).value
}

const onBlur = () => {
  if (draft.value !== props.node.name) {
    emit('save-name', props.node._key, draft.value)
  }
}

const onTypeChange = (val: number) => {
  emit('change-type', props.node._key, val)
}

const onKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
    e.preventDefault()
    emit('add-child', props.node._key)
    return
  }
  if (e.key === 'Enter') {
    e.preventDefault()
    emit('enter', props.node._key)
    return
  }
  if (e.key === 'Tab') {
    e.preventDefault()
    if (e.shiftKey) emit('outdent', props.node._key)
    else emit('indent', props.node._key)
    return
  }
  if (e.key === 'ArrowUp' && e.altKey) {
    e.preventDefault()
    emit('move', props.node._key, -1)
    return
  }
  if (e.key === 'ArrowDown' && e.altKey) {
    e.preventDefault()
    emit('move', props.node._key, 1)
    return
  }
  if (e.key === 'ArrowUp') {
    e.preventDefault()
    emit('navigate', props.node._key, -1)
    return
  }
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    emit('navigate', props.node._key, 1)
    return
  }
  if (e.key === 'Backspace' && !draft.value) {
    e.preventDefault()
    emit('backspace-empty', props.node._key)
  }
}
</script>

<style lang="scss" scoped>
.outline-block {
  position: relative;
}

.outline-row {
  --pad: calc(var(--depth) * 22px);
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 40px;
  padding: 2px 12px 2px calc(10px + var(--pad));
  border-bottom: 1px solid
    color-mix(in oklab, var(--text-primary) 6%, transparent);
  transition: background-color 0.12s ease;

  &:hover,
  &.is-focused {
    background: color-mix(in oklab, var(--el-color-primary) 6%, transparent);

    .outline-row__handle {
      opacity: 1;
    }
  }

  &.is-saving {
    opacity: 0.72;
  }

  &.is-l1 {
    min-height: 48px;
    border-bottom-width: 1.5px;
  }

  &.is-sub {
    background: color-mix(in oklab, #d97706 7%, transparent);
  }
  &.is-sum {
    background: color-mix(in oklab, #b91c1c 6%, transparent);
  }
  &.is-addable {
    background: color-mix(in oklab, #0f766e 6%, transparent);
  }
  &.is-input {
    background: color-mix(in oklab, #2563eb 5%, transparent);
  }
}

.outline-row__handle {
  flex-shrink: 0;
  width: 18px;
  height: 24px;
  padding: 0;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  cursor: grab;
  opacity: 0.45;
  font-size: 14px;
  line-height: 1;
  touch-action: none;
  user-select: none;

  &:hover,
  .outline-row:hover &,
  .outline-row.is-focused & {
    opacity: 1;
  }

  &:active {
    cursor: grabbing;
  }
}

.outline-row__toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  border: none;
  background: transparent;
  cursor: pointer;

  span {
    width: 6px;
    height: 6px;
    border-right: 1.5px solid var(--text-secondary);
    border-bottom: 1.5px solid var(--text-secondary);
    transform: rotate(-45deg);
    transition: transform 0.12s ease;

    &.is-open {
      transform: rotate(45deg);
      border-color: var(--el-color-primary);
    }
  }

  &.is-ghost {
    visibility: hidden;
    pointer-events: none;
  }
}

.outline-row__ord {
  flex-shrink: 0;
  width: 28px;
  font-size: 18px;
  font-weight: 300;
  letter-spacing: -0.04em;
  color: color-mix(
    in oklab,
    var(--el-color-primary) 55%,
    var(--text-secondary)
  );
}

.outline-row:not(.is-l1) .outline-row__ord {
  display: none;
}

.outline-row__cluster {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.outline-row__input {
  box-sizing: border-box;
  flex: 1;
  width: auto;
  min-width: 0;
  height: 32px;
  margin: 0;
  padding: 0 8px;
  border: 1px solid transparent;
  border-radius: 4px;
  background: transparent;
  color: var(--text-primary);
  font-size: 13px;
  outline: none;

  &:focus {
    border-color: var(--el-color-primary);
    background: var(--fill-base, #fff);
  }
}

.is-l1 .outline-row__input {
  font-size: 15px;
  font-weight: 600;
}

.outline-row__side {
  box-sizing: border-box;
  display: inline-flex;
  flex: 0 0 250px;
  align-items: center;
  gap: 8px;
  width: 250px !important;
  min-width: 250px !important;
  max-width: 250px !important;
  margin: 0 !important;
}

.outline-row__type {
  flex: 0 0 120px;
  width: 120px !important;
  max-width: 120px !important;
}

:deep(.outline-row__type) {
  width: 120px !important;
  max-width: 120px !important;
}

.outline-row__ops {
  display: inline-flex;
  flex: 1;
  gap: 2px;
  justify-content: center;

  button {
    height: 26px;
    padding: 0 8px;
    border: none;
    border-radius: 4px;
    background: transparent;
    color: var(--text-secondary);
    font-size: 12px;
    cursor: pointer;

    &:hover {
      background: var(--text-primary);
      color: var(--fill-base, #fff);
    }

    &.is-danger:hover {
      background: var(--el-color-danger);
    }
  }
}

.outline-row__kids {
  position: relative;
}
</style>
