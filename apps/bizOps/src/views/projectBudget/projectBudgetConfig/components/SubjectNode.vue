<template>
  <div
    class="node"
    :class="[
      `is-l${node.level || 1}`,
      {
        'is-open': expanded,
        'is-edit': isEditing,
        'is-sub': node.configType === ConfigTypeEnum.SUBTOTAL,
        'is-sum': node.configType === ConfigTypeEnum.TOTAL,
        'is-addable': node.configType === ConfigTypeEnum.ADD,
      },
    ]"
  >
    <div class="node__row" @dblclick="!isEditing && emit('edit', node)">
      <button
        v-if="hasChildren"
        type="button"
        class="node__toggle"
        :aria-expanded="expanded"
        @click.stop="emit('toggle', node)"
      >
        <span />
      </button>
      <span v-else class="node__toggle is-ghost" />

      <span v-if="(node.level || 1) === 1" class="node__ord">
        {{ String(ordinal || 1).padStart(2, '0') }}
      </span>

      <div class="node__main">
        <Input
          v-if="isEditing"
          ref="inputRef"
          v-model="draftName"
          class="node__input"
          maxlength="20"
          placeholder="名称 · Enter 保存"
          @keyup.enter="handleSave"
          @keyup.esc="emit('cancel-edit', node)"
          @blur="handleSave"
        />
        <button
          v-else
          type="button"
          class="node__title"
          @click="emit('edit', node)"
        >
          <span class="node__name">{{ displayName }}</span>
          <span v-if="typeMeta.mark" class="node__mark" :class="`is-${typeMeta.key}`">
            {{ typeMeta.mark }}
          </span>
          <span v-if="hasChildren" class="node__count">
            {{ node.childCount || node.children.length }}
          </span>
        </button>
      </div>

      <div class="node__side" @click.stop>
        <SelectV2
          :model-value="node.configType ?? ConfigTypeEnum.NORMAL"
          :options="configTypeOptions"
          class="node__type"
          @change="onTypeChange"
        />
        <div class="node__ops">
          <button
            v-if="(node.level || 1) < maxLevel && node.id"
            type="button"
            @click="emit('add-child', node)"
          >
            下级
          </button>
          <Popconfirm
            v-if="node.id && !hasChildren"
            :title="`删除「${displayName}」？`"
            width="220"
            @confirm="emit('remove', node)"
          >
            <template #reference>
              <button type="button" class="is-danger" :disabled="node.removeLoading">
                删
              </button>
            </template>
          </Popconfirm>
        </div>
      </div>
    </div>

    <div v-if="hasChildren && expanded" class="node__kids">
      <SubjectNode
        v-for="child in node.children"
        :key="String(child.id || child._tempId)"
        :node="child"
        :expanded-map="expandedMap"
        :editing-key="editingKey"
        :max-level="maxLevel"
        :config-type-options="configTypeOptions"
        :row-key="rowKey"
        @toggle="(n) => emit('toggle', n)"
        @edit="(n) => emit('edit', n)"
        @cancel-edit="(n) => emit('cancel-edit', n)"
        @save="(n, name) => emit('save', n, name)"
        @change-type="(n, type) => emit('change-type', n, type)"
        @add-child="(n) => emit('add-child', n)"
        @remove="(n) => emit('remove', n)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ConfigTypeEnum } from '@bizOps/api/budgetConfig'

import { computed, nextTick, ref, watch } from 'vue'

import { Input, Popconfirm, SelectV2 } from '@monorepo/ui'

const props = defineProps<{
  node: any
  ordinal?: number
  expandedMap: Record<string, boolean>
  editingKey: string | null
  maxLevel: number
  configTypeOptions: Array<{ label: string; value: number }>
  rowKey: (row: any) => string
}>()

const emit = defineEmits<{
  (e: 'toggle', node: any): void
  (e: 'edit', node: any): void
  (e: 'cancel-edit', node: any): void
  (e: 'save', node: any, name: string): void
  (e: 'change-type', node: any, type: number): void
  (e: 'add-child', node: any): void
  (e: 'remove', node: any): void
}>()

const draftName = ref(props.node.name || '')
const inputRef = ref()
const saving = ref(false)

const hasChildren = computed(
  () => Array.isArray(props.node.children) && props.node.children.length > 0
)

const key = computed(() => props.rowKey(props.node))

const expanded = computed(() => {
  if (!hasChildren.value) return false
  return props.expandedMap[key.value] !== false
})

const isEditing = computed(() => props.editingKey === key.value)

const displayName = computed(() => {
  const name = props.node.name
  if (!name) return '未命名'
  if (name === '--') return '—'
  return name
})

const typeMeta = computed(() => {
  const type = props.node.configType ?? ConfigTypeEnum.NORMAL
  const map: Record<number, { key: string; mark: string }> = {
    [ConfigTypeEnum.NORMAL]: { key: 'normal', mark: '' },
    [ConfigTypeEnum.SUBTOTAL]: { key: 'sub', mark: '小计' },
    [ConfigTypeEnum.TOTAL]: { key: 'sum', mark: '合计' },
    [ConfigTypeEnum.INPUT]: { key: 'input', mark: '输入' },
    [ConfigTypeEnum.ADD]: { key: 'add', mark: '可增' },
  }
  return map[type] || map[ConfigTypeEnum.NORMAL]
})

