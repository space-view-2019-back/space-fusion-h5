<template>
  <div class="toolbar-panel">
    <div class="toolbar">
      <div
        class="config-trigger"
        role="button"
        tabindex="0"
        @click="emit('open-config')"
        @keydown.enter="emit('open-config')"
        @keydown.space.prevent="emit('open-config')"
      >
        <span class="config-trigger__text">参数配置</span>
      </div>
    </div>

    <div class="group-panel">
      <div class="column-title">
        <div>
          <span>已有分组</span>
          <span class="count-text">{{ savedGroups.length }}</span>
        </div>
      </div>

      <el-input
        v-model.trim="groupSearchText"
        class="column-search"
        clearable
        placeholder="请输入分组名称搜索"
      />

      <div class="group-list">
        <button
          v-for="row in filteredSavedGroups"
          :key="row.id"
          type="button"
          class="group-item"
          :class="{ 'is-active': row.id === activeGroupId }"
          @click="selectGroup(row)"
        >
          <div class="group-meta">
            <div class="group-name">{{ row.name }}</div>
            <div class="group-desc">
              卫星 {{ row.satelliteIds.length }} / 参数
              {{
                new Set(
                  Object.values(row.paramIdMap || {}).flatMap((m) =>
                    Object.keys(m || {})
                  )
                ).size
              }}
            </div>
          </div>
        </button>

        <div v-if="!filteredSavedGroups.length" class="group-empty">
          暂无分组数据
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import PinyinMatch from 'pinyin-match'

import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { storeToRefs } from 'pinia'

import { telemetryCustomParamMonitorStore } from '@/store/modules/telemetryCustomParamMonitor'

import type { SavedGroup } from '../hooks/types'
import {
  DEFAULT_SAVED_GROUP_NAME,
  SAVED_GROUPS_STORAGE_KEY,
} from '../hooks/useParamSelectDialog'

const emit = defineEmits<{
  (e: 'open-config'): void
  (e: 'select-group', group: SavedGroup): void
}>()

const monitorStore = telemetryCustomParamMonitorStore()
const { savedGroup } = storeToRefs(monitorStore)

const groupSearchText = ref('')
const activeGroupId = ref('')
const savedGroups = ref<SavedGroup[]>([])

const filteredSavedGroups = computed(() => {
  const keyword = groupSearchText.value.trim()
  if (!keyword) return savedGroups.value
  return savedGroups.value.filter((item) =>
    PinyinMatch.match(item.name, keyword)
  )
})

function flattenLegacyDataMap(
  dataMap: Record<string, Record<string, string>> | undefined
): Record<string, string> {
  const out: Record<string, string> = {}
  if (!dataMap || typeof dataMap !== 'object') return out
  Object.values(dataMap).forEach((inner) => {
    if (inner && typeof inner === 'object') Object.assign(out, inner)
  })
  return out
}

function normalizeSavedGroupItem(raw: any): SavedGroup | null {
  if (!raw || typeof raw !== 'object') return null
  if (!Array.isArray(raw.satelliteIds)) return null
  let paramIdMap: Record<string, Record<string, string>> = {}
  if (raw.paramIdMap && typeof raw.paramIdMap === 'object') {
    const values = Object.values(raw.paramIdMap)
    const isNested =
      values.length > 0 &&
      values.every((v) => v && typeof v === 'object' && !Array.isArray(v))
    if (isNested) {
      paramIdMap = { ...raw.paramIdMap }
    } else {
      paramIdMap = { ALL: { ...raw.paramIdMap } }
    }
  } else if (raw.dataMap && typeof raw.dataMap === 'object') {
    paramIdMap = { ALL: flattenLegacyDataMap(raw.dataMap) }
  }
  if (!Object.keys(paramIdMap).length) return null
  const rawName = typeof raw.name === 'string' ? raw.name.trim() : ''
  const pv = typeof raw.packageValue === 'string' ? raw.packageValue : ''
  const packageValuesFromStore =
    Array.isArray(raw.packageValues) && raw.packageValues.length > 0
      ? raw.packageValues.map((x: unknown) => String(x)).filter(Boolean)
      : pv
      ? [pv]
      : []
  const out: SavedGroup = {
    id: String(
      raw.id || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    ),
    name: rawName || DEFAULT_SAVED_GROUP_NAME,
    satelliteIds: [...raw.satelliteIds],
    packageValue: pv || packageValuesFromStore[0] || '',
    paramIdMap,
  }
  if (packageValuesFromStore.length >= 1) {
    out.packageValues = packageValuesFromStore
  }
  return out
}

