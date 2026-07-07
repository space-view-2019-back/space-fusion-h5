<template>
  <Dialog
    v-model:visible="visible"
    width="680px"
    title="参数配置"
    append-to-body
    class="group-config-dialog"
  >
    <div class="group-config-content">
      <div class="config-section">
        <div class="action-row">
          <el-button size="small" @click="emit('importGroup')">
            导入配置
          </el-button>
          <el-button
            v-if="selectedGroupIds.length"
            size="small"
            @click="emit('exportSelected')"
          >
            批量导出
          </el-button>
        </div>

        <div class="search-box">
          <el-input
            :model-value="groupSearchText"
            class="selector-input"
            clearable
            placeholder="搜索配置名称"
            @update:model-value="emit('update:groupSearchText', $event)"
          />
        </div>
        <div>
          <div class="section-desc">点击使用配置参数</div>
        </div>
        <div
          class="config-list"
          :style="{ maxHeight: '400px', padding: '4px' }"
        >
          <div
            v-for="row in savedGroups"
            :key="row.id"
            class="config-item"
            :class="{ active: row.id === activeGroupId }"
            @click="emit('selectGroup', { row })"
          >
            <label class="native-check-wrap" @click.stop>
              <input
                class="native-check"
                type="checkbox"
                :checked="selectedGroupIds.includes(row.id)"
                @change="emit('toggleGroup', row, $event)"
              />
            </label>
            <div class="config-info">
              <div class="config-name">{{ row.name }}</div>
              <div class="config-meta">
                <span class="meta-item">
                  <span class="meta-label">卫星</span>
                  <span class="meta-value">
                    {{ row.satelliteIds.length }}
                  </span>
                </span>
                <span class="meta-item">
                  <span class="meta-label">参数</span>
                  <span class="meta-value">
                    {{ getSavedGroupParamCount(row) }}
                  </span>
                </span>
              </div>
            </div>
            <div class="config-actions">
              <button
                class="icon-button"
                type="button"
                title="导出分组"
                @click.stop="emit('exportGroup', row)"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
              </button>
              <el-popconfirm
                title="确认删除该分组吗？"
                @confirm="emit('removeGroup', row.id)"
                @click.stop
              >
                <template #reference>
                  <button
                    class="icon-button danger"
                    type="button"
                    title="删除分组"
                    @click.stop
                  >
                    ×
                  </button>
                </template>
              </el-popconfirm>
            </div>
          </div>

          <div v-if="!savedGroups.length" class="empty-state">
            <strong>暂无分组</strong>
            <span>保存分组后会显示在这里</span>
          </div>
        </div>
      </div>
    </div>
  </Dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue'

import { Dialog } from '@monorepo/ui'

import type { SavedGroup } from '../hooks/types'

const props = defineProps<{
  modelValue: boolean
  savedGroups: SavedGroup[]
  selectedGroupIds: string[]
  activeGroupId: string
  groupSearchText: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'update:groupSearchText', value: string): void
  (e: 'importGroup'): void
  (e: 'toggleGroup', row: SavedGroup, event: Event): void
  (e: 'exportGroup', row: SavedGroup): void
  (e: 'exportSelected'): void
  (e: 'removeGroup', id: string): void
  (e: 'selectGroup', payload: { row: SavedGroup }): void
}>()

const visible = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value),
})

function getSavedGroupParamCount(row: SavedGroup) {
  return new Set(
    Object.values(row.paramIdMap || {}).flatMap((m) => Object.keys(m || {}))
  ).size
}
</script>

<style scoped lang="scss">
.group-config-content {
  padding: 4px 0;
}

.config-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.section-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.section-title {
  font-size: var(--text-14);
  font-weight: 700;
  line-height: 1.4;
}

.section-desc {
  margin-top: 2px;
  color: var(--text-regular);
  font-size: var(--text-12);
}

.count {
  flex: none;
  color: var(--text-regular);
  font-size: var(--text-12);

  b {
    color: var(--el-color-primary);
    font-size: 18px;
  }
}

.action-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.search-box {
  position: relative;
}

.config-list {
  overflow: auto;
  padding-right: 2px;
}

.config-item {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 72px;
  padding: 10px;
  margin-bottom: 8px;
  border: 1px solid transparent;
  border-radius: 12px;
  background: var(--fill-light);
  cursor: pointer;
  transition:
    border-color 0.18s ease,
    background-color 0.18s ease,
    transform 0.18s ease;

  &:hover,
  &.active {
    border-color: var(--el-color-primary);
    background: var(--primary-color-9);
    transform: translateY(-1px);
  }
}

.config-info {
  flex: 1;
  min-width: 0;
}

.config-name {
  overflow: hidden;
  color: var(--text-primary);
  font-size: var(--text-13);
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.config-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
}

.meta-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 22px;
  padding: 0 8px;
  border-radius: 999px;
  background: var(--fill-light);
  color: var(--text-regular);
  font-size: 11px;
}

.meta-value {
  color: var(--el-color-primary);
}

.native-check-wrap {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--text-regular);
  font-size: var(--text-12);
  user-select: none;
}

.native-check {
  width: 14px;
  height: 14px;
  accent-color: var(--el-color-primary);
}

.config-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.icon-button {
  width: 24px;
  height: 24px;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 50%;
  background: var(--fill-light);
  color: var(--text-regular);
  cursor: pointer;
  transition:
    color 0.18s ease,
    background-color 0.18s ease;

  &:hover {
    color: var(--text-primary);
    background: var(--primary-color-9);
  }

  &.danger:hover {
    color: var(--error-color);
    background: rgb(255 107 107 / 16%);
  }
}

.empty-state {
  height: 100%;
  min-height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 6px;
  color: var(--text-placeholder);
  font-size: var(--text-12);
  text-align: center;

  strong {
    color: var(--text-regular);
    font-size: var(--text-13);
  }
}
</style>