watch(
  () => props.node.name,
  (val) => {
    if (!isEditing.value) draftName.value = val || ''
  }
)

watch(isEditing, async (val) => {
  if (!val) {
    saving.value = false
    return
  }
  draftName.value = props.node.name || ''
  await nextTick()
  const el =
    inputRef.value?.$el?.querySelector?.('input') || inputRef.value?.input
  el?.focus?.()
  el?.select?.()
})

const onTypeChange = (val: number) => emit('change-type', props.node, val)

const handleSave = () => {
  if (!isEditing.value || saving.value) return
  saving.value = true
  emit('save', props.node, draftName.value)
}
</script>

<style lang="scss" scoped>
.node {
  --pad: 0px;
}

.node__row {
  display: grid;
  grid-template-columns: 22px minmax(0, 1fr) auto;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 4px 12px 4px calc(12px + var(--pad));
  border-bottom: 1px solid
    color-mix(in oklab, var(--text-primary) 6%, transparent);
  transition: background-color 0.15s ease;

  &:hover {
    background: color-mix(in oklab, var(--el-color-primary) 6%, transparent);

    .node__ops {
      opacity: 1;
    }
  }
}

.node.is-edit > .node__row {
  background: color-mix(in oklab, var(--el-color-primary) 8%, transparent);
}

.node.is-l1 > .node__row {
  --pad: 0px;
  min-height: 64px;
  margin-top: 8px;
  border-bottom-width: 2px;
  border-bottom-color: color-mix(in oklab, var(--text-primary) 14%, transparent);
  background: transparent;
}

.node.is-l2 {
  --pad: 8px;
}
.node.is-l3 {
  --pad: 28px;
}
.node.is-l4 {
  --pad: 48px;
}

.node.is-sub > .node__row {
  background: color-mix(in oklab, var(--el-color-warning) 10%, transparent);
}
.node.is-sum > .node__row {
  background: color-mix(in oklab, var(--el-color-danger) 10%, transparent);
}
.node.is-addable > .node__row {
  background: color-mix(in oklab, var(--el-color-success) 10%, transparent);
}

.node__toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border: none;
  background: transparent;
  cursor: pointer;

  span {
    width: 7px;
    height: 7px;
    border-right: 1.5px solid var(--text-regular);
    border-bottom: 1.5px solid var(--text-regular);
    transform: rotate(-45deg);
    transition: transform 0.15s ease;
  }

  &.is-ghost {
    visibility: hidden;
    pointer-events: none;
  }
}

.node.is-open > .node__row .node__toggle span {
  transform: rotate(45deg);
  border-color: var(--el-color-primary);
}

.node__ord {
  width: 40px;
  font-size: 28px;
  font-weight: 200;
  letter-spacing: -0.06em;
  line-height: 1;
  color: color-mix(
    in oklab,
    var(--el-color-primary) 55%,
    var(--text-regular)
  );

  &.is-empty {
    width: 0;
    overflow: hidden;
  }
}

.node:not(.is-l1) > .node__row {
  grid-template-columns: 22px minmax(0, 1fr) auto;
}

.node__main {
  min-width: 0;
}

.node__title {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  max-width: 100%;
  padding: 0;
  border: none;
  background: transparent;
  text-align: left;
  cursor: text;
}

.node__name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13px;
  color: var(--text-primary);
}

.node.is-l1 > .node__row .node__name {
  font-size: 22px;
  font-weight: 900;
  letter-spacing: -0.03em;
}

.node.is-l2 > .node__row .node__name {
  font-size: 14px;
  font-weight: 700;
}

.node.is-l3 > .node__row .node__name,
.node.is-l4 > .node__row .node__name {
  font-weight: 450;
  color: var(--text-regular);
}

.node__mark,
.node__count {
  flex-shrink: 0;
  font-size: 11px;
  letter-spacing: 0.04em;
}

.node__mark {
  padding-bottom: 1px;
  border-bottom: 1px solid currentColor;
  color: var(--text-regular);

  &.is-sub {
    color: var(--el-color-warning);
  }
  &.is-sum {
    color: var(--el-color-danger);
  }
  &.is-input {
    color: var(--el-color-primary);
  }
  &.is-add {
    color: var(--el-color-success);
  }
}

.node__count {
  color: var(--text-placeholder);
}

.node__input {
  width: min(340px, 100%);
}

.node__side {
  display: flex;
  align-items: center;
  gap: 8px;
}

.node__type {
  width: 104px;
}

.node__ops {
  display: flex;
  gap: 2px;
  min-width: 72px;
  justify-content: flex-end;
  opacity: 0;
  transition: opacity 0.15s ease;

  button {
    height: 26px;
    padding: 0 8px;
    border: none;
    border-radius: 2px;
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
      color: var(--text-white);
    }
  }
}

.node.is-edit .node__ops,
.node__row:focus-within .node__ops {
  opacity: 1;
}

.node__kids {
  position: relative;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    bottom: 8px;
    left: 34px;
    width: 1px;
    background: color-mix(
      in oklab,
      var(--el-color-primary) 28%,
      var(--border-dark)
    );
  }
}

.node.is-l1 > .node__kids::before {
  left: 78px;
}

@media (prefers-reduced-motion: reduce) {
  .node__row,
  .node__toggle span,
  .node__ops {
    transition: none;
  }
}
</style>