function loadSavedGroups() {
  try {
    const raw = localStorage.getItem(SAVED_GROUPS_STORAGE_KEY)
    if (!raw) {
      savedGroups.value = []
      return
    }
    const parsed = JSON.parse(raw)
    const list = Array.isArray(parsed) ? parsed : []
    savedGroups.value = list
      .map(normalizeSavedGroupItem)
      .filter((g): g is SavedGroup => g !== null)
  } catch {
    savedGroups.value = []
  }
}

function selectGroup(row: SavedGroup) {
  const clonedParamIdMap: Record<string, Record<string, string>> = {}
  const outer = row.paramIdMap || {}
  Object.keys(outer).forEach((satId) => {
    clonedParamIdMap[satId] = { ...(outer[satId] || {}) }
  })
  const plainGroup: SavedGroup = {
    id: String(row.id),
    name: String(row.name || DEFAULT_SAVED_GROUP_NAME),
    satelliteIds: [...(row.satelliteIds || [])],
    packageValue: String(row.packageValue || ''),
    paramIdMap: clonedParamIdMap,
  }
  activeGroupId.value = plainGroup.id
  monitorStore.setSavedGroup(plainGroup)
  emit('select-group', plainGroup)
}

watch(
  () => savedGroup.value?.id,
  (id) => {
    activeGroupId.value = id || ''
  },
  { immediate: true }
)

onMounted(() => {
  loadSavedGroups()
  window.addEventListener('custom-param-groups-updated', loadSavedGroups as any)
})

onBeforeUnmount(() => {
  window.removeEventListener(
    'custom-param-groups-updated',
    loadSavedGroups as any
  )
})
</script>

<style scoped lang="scss">
.toolbar-panel {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-right: 8px;
  box-sizing: border-box;
}

.toolbar {
  width: 100%;
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.config-trigger {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid var(--border-dark);
  background: var(--tb-bg-page);
  color: var(--text-primary);
  font-size: var(--text-12);
  font-weight: 500;
  cursor: pointer;
  user-select: none;
  transition:
    border-color 0.15s ease,
    background-color 0.15s ease;
}

.config-trigger:hover {
  border-color: var(--primary-color);
  background: color-mix(in srgb, var(--primary-color) 8%, var(--tb-bg-page));
}

.config-trigger:active {
  background: color-mix(in srgb, var(--primary-color) 12%, var(--tb-bg-page));
}

.config-trigger:focus-visible {
  outline: 2px solid color-mix(in srgb, var(--primary-color) 25%, #ffffff);
  outline-offset: 2px;
}

.config-trigger__text {
  line-height: 1.2;
}

.group-panel {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px;
  border: 1px solid var(--border-dark);
  border-radius: 8px;
  background: var(--fill-dark);
}

.column-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  color: var(--text-primary);
  font-size: var(--text-12);
  font-weight: 600;
}

.count-text {
  margin-left: 6px;
  font-size: var(--text-12);
  color: var(--text-secondary);
  font-weight: 500;
}

.column-search {
  width: 100%;
}

.group-list {
  flex: 1;
  min-height: 0;
  overflow: auto;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding-right: 2px;
}

.group-item {
  width: 100%;
  border: 1px solid var(--border-dark);
  border-radius: 6px;
  background: var(--tb-bg-page);
  color: inherit;
  cursor: pointer;
  text-align: left;
  transition:
    border-color 0.15s ease,
    background-color 0.15s ease;
  padding: 8px 10px;
}

.group-item:hover {
  border-color: var(--primary-color);
}

.group-item.is-active {
  border-color: var(--primary-color);
  background: color-mix(in srgb, var(--primary-color) 14%, var(--tb-bg-page));
}

.group-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.group-name {
  color: var(--text-primary);
  font-size: var(--text-12);
  line-height: 1.2;
}

.group-desc {
  color: var(--text-placeholder);
  font-size: 11px;
}

.group-empty {
  margin-top: 8px;
  color: var(--text-placeholder);
  font-size: var(--text-12);
  text-align: center;
}
</style>
