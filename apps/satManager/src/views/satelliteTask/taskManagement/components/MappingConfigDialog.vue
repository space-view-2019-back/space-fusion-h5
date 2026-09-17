<template>
  <Dialog
    v-model:visible="visible"
    title="映射配置"
    width="620px"
    :fullscreen="false"
    :append-to-body="true"
    :close-on-click-modal="false"
    :align-center="true"
    destroy-on-close
    class="mapping-config-dialog"
    body-class="mapping-config-dialog-body"
    @close="handleClose"
  >
    <div v-loading="loading" class="mapping-body">
      <div class="mapping-toolbar">
        <div class="mapping-tabs">
          <button
            type="button"
            class="mapping-tabs__item"
            :class="{ 'is-active': activeTab === 'code' }"
            @click="switchTab('code')"
          >
            卫星代号
            <span class="mapping-tabs__badge">{{ codeRows.length }}</span>
          </button>
          <button
            type="button"
            class="mapping-tabs__item"
            :class="{ 'is-active': activeTab === 'name' }"
            @click="switchTab('name')"
          >
            卫星名称
            <span class="mapping-tabs__badge">{{ nameRows.length }}</span>
          </button>
        </div>
        <div class="mapping-toolbar__right">
          <el-input
            v-model="keyword"
            size="small"
            clearable
            class="mapping-filter"
            :placeholder="`搜索${currentMeta.sourceLabel} / ${currentMeta.targetLabel}`"
          />
          <Button type="primary" size="small" @click="addRow(activeTab)">
            添加映射
          </Button>
        </div>
      </div>

      <div class="mapping-table">
        <div class="mapping-table__head">
          <span>{{ currentMeta.sourceLabel }}</span>
          <span class="mapping-table__arrow" />
          <span>{{ currentMeta.targetLabel }}</span>
          <span class="mapping-table__action-label">操作</span>
        </div>

        <div
          v-if="filteredRows.length"
          ref="tableBodyRef"
          class="mapping-table__body"
        >
          <div
            v-for="row in filteredRows"
            :key="row.id"
            class="mapping-table__row"
            :class="{ 'is-editing': row.editing }"
          >
            <template v-if="row.editing">
              <el-input
                :ref="(el) => setKeyInputRef(row.id, el)"
                v-model="row.key"
                size="small"
                clearable
                :placeholder="currentMeta.sourcePlaceholder"
              />
              <span class="mapping-table__arrow">→</span>
              <el-input
                v-model="row.value"
                size="small"
                clearable
                :placeholder="currentMeta.targetPlaceholder"
              />
            </template>
            <template v-else>
              <span class="cell-text" :title="row.key">{{
                row.key || '—'
              }}</span>
              <span class="mapping-table__arrow">→</span>
              <span class="cell-text" :title="row.value">{{
                row.value || '—'
              }}</span>
            </template>

            <div class="row-actions">
              <button
                type="button"
                class="row-btn row-btn--primary"
                @click="toggleEdit(row)"
              >
                {{ row.editing ? '完成' : '编辑' }}
              </button>
              <button
                type="button"
                class="row-btn row-btn--danger"
                @click="removeRow(row.id)"
              >
                删除
              </button>
            </div>
          </div>
        </div>

        <div v-else class="mapping-table__empty">
          <template v-if="currentRows.length && keyword.trim()">
            <p>未找到匹配「{{ keyword.trim() }}」的映射</p>
            <Button size="small" @click="keyword = ''">清空筛选</Button>
          </template>
          <template v-else>
            <p>暂无映射记录</p>
            <Button type="primary" size="small" @click="addRow(activeTab)">
              添加映射
            </Button>
          </template>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <Button size="small" @click="handleClose">取消</Button>
        <Button
          type="primary"
          size="small"
          :loading="currentSaving"
          @click="handleSave(activeTab)"
        >
          保存
        </Button>
      </div>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { computed, nextTick, reactive, ref } from 'vue'

import { ElMessage, ElMessageBox } from 'element-plus'

import { Button, Dialog } from '@monorepo/ui'

import DataTransTaskVerifyModel from '@/api/sat-basic/DataTransTaskVerifyModel'

interface MappingRow {
  id: string
  key: string
  value: string
  editing: boolean
}

type MappingType = 'code' | 'name'

let rowId = 0
const createRow = (
  key = '',
  value = '',
  editing = false
): MappingRow => ({
  id: `m-${++rowId}`,
  key,
  value,
  editing,
})

