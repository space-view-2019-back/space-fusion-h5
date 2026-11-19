<template>
  <div
    class="budget-reporting-container"
    ref="containerRef"
    v-loading="loading"
  >
    <div v-if="loadError" class="budget-reporting-empty">{{ loadError }}</div>
    <div
      v-else-if="!loading && !treeData.length"
      class="budget-reporting-empty"
    >
      暂无预览数据，请先配置并保存一级科目
    </div>
    <el-table
      v-else
      ref="tableRef"
      class="budget-main-table"
      :data="treeData"
      row-key="_uniqueId"
      :tree-props="{ children: 'children' }"
      :indent="0"
      :height="tableHeight"
      :row-class-name="getMainRowClassName"
      header-cell-class-name="budget-main-header"
    >
      <!-- 科目列：columnId=2 不展示表头，明细编辑并入一级科目列 -->
      <el-table-column
        v-for="col in visibleSubjectColumns"
        :key="col.field"
        :prop="col.field"
        :label="col.label"
        :min-width="col.minWidth"
        align="left"
      >
        <template #default="{ row }">
          <template v-if="col.role === COLUMN_ROLE.PARENT">
            <!-- columnId=2 隐藏后，明细操作落在一级科目列 -->
            <div
              v-if="isChildRow(row) && hiddenDetailColumn"
              class="detail-cell"
            >
              <span class="detail-index" :title="`明细 ${getChildIndex(row)}`">
                {{ formatChildIndex(row) }}
              </span>
              <el-autocomplete
                v-if="canEditDetail(row)"
                v-model="row[hiddenDetailColumn.field]"
                class="detail-cell__input"
                clearable
                placeholder="自定义明细，如星敏感器"
                :fetch-suggestions="
                  (query, cb) => fetchDetailSuggestions(row, query, cb)
                "
                @update:model-value="
                  (val) =>
                    onDetailNameChange(row, hiddenDetailColumn.field, val)
                "
                @focus="
                  normalizeDetailPlaceholder(row, hiddenDetailColumn.field)
                "
              />
              <span v-else class="detail-cell__text">
                {{ displayDetail(row[hiddenDetailColumn.field]) }}
              </span>
              <Popconfirm
                v-if="canRemoveDetail(row)"
                title="确认删除该明细？"
                @confirm="handleRemoveDetail(row)"
              >
                <template #reference>
                  <Button :icon="Delete" type="danger" link size="small" />
                </template>
              </Popconfirm>
            </div>
            <div v-else class="subject-cell">
              <button
                v-if="hasChildren(row)"
                type="button"
                class="subject-expand"
                @click.stop="toggleSubjectExpand(row)"
              >
                <el-icon
                  class="subject-expand__icon"
                  :class="{ 'is-expanded': isRowExpanded(row) }"
                >
                  <CaretRight />
                </el-icon>
              </button>
              <span class="subject-name">
                {{ row[col.field] }}
                <span v-if="hasChildren(row)" class="subject-count">
                  （{{ row.children.length }}）
                </span>
              </span>
              <Button
                v-if="hiddenDetailColumn && canAddDetail(row)"
                class="subject-add"
                type="primary"
                link
                size="small"
                @click="handleAddDetail(row)"
              >
                + 添加明细
              </Button>
            </div>
          </template>

          <div v-else-if="col.role === COLUMN_ROLE.DETAIL" class="detail-cell">
            <template v-if="isChildRow(row)">
              <span class="detail-index" :title="`明细 ${getChildIndex(row)}`">
                {{ formatChildIndex(row) }}
              </span>
              <el-autocomplete
                v-if="canEditDetail(row)"
                v-model="row[col.field]"
                class="detail-cell__input"
                clearable
                placeholder="自定义明细，如星敏感器"
                :fetch-suggestions="
                  (query, cb) => fetchDetailSuggestions(row, query, cb)
                "
                @update:model-value="
                  (val) => onDetailNameChange(row, col.field, val)
                "
                @focus="normalizeDetailPlaceholder(row, col.field)"
              />
              <span v-else class="detail-cell__text">
                {{ displayDetail(row[col.field]) }}
              </span>
              <Popconfirm
                v-if="canRemoveDetail(row)"
                title="确认删除该明细？"
                @confirm="handleRemoveDetail(row)"
              >
                <template #reference>
                  <Button :icon="Delete" type="danger" link size="small" />
                </template>
              </Popconfirm>
            </template>
            <template v-else>
              <Button
                v-if="canAddDetail(row)"
                type="primary"
                link
                size="small"
                @click="handleAddDetail(row)"
              >
                + 添加明细
              </Button>
              <span v-else class="detail-cell__text detail-cell__text--muted">
                {{ displayDetail(row[col.field]) }}
              </span>
            </template>
          </div>

          <span v-else>{{ row[col.field] }}</span>
        </template>
      </el-table-column>

      <!-- 金额列：按 groupName 分组（本年 / 上年） -->
      <el-table-column
        v-for="group in amountGroups"
        :key="group.label"
        :label="group.label"
        align="center"
      >
        <el-table-column
          v-for="col in group.columns"
          :key="col.field"
          :prop="col.field"
          :label="col.label"
          :min-width="col.minWidth"
          align="right"
          header-align="center"
        >
          <template #default="{ row }">
            <InputNumber
              v-if="isAmountEditable(row, col.field)"
              :model-value="row[col.field] ?? undefined"
              :min="0"
              :precision="2"
              :controls="false"
              class="amount-input"
              @update:model-value="(val) => onAmountChange(row, col.field, val)"
            />
            <div v-else class="amount-text">
              {{ formatAmount(row, col.field) }}
            </div>
          </template>
        </el-table-column>
      </el-table-column>

      <!-- 未分组的金额列 -->
      <el-table-column
        v-for="col in ungroupedAmountColumns"
        :key="col.field"
        :prop="col.field"
        :label="col.label"
        :min-width="col.minWidth"
        align="right"
        header-align="center"
      >
        <template #default="{ row }">
          <InputNumber
            v-if="isAmountEditable(row, col.field)"
            :model-value="row[col.field] ?? undefined"
            :min="0"
            :precision="2"
            :controls="false"
            class="amount-input"
            @update:model-value="(val) => onAmountChange(row, col.field, val)"
          />
          <div v-else class="amount-text">
            {{ formatAmount(row, col.field) }}
          </div>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup lang="ts">
