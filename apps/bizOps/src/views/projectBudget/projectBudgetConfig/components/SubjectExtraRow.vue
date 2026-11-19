<template>
  <div
    class="outline-row__extra"
    :style="{ '--depth': Math.max((node.level || 1) - 1, 0) }"
  >
    <Input
      :model-value="codeDraft"
      clearable
      maxlength="32"
      placeholder="科目编码（选填）"
      class="outline-row__code"
      @update:model-value="onCodeChange"
      @blur="emitExtra"
    />
    <label
      class="outline-row__allow"
      title="开启后，填报时用户可自定义二级明细（如星敏感器），明细不进模板"
    >
      <Switch
        :model-value="!!node.allowDetail"
        size="small"
        @change="onAllowDetailChange"
      />
      <span>允许明细</span>
    </label>
    <Input
      :model-value="aliasDraft"
      clearable
      maxlength="100"
      placeholder="匹配别名，| 分隔"
      class="outline-row__alias"
      @update:model-value="onAliasChange"
      @blur="emitExtra"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'

import { Input, Switch } from '@monorepo/ui'

import type { OutlineNode } from '../hooks/useSubjectOutline'

const props = defineProps<{
  node: OutlineNode
}>()

const emit = defineEmits<{
  (
    e: 'save-extra',
    patch: Partial<Pick<OutlineNode, 'code' | 'allowDetail' | 'matchAlias'>>
  ): void
}>()

// 编码 / 别名走本地草稿，保证输入框受控值随输入实时更新；
// 失焦或切换开关时再通过 save-extra 落到节点上。
const codeDraft = ref(props.node.code || '')
const aliasDraft = ref(props.node.matchAlias || '')

watch(
  () => props.node.code,
  (val) => {
    codeDraft.value = val || ''
  }
)

watch(
  () => props.node.matchAlias,
  (val) => {
    aliasDraft.value = val || ''
  }
)

const onCodeChange = (val: string) => {
  codeDraft.value = val
}

const onAliasChange = (val: string) => {
  aliasDraft.value = val
}

const emitExtra = () => {
  emit('save-extra', {
    code: codeDraft.value,
    matchAlias: aliasDraft.value,
    allowDetail: props.node.allowDetail ? 1 : 0,
  })
}

const onAllowDetailChange = (val: boolean | string | number) => {
  emit('save-extra', {
    code: codeDraft.value,
    matchAlias: aliasDraft.value,
    allowDetail: val ? 1 : 0,
  })
}
</script>

<style lang="scss" scoped>
.outline-row__extra {
  --pad: calc(var(--depth) * 22px);
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 12px 8px calc(56px + var(--pad));
  border-bottom: 1px solid
    color-mix(in oklab, var(--text-primary) 6%, transparent);
}

.outline-row__code {
  width: 140px;
  flex-shrink: 0;
}

.outline-row__allow {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
  font-size: 12px;
  color: var(--text-secondary);
  cursor: pointer;
  user-select: none;
}

.outline-row__alias {
  flex: 1;
  min-width: 160px;
}
</style>