const META: Record<
  MappingType,
  {
    sourceLabel: string
    targetLabel: string
    sourcePlaceholder: string
    targetPlaceholder: string
  }
> = {
  code: {
    sourceLabel: '原始代号',
    targetLabel: '系统代号',
    sourcePlaceholder: 'Excel / 外部代号',
    targetPlaceholder: '系统卫星代号',
  },
  name: {
    sourceLabel: '原始名称',
    targetLabel: '系统名称',
    sourcePlaceholder: 'Excel / 外部名称',
    targetPlaceholder: '系统卫星名称',
  },
}

const visible = ref(false)
const loading = ref(false)
const savingCode = ref(false)
const savingName = ref(false)
const activeTab = ref<MappingType>('code')
const keyword = ref('')
const tableBodyRef = ref<HTMLElement>()
const keyInputRefs = ref<Record<string, any>>({})

const codeRows = reactive<MappingRow[]>([])
const nameRows = reactive<MappingRow[]>([])

const currentRows = computed(() =>
  activeTab.value === 'code' ? codeRows : nameRows
)
const currentMeta = computed(() => META[activeTab.value])
const currentSaving = computed(() =>
  activeTab.value === 'code' ? savingCode.value : savingName.value
)

const filteredRows = computed(() => {
  const q = keyword.value.trim().toLowerCase()
  if (!q) return currentRows.value
  return currentRows.value.filter((row) => {
    if (row.editing) return true
    return (
      row.key.toLowerCase().includes(q) || row.value.toLowerCase().includes(q)
    )
  })
})

const setKeyInputRef = (id: string, el: any) => {
  if (el) {
    keyInputRefs.value[id] = el
  } else {
    delete keyInputRefs.value[id]
  }
}

const switchTab = (type: MappingType) => {
  activeTab.value = type
  keyword.value = ''
}

const mapToRows = (map: Record<string, string> | null | undefined) => {
  const rows: MappingRow[] = []
  if (map && typeof map === 'object') {
    Object.entries(map).forEach(([key, value]) => {
      rows.push(createRow(key, value ?? '', false))
    })
  }
  return rows
}

const rowsToMap = (rows: MappingRow[]) => {
  const map: Record<string, string> = {}
  const keys = new Set<string>()
  for (const row of rows) {
    const key = row.key?.trim()
    if (!key) continue
    if (keys.has(key)) {
      throw new Error(`存在重复的键：${key}`)
    }
    keys.add(key)
    map[key] = row.value?.trim() ?? ''
  }
  return map
}

const replaceRows = (target: MappingRow[], next: MappingRow[]) => {
  target.splice(0, target.length, ...next)
}

const loadMappings = async () => {
  loading.value = true
  try {
    const [codeRes, nameRes] = await Promise.all([
      DataTransTaskVerifyModel.getSatelliteCodeMapping(),
      DataTransTaskVerifyModel.getSatelliteNameMapping(),
    ])
    replaceRows(codeRows, mapToRows(codeRes?.info))
    replaceRows(nameRows, mapToRows(nameRes?.info))
  } catch (e: any) {
    ElMessage.error(e?.message || '加载映射失败')
  } finally {
    loading.value = false
  }
}

const focusFirstColumn = async (rowId: string) => {
  await nextTick()
  tableBodyRef.value?.scrollTo({ top: 0, behavior: 'smooth' })
  await nextTick()
  keyInputRefs.value[rowId]?.focus?.()
}

const addRow = async (type: MappingType) => {
  keyword.value = ''
  const rows = type === 'code' ? codeRows : nameRows
  const row = createRow('', '', true)
  rows.unshift(row)
  await focusFirstColumn(row.id)
}

const toggleEdit = async (row: MappingRow) => {
  row.editing = !row.editing
  if (row.editing) {
    await nextTick()
    keyInputRefs.value[row.id]?.focus?.()
  }
}