import {
  ConfigTypeEnum,
  DataTypeEnum,
  getBudgetDetailOptionsApi,
  previewBudgetConfigApi,
  TitleVO,
} from '@bizOps/api/budgetConfig'
import { CaretRight, Delete } from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'
import { cloneDeep } from 'lodash-es'

import { computed, nextTick, PropType, ref, watch } from 'vue'

import { ElMessage, ElTable } from 'element-plus'

import { Button, InputNumber, Popconfirm } from '@monorepo/ui'

import {
  buildSubjectTree,
  createRowId,
  EMPTY_DETAIL,
  getSubjectColumnCount,
  normalizeTableData,
  normalizeTitleList,
  SUBJECT_ROW_TYPE,
} from '../utils/schemeJson'

/** 列角色：一级科目（树）/ 二级明细 / 普通列 */
const COLUMN_ROLE = {
  PARENT: 'parent',
  DETAIL: 'detail',
  PLAIN: 'plain',
} as const

type ColumnRole = (typeof COLUMN_ROLE)[keyof typeof COLUMN_ROLE]

interface ColumnMeta {
  field: string
  label: string
  role: ColumnRole
  minWidth: number
  title: TitleVO
}

const props = defineProps({
  budgetTemplateId: {
    type: [Number, String] as PropType<number | string | null | undefined>,
    default: undefined,
  },
  projectId: {
    type: [Number, String] as PropType<number | string | null | undefined>,
    default: undefined,
  },
  budgetYear: {
    type: Number as PropType<number | null | undefined>,
    default: undefined,
  },
  schemeJson: {
    type: String,
    default: '',
  },
  mode: {
    type: String as PropType<'create' | 'edit' | 'view' | 'preview'>,
    required: true,
  },
})

const containerRef = ref<HTMLDivElement>()
const tableRef = ref<InstanceType<typeof ElTable>>()
const { height } = useElementSize(containerRef)
/** 弹窗内初次测量可能为 0，给保底高度避免表头空白 */
const tableHeight = computed(() => Math.max(Number(height.value) || 0, 360))

/** 有明细的一级科目展开态（自行维护，避免 default-expand-all 在增删时整表展开） */
const expandedIds = ref<Set<string>>(new Set())

const isRowExpanded = (row: any) =>
  !!row?._uniqueId && expandedIds.value.has(row._uniqueId)

const markRowExpanded = (row: any, expanded: boolean) => {
  if (!row?._uniqueId) return
  const next = new Set(expandedIds.value)
  if (expanded) next.add(row._uniqueId)
  else next.delete(row._uniqueId)
  expandedIds.value = next
}

/** 初次加载：有子节点的一级默认展开 */
const syncExpandedIdsFromTree = () => {
  const next = new Set<string>()
  treeData.value.forEach((row) => {
    if (Array.isArray(row?.children) && row.children.length && row._uniqueId) {
      next.add(row._uniqueId)
    }
  })
  expandedIds.value = next
}

