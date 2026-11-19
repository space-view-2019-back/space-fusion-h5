<template>
  <div class="outline-block" :data-outline-key="node._key">
    <div
      class="outline-row"
      :class="[
        `is-l${node.level || 1}`,
        {
          'is-focused': focused,
          'is-saving': saving,
          'is-dirty': isDirty,
          'is-sub': node.configType === ConfigTypeEnum.SUBTOTAL,
          'is-sum': node.configType === ConfigTypeEnum.TOTAL,
          'is-addable': node.configType === ConfigTypeEnum.ADD,
          'is-input': node.configType === ConfigTypeEnum.INPUT,
        },
      ]"
      :style="{ '--depth': Math.max((node.level || 1) - 1, 0) }"
    >
      <button type="button" class="outline-row__handle" title="拖拽同级排序">
        ⠿
      </button>

      <button
        v-if="hasChildren"
        type="button"
        class="outline-row__toggle"
        :aria-expanded="!node.collapsed"
        @click.stop="emit('toggle', node._key)"
      >
        <span :class="{ 'is-open': !node.collapsed }"></span>
      </button>
      <span v-else class="outline-row__toggle is-ghost"></span>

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
          placeholder="一级科目名称 · Enter 新增同级"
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
            <Popconfirm
              v-if="!hasChildren"
              :title="`确认删除「${node.name || '未命名'}」？删除后不可恢复。`"
              width="260"
              confirm-button-text="确认删除"
              cancel-button-text="取消"
              @confirm="emit('remove', node._key)"
            >
              <template #reference>
                <button
                  type="button"
                  class="is-danger"
                  title="删除科目"
                  :disabled="node.removeLoading"
                >
                  删除
                </button>
              </template>
            </Popconfirm>
          </div>
        </div>
      </div>
    </div>

    <!-- 一级科目：编码 / 允许明细 / 匹配别名 -->
    <SubjectExtraRow
      v-if="(node.level || 1) === 1"
      :node="node"
      @save-extra="(p) => emit('save-extra', node._key, p)"
    />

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
        @save-extra="(k, p) => emit('save-extra', k, p)"
        @remove="(k) => emit('remove', k)"
        @enter="(k) => emit('enter', k)"
        @move="(k, d) => emit('move', k, d)"
        @navigate="(k, d) => emit('navigate', k, d)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ConfigTypeEnum } from '@bizOps/api/budgetConfig'

import { computed, nextTick, ref, watch } from 'vue'

import { Popconfirm, SelectV2 } from '@monorepo/ui'

import type { OutlineNode } from '../hooks/useSubjectOutline'
import SubjectExtraRow from './SubjectExtraRow.vue'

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
  (
    e: 'save-extra',
    key: string,
    patch: Partial<Pick<OutlineNode, 'code' | 'allowDetail' | 'matchAlias'>>
  ): void
  (e: 'remove', key: string): void
  (e: 'enter', key: string): void
  (e: 'move', key: string, direction: -1 | 1): void
  (e: 'navigate', key: string, direction: -1 | 1): void
}>()

const inputRef = ref<HTMLInputElement>()
const draft = ref(props.node.name || '')

const hasChildren = computed(() => props.node.children.length > 0)
const focused = computed(() => props.focusedKey === props.node._key)
const saving = computed(() => props.savingKey === props.node._key)
const isDirty = computed(() => {
  const id = props.node.id
  const isTemp =
    id === null ||
    id === undefined ||
    id === '' ||
    String(id).includes('row') ||
    String(id).includes('_temp') ||
    String(id).startsWith('temp-')
  return !!(props.node.dirty || isTemp)
})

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
  // 模板只维护一级科目，不再支持 Ctrl+Enter / Tab 建下级
  if (e.key === 'Enter') {
    e.preventDefault()
    emit('enter', props.node._key)
    return
  }
  if (e.key === 'Tab') {
    // 拦截 Tab，避免误操作缩进成多级
    e.preventDefault()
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

  &.is-dirty .outline-row__input {
    border-color: color-mix(in oklab, var(--el-color-warning) 45%, transparent);
  }

  &.is-dirty .outline-row__ord::after {
    content: '';
    display: inline-block;
    width: 6px;
    height: 6px;
    margin-left: 4px;
    border-radius: 50%;
    background: var(--el-color-warning);
    vertical-align: middle;
  }

  &.is-l1 {
    min-height: 48px;
    border-bottom-width: 1.5px;
  }

  &.is-sub {
    background: color-mix(in oklab, var(--el-color-warning) 10%, transparent);
  }
  &.is-sum {
    background: color-mix(in oklab, var(--el-color-danger) 10%, transparent);
  }
  &.is-addable {
    background: color-mix(in oklab, var(--el-color-success) 10%, transparent);
  }
  &.is-input {
    background: color-mix(in oklab, var(--el-color-primary) 8%, transparent);
  }
}

.outline-row__handle {
  flex-shrink: 0;
  width: 18px;
  height: 24px;
  padding: 0;
  border: none;
  background: transparent;
  color: var(--text-regular);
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
    border-right: 1.5px solid var(--text-regular);
    border-bottom: 1.5px solid var(--text-regular);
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
    var(--text-regular)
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
  caret-color: var(--el-color-primary);

  &::placeholder {
    color: var(--text-placeholder);
  }

  &:focus {
    border-color: var(--el-color-primary);
    background: var(--fill-base);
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
    color: var(--text-regular);
    font-size: 12px;
    cursor: pointer;

    &:hover {
      background: var(--fill-light);
      color: var(--text-primary);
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
