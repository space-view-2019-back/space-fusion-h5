<template>
  <div class="dict-table">
    <div class="dict-table__main">
      <vxe-table
        stripe
        border="none"
        show-header-overflow
        :data="tableData"
        :row-config="{
          isCurrent: true,
          isHover: true,
          useKey: true,
          height: 52,
        }"
        :column-config="{ resizable: true }"
        :loading="tableLoading"
        align="center"
      >
        <vxe-column type="seq" width="64" fixed="left" title="序号" />
        <vxe-column
          field="name"
          title="字典名称"
          min-width="160"
          align="left"
          show-overflow="tooltip"
        />
        <vxe-column
          field="label"
          title="标签"
          width="140"
          align="left"
          show-overflow="tooltip"
        />
        <vxe-column
          field="value"
          title="值"
          min-width="280"
          align="left"
          class-name="dict-value-col"
          :show-overflow="false"
        >
          <template #default="{ row }">
            <div class="value-cell" :title="formatValueCell(row).tip">
              <template v-if="formatValueCell(row).mode === 'select'">
                <Tag
                  v-for="item in formatValueCell(row).items || []"
                  :key="`${row.id}-${item}`"
                  :title="item"
                  size="small"
                  type="info"
                  effect="plain"
                  class="value-tag"
                >
                  {{ item }}
                </Tag>
                <span
                  v-if="(formatValueCell(row).rest || 0) > 0"
                  class="value-more"
                >
                  +{{ formatValueCell(row).rest }}
                </span>
              </template>
              <span
                v-else-if="formatValueCell(row).mode === 'json'"
                class="value-summary"
              >
                {{ formatValueCell(row).text }}
              </span>
              <span v-else class="value-text">
                {{ formatValueCell(row).text }}
              </span>
            </div>
          </template>
        </vxe-column>
        <vxe-column field="type" title="类型" width="110">
          <template #default="{ row }">
            <Tag :type="getTypeTagType(row.type)" effect="plain">
              {{ row.typeDesc || getCustomDictTypeLabel(row.type) }}
            </Tag>
          </template>
        </vxe-column>
        <vxe-column title="操作" width="140" fixed="right">
          <template #default="{ row }">
            <Button type="primary" link @click="handleEdit(row)">编辑</Button>
            <Popconfirm
              :title="`是否确认删除【${row.name || row.label || row.id}】？`"
              width="220"
              @confirm="handleDelete(row)"
            >
              <template #reference>
                <Button type="danger" link :loading="row.deleteLoading">
                  删除
                </Button>
              </template>
            </Popconfirm>
          </template>
        </vxe-column>
      </vxe-table>
    </div>

    <div class="dict-table__footer">
      <Pagination
        v-model:current-page="current"
        v-model:page-size="pageSize"
        size="small"
        :total="total"
        :page-sizes="[10, 20, 30]"
        @change="updateTable"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  CustomDictTypeEnum,
  CustomDictVO,
  deleteCustomDictApi,
  getCustomDictListPageApi,
  getCustomDictTypeLabel,
  normalizeCustomDictType,
  QueryCustomDictDTO,
} from '@bizOps/api/customDict'

import { onMounted, onUnmounted, ref } from 'vue'

import { ElMessage } from 'element-plus'

import { Button, Pagination, Popconfirm, Tag } from '@monorepo/ui'

import eventbus from '@/utils/eventbus'

interface ValueCellView {
  mode: 'text' | 'select' | 'json'
  text: string
  tip: string
  items?: string[]
  rest?: number
}

const current = ref(1)
const pageSize = ref(20)
const total = ref(0)
const searchParams = ref<QueryCustomDictDTO>({})
const tableLoading = ref(false)
const tableData = ref<CustomDictVO[]>([])

onMounted(async () => {
  eventbus.$on('queryCustomDictTable', async () => {
    await updateTable()
  })
  eventbus.$on('searchCustomDict', async (params: QueryCustomDictDTO) => {
    searchParams.value = params || {}
    current.value = 1
    await updateTable()
  })
  await updateTable()
})

onUnmounted(() => {
  eventbus.$off('queryCustomDictTable')
  eventbus.$off('searchCustomDict')
})