/** 按 expandedIds 恢复展开态；未收录的行保持收起 */
const applyExpandedState = () => {
  nextTick(() => {
    treeData.value.forEach((row) => {
      if (!row?._uniqueId || !hasChildren(row)) return
      tableRef.value?.toggleRowExpansion(
        row,
        expandedIds.value.has(row._uniqueId)
      )
    })
  })
}

const toggleSubjectExpand = (row: any) => {
  const expanded = !isRowExpanded(row)
  markRowExpanded(row, expanded)
  tableRef.value?.toggleRowExpansion(row, expanded)
}

/** 仅展开当前父行；children 变更后按 expandedIds 全量恢复，不误开其他行 */
const expandParentRow = (row: any) => {
  markRowExpanded(row, true)
  applyExpandedState()
}

const titleList = ref<TitleVO[]>([])
/** 扁平明细行（保存用，行对象与树节点共享同一引用） */
const tableData = ref<any[]>([])
/** 树形数据：一级科目为父节点，二级明细为子节点 */
const treeData = ref<any[]>([])
/** 明细行 → 父行 映射 */
const parentMap = new Map<any, any>()

const loading = ref(false)
const loadError = ref('')

/** 模板预览 / 查看：不可编辑 */
const isReadonly = computed(
  () => props.mode === 'view' || props.mode === 'preview'
)

// ------------------------------ 列配置 ------------------------------

const columnMetas = computed<ColumnMeta[]>(() => {
  const list = titleList.value
  const subjectCount = getSubjectColumnCount(list)
  return list.map((title, index) => {
    let role: ColumnRole = COLUMN_ROLE.PLAIN
    if (index < subjectCount) {
      if (index === 0) {
        role = COLUMN_ROLE.PARENT
      } else if (index === subjectCount - 1) {
        role = COLUMN_ROLE.DETAIL
      }
    }
    return {
      field: `col_${title.columnId}`,
      label: title.name,
      role,
      minWidth: role === COLUMN_ROLE.DETAIL ? 220 : 160,
      title,
    }
  })
})

const subjectColumns = computed<ColumnMeta[]>(() =>
  columnMetas.value.slice(0, getSubjectColumnCount(titleList.value))
)

/** 不展示表头的科目列（数据仍参与保存 / 明细编辑） */
const HIDDEN_HEADER_COLUMN_IDS = new Set(['2'])

const isHiddenHeaderColumn = (col: ColumnMeta) =>
  HIDDEN_HEADER_COLUMN_IDS.has(String(col.title.columnId))

/** 表格实际渲染的科目列（排除 columnId=2） */
const visibleSubjectColumns = computed(() =>
  subjectColumns.value.filter((col) => !isHiddenHeaderColumn(col))
)

/** 被隐藏的明细列（编辑 UI 并入一级科目列） */
const hiddenDetailColumn = computed(
  () =>
    subjectColumns.value.find(
      (col) => isHiddenHeaderColumn(col) && col.role === COLUMN_ROLE.DETAIL
    ) || null
)

const amountColumns = computed<ColumnMeta[]>(() =>
  columnMetas.value.slice(getSubjectColumnCount(titleList.value))
)

const amountGroups = computed(() => {
  const groups = new Map<string, ColumnMeta[]>()
  amountColumns.value.forEach((col) => {
    const label = col.title.groupName
    if (!label) return
    if (!groups.has(label)) groups.set(label, [])
    groups.get(label)!.push(col)
  })
  return Array.from(groups.entries()).map(([label, columns]) => ({
    label,
    columns,
  }))
})

const ungroupedAmountColumns = computed<ColumnMeta[]>(() =>
  amountColumns.value.filter((col) => !col.title.groupName)
)

const getMainRowClassName = ({ row }: { row: any }) => {
  if (isChildRow(row)) return 'is-detail-row'
  if (Array.isArray(row?.children) && row.children.length)
    return 'is-has-detail'
  return 'is-plain-subject'
}

/** 金额列（用于旧版预览树转换时区分「取 value」与「取 name」） */
const amountColumnIds = computed(
  () =>
    new Set(
      titleList.value
        .filter((t) => t.dataType === DataTypeEnum.BIG_DECIMAL || !!t.groupName)
        .map((t) => String(t.columnId))
    )
)

/** 一级科目列 field */
const getParentColumnField = () => subjectColumns.value[0]?.field || ''

/** 二级明细列 field */
const getDetailColumnField = () => {
  const cols = subjectColumns.value
  return cols.length >= 2 ? cols[cols.length - 1].field : ''
}