const removeRow = async (id: string) => {
  const rows = activeTab.value === 'code' ? codeRows : nameRows
  const index = rows.findIndex((item) => item.id === id)
  if (index < 0) return

  const row = rows[index]
  const hasContent = Boolean(row.key?.trim() || row.value?.trim())
  if (hasContent) {
    try {
      await ElMessageBox.confirm('确定删除该映射配置？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      })
    } catch {
      return
    }
  }

  rows.splice(index, 1)
}

const handleSave = async (type: MappingType) => {
  const rows = type === 'code' ? codeRows : nameRows
  const saving = type === 'code' ? savingCode : savingName
  let map: Record<string, string>
  try {
    map = rowsToMap(rows)
  } catch (e: any) {
    ElMessage.warning(e?.message || '映射数据不合法')
    return
  }

  saving.value = true
  try {
    const res =
      type === 'code'
        ? await DataTransTaskVerifyModel.updateSatelliteCodeMapping(map)
        : await DataTransTaskVerifyModel.updateSatelliteNameMapping(map)
    if (!res?.status && res?.info == null) {
      throw new Error(res?.msg || '保存失败')
    }
    if (res?.info) {
      replaceRows(rows, mapToRows(res.info))
    } else {
      rows.forEach((row) => {
        row.editing = false
      })
    }
    ElMessage.success(type === 'code' ? '代号映射已保存' : '名称映射已保存')
    handleClose()
  } catch (e: any) {
    ElMessage.error(e?.message || '保存失败')
  } finally {
    saving.value = false
  }
}

const handleClose = () => {
  visible.value = false
  activeTab.value = 'code'
  keyword.value = ''
  replaceRows(codeRows, [])
  replaceRows(nameRows, [])
}

const open = async () => {
  visible.value = true
  activeTab.value = 'code'
  keyword.value = ''
  await loadMappings()
}

defineExpose({ open })
</script>

<style scoped lang="scss">
.mapping-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-height: 360px;
}

.mapping-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.mapping-toolbar__right {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.mapping-filter {
  width: 220px;

  :deep(.el-input__wrapper) {
    border-radius: 4px;
  }
}

.mapping-tabs {
  display: inline-flex;
  gap: 4px;
  padding: 3px;
  border-radius: 6px;
  background: var(--fill-darker);
}

.mapping-tabs__item {
  height: 28px;
  padding: 0 12px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: var(--text-secondary);
  font-size: 13px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: background 0.15s ease, color 0.15s ease;

  &:hover {
    color: var(--text-primary);
  }

  &.is-active {
    background: var(--bg-page, #fff);
    color: var(--text-primary);
    font-weight: 500;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06);

    .mapping-tabs__badge {
      background: color-mix(in srgb, var(--el-color-primary) 14%, transparent);
      color: var(--el-color-primary);
    }
  }
}

.mapping-tabs__badge {
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 9px;
  background: var(--fill-dark);
  color: var(--text-secondary);
  font-size: 11px;
  line-height: 18px;
  text-align: center;
}

.mapping-table {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  border: 1px solid var(--border-lighter);
  border-radius: 6px;
  overflow: hidden;
  background: var(--bg-page, #fff);
}

.mapping-table__head,
.mapping-table__row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 28px minmax(0, 1fr) 96px;
  gap: 8px;
  align-items: center;
  padding: 0 12px;
}

.mapping-table__head {
  height: 36px;
  background: var(--fill-dark);
  border-bottom: 1px solid var(--border-lighter);
  font-size: 12px;
  font-weight: 500;
  color: var(--text-secondary);
}

.mapping-table__action-label {
  text-align: right;
}

.mapping-table__arrow {
  text-align: center;
  color: var(--text-secondary);
  font-size: 12px;
  opacity: 0.55;
}

.mapping-table__body {
  flex: 1;
  min-height: 0;
  max-height: 380px;
  overflow: auto;
}

.mapping-table__row {
  min-height: 40px;
  border-bottom: 1px solid var(--border-lighter);
  transition: background 0.12s ease;

  &:nth-child(even) {
    background: color-mix(in srgb, var(--fill-dark) 55%, transparent);
  }

  &:last-child {
    border-bottom: none;
  }

  &:hover {
    background: color-mix(in srgb, var(--el-color-primary) 5%, transparent);
  }

  &.is-editing {
    background: color-mix(in srgb, var(--el-color-primary) 7%, transparent);
  }
}

.cell-text {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13px;
  color: var(--text-primary);
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.01em;
}

.mapping-table__empty {
  flex: 1;
  min-height: 220px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: var(--text-secondary);
  font-size: 13px;

  p {
    margin: 0;
  }
}

.row-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
}

.row-btn {
  border: none;
  background: transparent;
  padding: 0;
  font-size: 12px;
  cursor: pointer;
  line-height: 1;

  &--primary {
    color: var(--el-color-primary);

    &:hover {
      opacity: 0.8;
    }
  }

  &--danger {
    color: var(--el-color-danger);

    &:hover {
      opacity: 0.8;
    }
  }
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
</style>

<style lang="scss">
.mapping-config-dialog-body {
  padding: 12px 16px 8px !important;
}
</style>
