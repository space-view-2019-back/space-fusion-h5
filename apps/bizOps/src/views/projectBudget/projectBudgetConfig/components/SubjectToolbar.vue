<template>
  <div class="subject-toolbar">
    <div class="subject-toolbar__left">
      <div class="subject-toolbar__identity">
        <span class="subject-toolbar__label">当前模板</span>
        <span class="subject-toolbar__name">
          {{ templateName || '未选择' }}
        </span>
      </div>

      <FormLabel
        label="科目名称"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="!w-[240px] inline-block"
      >
        <Input
          v-model="searchText"
          clearable
          placeholder="搜索科目名称"
          :disabled="!hasTemplate"
        />
      </FormLabel>
    </div>

    <div class="subject-toolbar__right">
      <Button :disabled="!hasTemplate" @click="emit('preview')">
        预览编制效果
      </Button>
      <Button
        :icon="Plus"
        :disabled="!hasTemplate"
        @click="emit('add')"
      >
        <span class="ml-[4px]">新增科目</span>
      </Button>
      <Button :icon="Upload" @click="emit('import')">
        <span class="ml-[4px]">导入</span>
      </Button>
      <Button
        type="primary"
        :loading="saving"
        :disabled="!hasTemplate || !hasDirty"
        @click="emit('save')"
      >
        保存{{ dirtyCount > 0 ? `（${dirtyCount}）` : '' }}
      </Button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Plus, Upload } from '@element-plus/icons-vue'

import { computed } from 'vue'

import { Button, FormLabel, Input } from '@monorepo/ui'

const props = withDefaults(
  defineProps<{
    searchText: string
    templateName?: string
    hasTemplate: boolean
    hasDirty?: boolean
    dirtyCount?: number
    saving?: boolean
  }>(),
  {
    hasDirty: false,
    dirtyCount: 0,
    saving: false,
  }
)

const emit = defineEmits<{
  (e: 'update:searchText', value: string): void
  (e: 'add'): void
  (e: 'preview'): void
  (e: 'import'): void
  (e: 'save'): void
}>()

const searchText = computed({
  get: () => props.searchText,
  set: (val) => emit('update:searchText', val),
})
</script>

<style lang="scss" scoped>
.subject-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 16px;
  border-radius: 8px;
  background-color: var(--fill-dark);
}

.subject-toolbar__left {
  display: flex;
  flex: 1;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px 24px;
  min-width: 0;
}

.subject-toolbar__identity {
  display: flex;
  align-items: baseline;
  gap: 8px;
  min-width: 0;
}

.subject-toolbar__label {
  flex-shrink: 0;
  font-size: 12px;
  color: var(--text-secondary);
}

.subject-toolbar__name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
}

.subject-toolbar__right {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 8px;
}
</style>