/** 可录入的金额列（预算数）：父行汇总用，新增明细时作为初始值 */
const getInputAmountField = () =>
  amountColumns.value.find(
    (col) =>
      (col.title.configType === ConfigTypeEnum.COPY ||
        col.title.configType === ConfigTypeEnum.INPUT) &&
      col.title.dataType === DataTypeEnum.BIG_DECIMAL
  )?.field || ''

const findTitleByField = (field: string) => {
  const columnId = String(field || '').replace(/^col_/, '')
  return titleList.value.find((t) => String(t.columnId) === columnId)
}

/**
 * 单元格配置类型
 * 后端在行上带 col_N_configType（单元格口径），比表头的 configType 更精确：
 * 表头是「金额列（可输入/可复制）」，行上则是「该单元格是否可输入」。
 */
const getCellConfigType = (row: any, field: string) => {
  const rowKey = `${field}_configType`
  const rowConfigType = row?.[rowKey]
  if (rowConfigType !== undefined && rowConfigType !== null) {
    return Number(rowConfigType) as ConfigTypeEnum
  }
  return findTitleByField(field)?.configType
}

// ------------------------------ 行判定 ------------------------------

const isChildRow = (row: any) => row?._isSubjectRow === false
const isParentRow = (row: any) => row?._isSubjectRow === true
/** 父行挂了明细子行时，父行金额为汇总值，只读 */
const hasChildren = (row: any) =>
  Array.isArray(row?.children) && row.children.length > 0

/** 明细在父级 children 中的序号（从 1 起） */
const getChildIndex = (row: any) => {
  const parent = parentMap.get(row)
  if (!parent || !Array.isArray(parent.children)) return 0
  const index = parent.children.indexOf(row)
  return index >= 0 ? index + 1 : 0
}

/** 两位补零，序号对齐更整齐 */
const formatChildIndex = (row: any) => {
  const index = getChildIndex(row)
  return index > 0 ? String(index).padStart(2, '0') : ''
}

// ------------------------------ 单元格渲染 ------------------------------

const isAmountEditable = (row: any, field: string) => {
  if (isReadonly.value) return false
  if (!findTitleByField(field)) return false
  const configType = getCellConfigType(row, field)
  if (configType === ConfigTypeEnum.COMPUTED) return false
  if (
    configType !== ConfigTypeEnum.COPY &&
    configType !== ConfigTypeEnum.INPUT
  ) {
    return false
  }
  // 有明细子行时父行为汇总值，不直接编辑
  return !hasChildren(row)
}

const isRateColumn = (field: string) => {
  const title = findTitleByField(field)
  return !!title && /完成率/.test(title.name || '')
}

const formatAmount = (row: any, field: string) => {
  const title = findTitleByField(field)
  const value = row?.[field]
  if (value === '' || value === null || value === undefined) return ''
  if (isRateColumn(field)) {
    const num = Number(value)
    if (Number.isNaN(num)) return ''
    return `${(num * 100).toFixed(2)}%`
  }
  if (title?.dataType === DataTypeEnum.BIG_DECIMAL) {
    const num = Number(value)
    if (Number.isNaN(num)) return value
    return num.toFixed(2)
  }
  return value
}

const displayDetail = (value: any) => {
  if (value === '' || value === null || value === undefined) return EMPTY_DETAIL
  return String(value)
}

// ------------------------------ 金额计算 ------------------------------

/** 按分组重算差额 / 完成率（configType = 6 的计算列） */
const applyComputedColumns = (row: any) => {
  const groups = new Map<string, TitleVO[]>()
  titleList.value.forEach((title) => {
    if (!title.groupName) return
    if (!groups.has(title.groupName)) groups.set(title.groupName, [])
    groups.get(title.groupName)!.push(title)
  })

  groups.forEach((titles) => {
    // 表头名称优先，名称对不上时按配置类型与顺序兜底
    const computedTitles = titles.filter(
      (t) => t.configType === ConfigTypeEnum.COMPUTED
    )
    const budget =
      titles.find((t) => t.name === '预算数') ??
      titles.find((t) => t.configType === ConfigTypeEnum.COPY) ??
      titles[0]
    const exec =
      titles.find((t) => t.name === '完成数') ??
      titles.find(
        (t) =>
          t !== budget &&
          t.configType !== ConfigTypeEnum.COMPUTED &&
          t.configType !== ConfigTypeEnum.COPY
      ) ??
      titles[1]
    const rate =
      titles.find((t) => t.name === '完成率') ??
      computedTitles[computedTitles.length - 1]
    const diff =
      titles.find((t) => t.name === '差额') ??
      computedTitles.find((t) => t !== rate)
    if (!budget || !exec) return

    const amount = Number(row[`col_${budget.columnId}`]) || 0
    const raw = row[`col_${exec.columnId}`]
    const execNum =
      raw === '' || raw === null || raw === undefined ? null : Number(raw)

    if (diff) {
      // 完成数为空按 0 处理，与后端口径一致
      row[`col_${diff.columnId}`] = Number((amount - (execNum ?? 0)).toFixed(2))
    }
    if (rate) {
      row[`col_${rate.columnId}`] =
        !amount || execNum === null || Number.isNaN(execNum)
          ? ''
          : Number((execNum / amount).toFixed(4))
    }
  })
}