const updateTable = async () => {
  tableLoading.value = true
  try {
    const { status, info } = await getCustomDictListPageApi({
      current: current.value,
      size: pageSize.value,
      ...searchParams.value,
    })
    if (status) {
      tableData.value = info?.records || []
      total.value = info?.total || 0
    }
  } catch (error) {
    console.error('获取自定义字典列表失败:', error)
  } finally {
    tableLoading.value = false
  }
}

const getTypeTagType = (type?: string | number) => {
  const normalized = normalizeCustomDictType(type)
  if (normalized === CustomDictTypeEnum.SELECT) return 'primary'
  if (normalized === CustomDictTypeEnum.JSON) return 'success'
  return 'info'
}

const parseJsonSafe = (raw?: string) => {
  if (!raw) return null
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

const computeValueCell = (row: CustomDictVO): ValueCellView => {
  const raw = row.value || ''
  const type = normalizeCustomDictType(row.type)

  if (type === CustomDictTypeEnum.SELECT) {
    const parsed = parseJsonSafe(raw)
    if (Array.isArray(parsed) && parsed.length) {
      const labels = parsed
        .map((item) => String(item?.label ?? item?.value ?? '').trim())
        .filter(Boolean)
      if (labels.length) {
        return {
          mode: 'select',
          text: '',
          tip: raw,
          items: labels.slice(0, 3),
          rest: Math.max(labels.length - 3, 0),
        }
      }
    }
  }

  if (type === CustomDictTypeEnum.JSON) {
    const parsed = parseJsonSafe(raw)
    let text = raw ? '对象配置' : '-'
    if (Array.isArray(parsed)) {
      text = `对象数组 · ${parsed.length} 项`
    } else if (parsed && typeof parsed === 'object') {
      text = `对象 · ${Object.keys(parsed).length} 个字段`
    }
    return { mode: 'json', text, tip: raw }
  }

  return { mode: 'text', text: raw || '-', tip: raw }
}

// 同一行在一次渲染中会被多次引用，缓存避免重复 JSON.parse
const valueCellCache = new WeakMap<CustomDictVO, ValueCellView>()

const formatValueCell = (row: CustomDictVO): ValueCellView => {
  const cached = valueCellCache.get(row)
  if (cached) return cached
  const view = computeValueCell(row)
  valueCellCache.set(row, view)
  return view
}

const handleEdit = (row: CustomDictVO) => {
  eventbus.$emit('openCustomDictDialog', { mode: 'edit', row })
}

const handleDelete = async (row: CustomDictVO) => {
  if (!row.id) return
  row.deleteLoading = true
  try {
    const { status } = await deleteCustomDictApi({ dataId: row.id })
    if (status) {
      ElMessage.success('删除成功')
      await updateTable()
    }
  } catch (error) {
    console.error('删除自定义字典失败:', error)
  } finally {
    row.deleteLoading = false
  }
}
</script>

<style lang="scss" scoped>
.dict-table {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 8px;
  min-height: 0;
}

.dict-table__main {
  flex: 1;
  min-width: 0;
  min-height: 0;
  overflow: auto;
}

.dict-table__footer {
  display: flex;
  flex-shrink: 0;
  justify-content: center;
  padding: 4px 0 0;
}

.value-cell {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  width: 100%;
  min-width: 0;
}

.value-tag {
  max-width: 120px;
  min-width: 0;
  overflow: hidden;

  :deep(.el-tag__content) {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.value-more {
  color: var(--text-secondary, #909399);
  font-size: 12px;
}

.value-summary {
  color: var(--text-regular, #606266);
  font-size: 13px;
}

.value-text {
  display: -webkit-box;
  overflow: hidden;
  width: 100%;
  min-width: 0;
  color: var(--text-regular, #606266);
  font-size: 13px;
  line-height: 1.4;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  word-break: break-word;
}

/* 值列由单元格自行控制换行与截断，需覆盖 vxe 默认的 nowrap 包裹层 */
:deep(.dict-value-col) {
  .vxe-cell--wrapper {
    width: 100%;
    min-width: 0;
  }
}
</style>
