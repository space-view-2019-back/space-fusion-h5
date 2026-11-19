<template>
  <aside class="template-panel">
    <div class="template-panel__header">
      <div class="template-panel__title">预算模板</div>
      <Button type="primary" size="small" :icon="Plus" @click="emit('create')">
        新建
      </Button>
    </div>

    <div class="template-panel__search">
      <Input
        v-model="keyword"
        clearable
        placeholder="搜索模板名称"
        @input="handleSearch"
        @clear="handleSearch"
      />
    </div>

    <div v-loading="loading" class="template-panel__list">
      <div
        v-if="!loading && filteredList.length === 0"
        class="template-panel__empty"
      >
        {{ keyword ? '未找到匹配模板' : '暂无模板，点击右上角新建' }}
      </div>

      <button
        v-for="item in filteredList"
        :key="String(item.id)"
        type="button"
        class="template-item"
        :class="{ 'is-active': String(item.id) === String(selectedId) }"
        @click="emit('select', item)"
      >
        <div class="template-item__main">
          <div class="template-item__name" :title="item.name">
            {{ item.name }}
          </div>
          <div class="template-item__meta">
            <span class="template-item__type">
              {{ item.projectTypeName || '通用' }}
            </span>
            <span
              v-if="item.remark"
              class="template-item__remark"
              :title="item.remark"
            >
              {{ item.remark }}
            </span>
          </div>
        </div>
        <div class="template-item__ops" @click.stop>
          <Button type="primary" link size="small" @click="emit('edit', item)">
            编辑
          </Button>
          <Popconfirm
            title="确认删除该预算模板？删除后不可恢复。"
            width="260"
            @confirm="emit('remove', item)"
          >
            <template #reference>
              <Button type="danger" link size="small">删除</Button>
            </template>
          </Popconfirm>
        </div>
      </button>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { BudgetTemplateVO } from '@bizOps/api/budget-template'
import { Plus } from '@element-plus/icons-vue'

import { computed, ref } from 'vue'

import { Button, Input, Popconfirm } from '@monorepo/ui'

const props = defineProps<{
  list: BudgetTemplateVO[]
  loading?: boolean
  selectedId?: number | string | null
}>()

const emit = defineEmits<{
  (e: 'select', item: BudgetTemplateVO): void
  (e: 'create'): void
  (e: 'edit', item: BudgetTemplateVO): void
  (e: 'remove', item: BudgetTemplateVO): void
}>()

const keyword = ref('')
const searchKeyword = ref('')

const filteredList = computed(() => {
  const kw = searchKeyword.value.trim().toLowerCase()
  if (!kw) return props.list
  return props.list.filter((item) =>
    String(item.name || '')
      .toLowerCase()
      .includes(kw)
  )
})

const handleSearch = () => {
  searchKeyword.value = keyword.value
}
</script>

<style lang="scss" scoped>
.template-panel {
  display: flex;
  flex-direction: column;
  width: 280px;
  min-width: 280px;
  height: 100%;
  overflow: hidden;
  border-radius: 8px;
  background: var(--fill-dark);
}

.template-panel__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px 8px;
}

.template-panel__title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}

.template-panel__search {
  padding: 0 12px 8px;
}

.template-panel__list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 0 8px 12px;
}

.template-panel__empty {
  padding: 24px 12px;
  font-size: 13px;
  color: var(--text-regular);
  text-align: center;
}

.template-item {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  margin-bottom: 4px;
  padding: 10px 10px;
  border: 1px solid transparent;
  border-radius: 6px;
  background: transparent;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease;

  &:hover {
    background: var(--fill-light);

    .template-item__ops {
      opacity: 1;
    }
  }

  &.is-active {
    border-color: var(--el-color-primary);
    background: var(--primary-color-9);
  }
}

.template-item__main {
  flex: 1;
  min-width: 0;
}

.template-item__name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13px;
  font-weight: 500;
  color: var(--text-primary);
}

.template-item__meta {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 2px;
  min-width: 0;
}

.template-item__type {
  flex-shrink: 0;
  padding: 0 6px;
  border-radius: 4px;
  background: color-mix(in oklab, var(--el-color-primary) 12%, transparent);
  color: var(--el-color-primary);
  font-size: 11px;
  line-height: 18px;
}

.template-item__remark {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
  color: var(--text-placeholder);
}

.template-item__ops {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  opacity: 0;
  transition: opacity 0.15s ease;
}

.template-item.is-active .template-item__ops {
  opacity: 1;
}
</style>