/** 父行金额 = 子行汇总 */
const aggregateParent = (parent: any) => {
  const children = Array.isArray(parent?.children) ? parent.children : []
  if (!children.length) return

  const amountFields = titleList.value
    .filter((t) => t.dataType === DataTypeEnum.BIG_DECIMAL)
    .map((t) => `col_${t.columnId}`)

  amountFields.forEach((field) => {
    const hasValue = children.some((child) => {
      const value = child[field]
      return (
        value !== '' &&
        value !== null &&
        value !== undefined &&
        !Number.isNaN(Number(value))
      )
    })
    if (!hasValue) return
    const sum = children.reduce(
      (acc, child) => acc + (Number(child[field]) || 0),
      0
    )
    parent[field] = Number(sum.toFixed(2))
  })

  applyComputedColumns(parent)
}

/** 明细金额变化：先算本行，再逐级向上汇总 */
const handleAmountChange = (row: any) => {
  applyComputedColumns(row)
  let parent = parentMap.get(row)
  while (parent) {
    aggregateParent(parent)
    parent = parentMap.get(parent)
  }
}

/** 金额单元格输入 */
const onAmountChange = (row: any, field: string, value: number | undefined) => {
  row[field] = value ?? null
  handleAmountChange(row)
}

// ------------------------------ 明细行维护 ------------------------------

const canAddDetail = (row: any) => !isReadonly.value && isParentRow(row)
const canEditDetail = (row: any) => !isReadonly.value && isChildRow(row)
const canRemoveDetail = (row: any) => !isReadonly.value && isChildRow(row)

const onDetailNameChange = (row: any, field: string, value: any) => {
  row[field] = value
  row[`${field}_configType`] = ConfigTypeEnum.INPUT
}

const normalizeDetailPlaceholder = (row: any, field: string) => {
  if (row[field] === EMPTY_DETAIL) {
    row[field] = ''
    row[`${field}_configType`] = ConfigTypeEnum.INPUT
  }
}

const fetchDetailSuggestions = async (
  row: any,
  query: string,
  cb: (items: { value: string }[]) => void
) => {
  const parentField = getParentColumnField()
  if (
    !parentField ||
    props.budgetTemplateId === undefined ||
    props.budgetTemplateId === null ||
    props.budgetTemplateId === ''
  ) {
    cb([])
    return
  }
  try {
    const { status, info } = await getBudgetDetailOptionsApi({
      budgetTemplateId: props.budgetTemplateId,
      configId: row[`${parentField}_rowId`],
      keyword: query || undefined,
      limit: 20,
    })
    if (status && Array.isArray(info)) {
      cb(
        info.map((item) => ({
          value: item.label || item.value || '',
        }))
      )
      return
    }
  } catch (error) {
    console.error('获取常用明细失败:', error)
  }
  cb([])
}

/** 明细行在扁平数据中的插入位置：父行所在分组末尾 */
const findInsertIndex = (parent: any) => {
  const parentIndex = tableData.value.findIndex((row) => row === parent)
  if (parentIndex < 0) return tableData.value.length
  let insertIndex = parentIndex + 1
  tableData.value.forEach((row, index) => {
    if (parentMap.get(row) === parent) insertIndex = index + 1
  })
  return insertIndex
}

/** 在一级科目下追加一条用户自定义明细行 */
const handleAddDetail = (parent: any) => {
  const parentField = getParentColumnField()
  const detailField = getDetailColumnField()
  if (!parentField || !detailField) return

  const subjectCount = getSubjectColumnCount(titleList.value)
  const inputAmountField = getInputAmountField()
  const isFirstDetail = !hasChildren(parent)
  const newRow: any = {
    _uniqueId: createRowId(),
    _isSubjectRow: false,
  }

  titleList.value.forEach((title, index) => {
    const colKey = `col_${title.columnId}`
    if (index === 0) {
      newRow[colKey] = parent[colKey]
      newRow[`${colKey}_configType`] =
        parent[`${colKey}_configType`] ?? ConfigTypeEnum.NORMAL
      newRow[`${colKey}_rowId`] = parent[`${colKey}_rowId`] ?? ''
      return
    }
    if (index < subjectCount) {
      // 明细列：用户自定义；rowId 挂一级科目 ID，供后端识别
      newRow[colKey] = ''
      newRow[`${colKey}_configType`] = ConfigTypeEnum.INPUT
      newRow[`${colKey}_rowId`] = parent[`${parentField}_rowId`] ?? ''
      return
    }
    newRow[colKey] =
      title.dataType === DataTypeEnum.BIG_DECIMAL
        ? title.name === '预算数'
          ? 0
          : ''
        : ''
    // 金额列：预算数可输入，其余沿用表头口径（完成数为后端回填，计算列只读）
    newRow[`${colKey}_configType`] =
      title.configType === ConfigTypeEnum.COPY
        ? ConfigTypeEnum.INPUT
        : (title.configType ?? ConfigTypeEnum.NORMAL)
    newRow[`${colKey}_rowId`] = parent[`${parentField}_rowId`] ?? ''
  })

  // 首个明细继承父级已填金额，避免总额被清零
  if (isFirstDetail && inputAmountField) {
    newRow[inputAmountField] = parent[inputAmountField] ?? 0
  }
  // 计算列（差额 / 完成率）按新值重算
  applyComputedColumns(newRow)

  const insertIndex = findInsertIndex(parent)
  tableData.value.splice(insertIndex, 0, newRow)
  // 取回响应式引用，保证与表格渲染的行是同一对象
  const storedRow = tableData.value[insertIndex]
  parent.children = [...(parent.children || []), storedRow]
  parentMap.set(storedRow, parent)

  aggregateParent(parent)
  expandParentRow(parent)
}

const handleRemoveDetail = (row: any) => {
  const parent = parentMap.get(row)
  const index = tableData.value.findIndex((item) => item === row)
  if (index >= 0) tableData.value.splice(index, 1)
  if (parent) {
    parent.children = (parent.children || []).filter((child) => child !== row)
    parentMap.delete(row)
    aggregateParent(parent)
  }
  ElMessage.success('已删除明细')
}

// ------------------------------ 数据加载 ------------------------------

/**
 * 旧版预览树（detailList）→ 扁平行
 * - 节点自身：科目列取 name，金额列取 value
 * - 叶子子节点且列号更大：视为同一行的其他列
 * - 其余子节点：视为下一层级（一级科目 → 二级明细）
 */
const rowsFromDetailList = (detailList: any[]) => {
  const rows: any[] = []
  const isAmount = (columnId: any) =>
    amountColumnIds.value.has(String(columnId))
  const valueOf = (node: any) =>
    isAmount(node.columnId) ? (node.value ?? '') : (node.name ?? '')
  const horizontalOf = (node: any) =>
    (node.children || []).filter(
      (child: any) =>
        (!child.children || child.children.length === 0) &&
        Number(child.columnId) > Number(node.columnId) &&
        isAmount(child.columnId)
    )
  const verticalOf = (node: any) =>
    (node.children || []).filter(
      (child: any) => !horizontalOf(node).includes(child)
    )
  const fillRow = (row: any, node: any) => {
    const colKey = `col_${node.columnId}`
    row[colKey] = valueOf(node)
    row[`${colKey}_configType`] = node.configType ?? ConfigTypeEnum.NORMAL
    row[`${colKey}_rowId`] = node.rowId ?? ''
    horizontalOf(node).forEach((child: any) => {
      const key = `col_${child.columnId}`
      row[key] = valueOf(child)
      row[`${key}_configType`] = child.configType ?? ConfigTypeEnum.NORMAL
      row[`${key}_rowId`] = child.rowId ?? ''
    })
  }

  detailList.forEach((subjectNode: any) => {
    const parentRow: any = {
      _rowType: SUBJECT_ROW_TYPE,
      _uniqueId: createRowId(),
    }
    fillRow(parentRow, subjectNode)
    rows.push(parentRow)

    verticalOf(subjectNode).forEach((detailNode: any) => {
      const detailRow: any = { _uniqueId: createRowId() }
      fillRow(detailRow, detailNode)
      // 明细行继承一级科目
      const parentColKey = `col_${subjectNode.columnId}`
      detailRow[parentColKey] = parentRow[parentColKey]
      detailRow[`${parentColKey}_configType`] =
        parentRow[`${parentColKey}_configType`]
      detailRow[`${parentColKey}_rowId`] = parentRow[`${parentColKey}_rowId`]
      rows.push(detailRow)
    })
  })

  return rows
}

/** 扁平明细行 → 一级科目 / 二级明细两层树 */
const buildTree = () => {
  const { tree, parentMap: map } = buildSubjectTree(
    tableData.value,
    getParentColumnField(),
    getDetailColumnField()
  )
  parentMap.clear()
  map.forEach((parent, child) => parentMap.set(child, parent))
  treeData.value = tree
  // 数据重载：有明细的一级默认展开，并同步到表格
  nextTick(() => {
    syncExpandedIdsFromTree()
    applyExpandedState()
  })
}

const loadBudgetTable = async () => {
  loadError.value = ''
  titleList.value = []
  tableData.value = []
  treeData.value = []

  // 编辑 / 查看已有单据：优先用 schemeJson
  if ((props.mode === 'view' || props.mode === 'edit') && props.schemeJson) {
    try {
      const info = JSON.parse(props.schemeJson)
      titleList.value = normalizeTitleList(info?.titleList || [])
      tableData.value = normalizeTableData(
        info?.tableData || [],
        titleList.value
      )
    } catch (error) {
      console.error('解析 schemeJson 失败:', error)
      loadError.value = '预览数据解析失败'
      return
    }
    buildTree()
    return
  }

  // 新建填报 / 模板骨架预览：走 preview 接口
  if (
    props.budgetTemplateId === undefined ||
    props.budgetTemplateId === null ||
    props.budgetTemplateId === ''
  ) {
    return
  }

  loading.value = true
  try {
    const payload: {
      budgetTemplateId: number | string
      projectId?: number | string
      budgetYear?: number
    } = {
      budgetTemplateId: props.budgetTemplateId,
    }
    // 传 budgetYear 才会带出「上年」4 列；有 projectId 时再带回已填值与动态明细
    if (props.budgetYear) {
      payload.budgetYear = props.budgetYear
    }
    if (
      props.projectId !== undefined &&
      props.projectId !== null &&
      props.projectId !== ''
    ) {
      payload.projectId = props.projectId
    }
    const { status, info, msg } = await previewBudgetConfigApi(payload)
    if (!status) {
      loadError.value = msg || '预览加载失败'
      return
    }
    titleList.value = normalizeTitleList(info?.titleList || [])
    const rows =
      Array.isArray(info?.tableData) && info.tableData.length
        ? info.tableData
        : rowsFromDetailList(info?.detailList || [])
    tableData.value = normalizeTableData(rows, titleList.value)
    buildTree()
    if (!titleList.value.length) {
      loadError.value = '暂无表头，请确认模板已配置一级科目并已保存'
    }
  } catch (error) {
    console.error('预览加载失败:', error)
    loadError.value = '预览加载失败，请稍后重试'
  } finally {
    loading.value = false
  }
}

watch(
  () => [
    props.budgetTemplateId,
    props.projectId,
    props.budgetYear,
    props.schemeJson,
    props.mode,
  ],
  () => {
    loadBudgetTable()
  },
  {
    immediate: true,
  }
)

// ------------------------------ 导出 ------------------------------

const getJsonData = () => {
  const cloneTitleList = cloneDeep(titleList.value)
  cloneTitleList.forEach((item) => {
    // 新复制的列只能复制一次，保存时去掉标记
    if (item.isCopiedColumn) {
      delete item.isCopiedColumn
    }
  })

  const detailField = getDetailColumnField()
  const cloneTableData = cloneDeep(tableData.value)
  cloneTableData.forEach((item) => {
    Object.keys(item).forEach((key) => {
      // 树形辅助字段不参与保存
      if (
        key.endsWith('_isNew') ||
        key === 'children' ||
        key === '_isSubjectRow' ||
        key === '_parentKey'
      ) {
        delete item[key]
      }
    })
    // 无明细时按约定回传 `--`
    if (detailField) {
      const detailValue = item[detailField]
      if (detailValue === '' || detailValue == null) {
        item[detailField] = EMPTY_DETAIL
      }
    }
  })

  return JSON.stringify({
    tableData: cloneTableData,
    titleList: cloneTitleList,
  })
}

defineExpose({
  getJsonData,
})
</script>

<style lang="scss" scoped>
.budget-reporting-container {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 360px;
  overflow: hidden;
  background: var(--fill-dark);
  border-radius: 8px;
  box-shadow: 0 1px 2px color-mix(in oklab, var(--text-primary) 6%, transparent);

  :deep(.el-table__body-wrapper) {
    scrollbar-width: thin !important;
  }
}

.budget-reporting-empty {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  min-height: 240px;
  color: var(--text-placeholder);
  font-size: 13px;
  letter-spacing: 0.02em;
}

/* —— 主表：简约大气；二级挂同一套列，无独立表头 —— */
.budget-main-table {
  --budget-line: var(--border-dark);
  --el-table-border-color: var(--budget-line);
  --el-table-bg-color: var(--fill-dark);
  --el-table-tr-bg-color: var(--fill-dark);
  --el-table-header-bg-color: var(--fill-base);
  --el-table-row-hover-bg-color: var(--fill-light);

  :deep(.budget-main-header) {
    color: var(--text-primary) !important;
    font-weight: 700;
    font-size: 14px;
    letter-spacing: 0;
    line-height: 1.3;
    -webkit-font-smoothing: antialiased;
    background: var(--fill-base) !important;
  }

  :deep(.el-table__inner-wrapper::before) {
    display: none;
  }

  :deep(.el-table__header th) {
    height: 46px;
    background: var(--fill-base) !important;
  }

  :deep(.el-table__header tr:not(:last-child) th) {
    border-bottom: 1px solid var(--budget-line) !important;
  }

  :deep(.el-table__header th:last-child) {
    border-right: none !important;
  }

  :deep(.el-table__header .cell) {
    color: var(--text-primary);
    font-weight: 700;
    line-height: 1.3;
  }

  :deep(.el-table__body td) {
    height: 52px;
    border-bottom: 1px solid var(--budget-line) !important;
    background: var(--fill-dark);
    color: var(--text-primary);
  }

  /* 原生树展开图标隐藏，改用科目列内「展开/收起明细」文字按钮 */
  :deep(tr.is-has-detail .el-table__expand-icon) {
    display: none !important;
  }

  :deep(tr.is-has-detail > td),
  :deep(tr.is-plain-subject > td) {
    background: var(--fill-base);
    font-weight: 600;
  }

  :deep(tr.is-has-detail .amount-text),
  :deep(tr.is-plain-subject .amount-text),
  :deep(tr.is-has-detail .subject-name),
  :deep(tr.is-plain-subject .subject-name),
  :deep(tr.is-has-detail .el-input__inner),
  :deep(tr.is-plain-subject .el-input__inner) {
    font-weight: 600;
  }

  /* 二级明细行：主题色浅底 + 左侧色条，与一级拉开层次 */
  :deep(tr.is-detail-row > td) {
    height: 46px;
    background: color-mix(
      in oklab,
      var(--el-color-primary) 12%,
      var(--fill-dark)
    ) !important;
    font-weight: 400;
  }

  :deep(tr.is-detail-row > td:first-child) {
    box-shadow: inset 3px 0 0 var(--el-color-primary);
  }

  :deep(tr.is-detail-row:hover > td) {
    background: color-mix(
      in oklab,
      var(--el-color-primary) 18%,
      var(--fill-dark)
    ) !important;
  }

  /*
   * 树表会在首列自动插入：
   * - .el-table__indent：层级缩进
   * - .el-table__placeholder：叶子行展开图标占位
   * 明细已并入一级列，这两个多余节点会把内容顶歪，直接隐藏
   */
  :deep(tr.is-detail-row .el-table__indent),
  :deep(tr.is-detail-row .el-table__placeholder) {
    display: none !important;
  }
}

.subject-cell {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-width: 0;
}

.subject-add {
  margin-left: auto;
  flex-shrink: 0;
}

.subject-expand {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: 2px;
  margin: 0;
  padding: 0;
  border: none;
  background: transparent;
  color: var(--text-primary);
  font-size: 22px;
  font-weight: 500;
  line-height: 1;
  cursor: pointer;
  transition: opacity 0.15s ease;

  &:hover {
    opacity: 0.75;
  }

  &__icon {
    font-size: 18px;
    transition: transform 0.15s ease;

    &.is-expanded {
      transform: rotate(90deg);
    }
  }
}

.subject-name {
  display: inline-block;
  padding-left: 2px;
  color: var(--text-primary);
  font-weight: 600;
  font-size: 14px;
  letter-spacing: 0.02em;
}

.subject-count {
  margin-left: 2px;
  color: var(--text-placeholder);
  font-weight: 500;
  font-size: 12px;
  letter-spacing: 0;
}

.detail-cell {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-width: 0;
}

.detail-index {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  min-width: 24px;
  height: 22px;
  padding: 0 5px;
  border: 1px solid var(--border-dark);
  border-radius: 6px;
  background: var(--fill-light);
  color: var(--text-regular);
  font-size: 12px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  font-feature-settings: 'tnum';
  letter-spacing: 0.04em;
  line-height: 1;
}

.detail-cell__input {
  flex: 1;
  min-width: 0;
}

.detail-cell__text {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  color: var(--text-primary);
  font-size: 13px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.detail-cell__text--muted {
  color: var(--text-placeholder);
}

.amount-input {
  width: 100%;

  :deep(.el-input__wrapper) {
    box-shadow: 0 0 0 1px var(--border-dark) inset;
  }
}

.amount-text {
  min-width: 64px;
  text-align: center;
  color: var(--text-primary);
  font-variant-numeric: tabular-nums;
  font-feature-settings: 'tnum';
  letter-spacing: 0.01em;
}
</style>
