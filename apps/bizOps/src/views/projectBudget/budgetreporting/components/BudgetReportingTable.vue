<template>
  <div class="budget-reporting-container" ref="containerRef">
    <vxe-grid
      ref="gridRef"
      v-bind="gridOptions"
      border
      stripe
      show-overflow
      :height="height"
    >
      <!-- 1-3/4列 -->
      <template #cellSlot="{ row, column, rowIndex, columnIndex }">
        <!-- 复制行按钮 -->
        <Button
          v-if="
            row[`${column.field}_configType`] === ConfigTypeEnum.ADD &&
            props.mode !== 'view'
          "
          type="primary"
          :icon="Plus"
          size="small"
          plain
          @click="handleAddRow(row, rowIndex, columnIndex)"
        >
          {{ row[column.field] }}
        </Button>
        <!-- 复制行下面的可输入 -->
        <div
          v-else-if="row[`${column.field}_configType`] === ConfigTypeEnum.INPUT"
          class="flex items-center"
        >
          <Input
            v-model="row[column.field]"
            :disabled="props.mode === 'view'"
          />
          <Popconfirm
            title="确认删除?"
            @confirm="handleRemoveBudgetSubject(row, column)"
            v-if="props.mode === 'create'"
          >
            <template #reference>
              <Button :icon="Delete" plain type="danger" link size="small" />
            </template>
          </Popconfirm>
        </div>
        <span v-else>
          {{ row[column.field] }}
        </span>
      </template>

      <!-- 编辑插槽：金额列（按 titleList 动态列号） -->
      <template #editSlot="{ row, column, columnIndex }">
        <!-- 添加所在的行什么也不显示 -->
        <span v-if="isAddSubjectRow(row)" />
        <!-- 小计、合计使用span -->
        <span v-else-if="isSummarySubjectRow(row)">
          {{
            titleList[columnIndex].dataType === DataTypeEnum.BIG_DECIMAL
              ? Number(row[column.field]).toFixed(6)
              : row[column.field]
          }}
        </span>
        <!-- 数字输入使用列的dataType计算，只允许列的configType===ConfigTypeEnum.COPY的时候才能输入 -->
        <InputNumber
          v-else-if="
            titleList[columnIndex].dataType === DataTypeEnum.BIG_DECIMAL
          "
          :disabled="
            props.mode === 'view' || titleList[columnIndex].isDisabledColumn
          "
          v-model="row[column.field]"
          :min="0"
          :precision="6"
          @change="handleInputChange(row, column)"
        />
        <Input
          v-else-if="titleList[columnIndex].dataType === DataTypeEnum.STRING"
          :disabled="props.mode === 'view'"
          v-model="row[column.field]"
        />
        <span v-else>
          {{ row[column.field] }}
        </span>
      </template>

      <!-- 复制一列，只允许编辑的时候，copy一次 -->
      <template #headerSlot="{ column, columnIndex }">
        <span>{{ column.title }}</span>
        <Button
          v-if="
            props.mode === 'edit' &&
            titleList[columnIndex].configType === ConfigTypeEnum.COPY
          "
          type="primary"
          :icon="CopyDocument"
          link
          class="ml-2"
          @click="handleCopyColumn(columnIndex)"
        />
      </template>
    </vxe-grid>
  </div>
</template>

<script setup lang="ts">
import {
  BUDGET_AMOUNT_COLUMN_COUNT,
  BudgetConfigPreviewDetailVO,
  ConfigTypeEnum,
  DataTypeEnum,
  previewBudgetConfigApi,
  TitleVO,
} from '@bizOps/api/budgetConfig'
import { CopyDocument, Delete, Plus } from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'
import dayjs from 'dayjs'
import { cloneDeep } from 'lodash-es'
import type { VxeGridInstance, VxeTablePropTypes } from 'vxe-table'

import { computed, nextTick, PropType, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { Button, Input, InputNumber, Popconfirm } from '@monorepo/ui'
import { getRandomId } from '@monorepo/utils'

const props = defineProps({
  budgetTemplateId: {
    type: [Number, String] as PropType<number | string | null | undefined>,
    default: undefined,
  },
  schemeJson: {
    type: String,
    default: '',
  },
  mode: {
    type: String as PropType<'create' | 'edit' | 'view'>,
    required: true,
  },
})

const containerRef = ref<HTMLDivElement>()
const gridRef = ref<VxeGridInstance>()

const { height } = useElementSize(containerRef)

const titleList = ref<TitleVO[]>([])

// 判断子节点是否都是同级的横向列（第5-8列的平行结构）
const isHorizontalColumns = (node: any): boolean => {
  if (!node.children || node.children.length === 0) {
    return false
  }

  // 如果所有子节点的columnId都大于父节点的columnId，且是连续的列ID（5-8），则认为是横向列
  const currentColId = parseInt(node.columnId)
  const childColIds = node.children.map((child: any) =>
    parseInt(child.columnId)
  )

  // 检查是否所有子节点的columnId都大于父节点
  const allGreater = childColIds.every((id: number) => id > currentColId)

  // 检查是否子节点都没有children或children为空（表示这是叶子节点）
  const allLeaf = node.children.every(
    (child: any) => !child.children || child.children.length === 0
  )

  return allGreater && allLeaf
}

// 收集当前节点及其横向列数据
const collectHorizontalData = (
  node: any,
  columnData: Record<string, any> = {}
): Record<string, any> => {
  const columnId = node.columnId
  if (columnId) {
    const value = node.name
    columnData[`col_${columnId}`] = value
    columnData[`col_${columnId}_configType`] = node.configType
    columnData[`col_${columnId}_rowId`] = node.rowId
  }

  // 如果子节点是横向平行的列（新数据结构），将它们的数据合并到同一行
  if (isHorizontalColumns(node)) {
    node.children.forEach((child: any) => {
      const childColumnId = child.columnId
      columnData[`col_${childColumnId}`] = child.name || ''
      columnData[`col_${childColumnId}_configType`] = child.configType
      columnData[`col_${childColumnId}_rowId`] = child.rowId
    })
  }

  return columnData
}

// 将树形数据转换为扁平化的表格数据
// 每个节点生成一行，父节点的值会传递到子节点行中（用于合并单元格）
const flattenTreeData = (
  nodes: any[],
  level = 1,
  parentValues: Record<string, any> = {},
  rowIndexRef: { current: number } = { current: 0 }
): any[] => {
  const rows: any[] = []
  nodes.forEach((node) => {
    // 收集当前节点及其横向列数据（包括第5-8列的平行数据）
    const horizontalData = collectHorizontalData(node)

    // 创建新的父值对象副本，避免影响其他分支
    const newParentValues = { ...parentValues }

    // 更新父值对象，供子节点继承
    Object.keys(horizontalData).forEach((key) => {
      if (key.startsWith('col_')) {
        newParentValues[key] = horizontalData[key]
      }
    })

    // 处理子节点
    // 如果子节点是横向平行的列（第5-8列），则不生成新行，已经在上面合并到当前行了
    // 只处理真正的纵向子节点（不是横向列的子节点）
    let actualChildren: any[] = []
    if (isHorizontalColumns(node)) {
      // 横向列已经合并到当前行，不需要生成子行
      actualChildren = []
    } else {
      // 正常的树形子节点
      actualChildren = node.children || []
    }

    // 判断是否应该为当前节点创建行
    // 只有叶子节点（没有纵向子节点）才创建行
    const shouldCreateRow = actualChildren.length === 0

    if (shouldCreateRow) {
      // 创建行数据
      const row: any = {}

      // 先继承父节点的所有列值
      Object.keys(newParentValues).forEach((key) => {
        row[key] = newParentValues[key]
      })

      // 设置当前行的所有列数据（包括横向列的数据）
      Object.keys(horizontalData).forEach((key) => {
        row[key] = horizontalData[key]
      })

      rows.push(row)
      rowIndexRef.current++
    }

    // 递归处理真正的子节点
    if (actualChildren.length > 0) {
      const childRows = flattenTreeData(
        actualChildren,
        level + 1,
        newParentValues,
        rowIndexRef
      )
      rows.push(...childRows)
    }
  })

  return rows
}

// 更精确的合并单元格计算
// 科目列：基于树形结构的连续相同值的行进行合并
// 金额列（末尾固定 4 列）：不合并（每行独立）
const calculateMergeCellsV2 = (tableData: any[], titleList: any[]): any[] => {
  const merges: any[] = []
  if (!tableData || tableData.length === 0) return merges

  const subjectColumnCount = Math.max(
    titleList.length - BUDGET_AMOUNT_COLUMN_COUNT,
    0
  )

  // 只对科目列（树形结构列）进行合并
  titleList.forEach((title, colIndex) => {
    const columnId = title.columnId
    const columnLevel = parseInt(String(columnId))

    // 金额列不合并
    if (colIndex >= subjectColumnCount) {
      return
    }

    // 按行遍历，查找连续相同值的行进行合并
    let i = 0
    while (i < tableData.length) {
      const row = tableData[i]
      const cellValue = row[`col_${columnId}`]

      // 如果值为空，跳过
      if (!cellValue) {
        i++
        continue
      }

      let rowspan = 1
      let j = i + 1

      // 向下查找连续相同值的行
      while (j < tableData.length) {
        const nextRow = tableData[j]
        const nextCellValue = nextRow[`col_${columnId}`]

        // 如果值不同，停止合并
        if (nextCellValue !== cellValue) {
          break
        }

        // 检查前面所有列的值是否也相同（保证在同一个父节点下）
        let sameParent = true
        for (let prevColLevel = 1; prevColLevel < columnLevel; prevColLevel++) {
          const prevColId = prevColLevel.toString()
          if (row[`col_${prevColId}`] !== nextRow[`col_${prevColId}`]) {
            sameParent = false
            break
          }
        }

        // 如果不在同一个父节点下，停止合并
        if (!sameParent) {
          break
        }

        // 继续合并
        rowspan++
        j++
      }

      // 如果合并的行数大于1，添加合并配置
      if (rowspan > 1) {
        merges.push({
          row: i,
          col: colIndex,
          rowspan: rowspan,
          colspan: 1,
        })
      }

      // 跳到下一个不同值的位置
      i = j
    }
  })

  return merges
}

// 科目列需要特殊渲染（支持按钮）；金额列固定末尾 4 列
const getSubjectColumnCount = (list: any[]) =>
  Math.max((list?.length || 0) - BUDGET_AMOUNT_COLUMN_COUNT, 0)

/** 科目列上存在「可新增」配置的行 */
const isAddSubjectRow = (row: any) => {
  const count = getSubjectColumnCount(titleList.value)
  for (let i = 0; i < count; i++) {
    const columnId = titleList.value[i]?.columnId
    if (row[`col_${columnId}_configType`] === ConfigTypeEnum.ADD) {
      return true
    }
  }
  return false
}

/** 科目列上存在合计/小计配置的行 */
const isSummarySubjectRow = (row: any) => {
  const count = getSubjectColumnCount(titleList.value)
  for (let i = 0; i < count; i++) {
    const columnId = titleList.value[i]?.columnId
    const configType = row[`col_${columnId}_configType`]
    if (
      configType === ConfigTypeEnum.TOTAL ||
      configType === ConfigTypeEnum.SUBTOTAL
    ) {
      return true
    }
  }
  return false
}

// 生成列配置（按 titleList[].columnId 动态渲染，不硬编码列号）
const generateColumns = (list: any[]) => {
  const subjectColumnCount = getSubjectColumnCount(list)
  return list.map((title, index) => {
    const column: any = {
      field: `col_${title.columnId}`,
      title: title.name,
      minWidth: 190,
      // 如果没有提供 dataType，对于预算科目列默认为字符串类型，其他列根据名称推断
      dataType: title.dataType,
      align: 'center' as const,
    }

    // 科目列使用统一的插槽，金额列走编辑插槽
    if (index < subjectColumnCount) {
      column.slots = { default: 'cellSlot' }
    } else {
      column.slots = { default: 'editSlot' }
    }

    // title.configType !== ConfigTypeEnum.COPY && '编辑'状态的时候，才显示插槽

    if (title.configType === ConfigTypeEnum.COPY) {
      column.slots = {
        ...column.slots,
        header: 'headerSlot',
      }
    }

    return column
  })
}

// 表格数据 - 改为 ref 以支持动态修改
const tableData = ref<any[]>([])

// 计算所有小计行的值
const calculateAllSubtotals = (rows: any[]) => {
  if (!titleList.value || rows.length === 0) {
    return
  }

  // 获取所有需要计算的列（dataType === BIG_DECIMAL）
  const numericColumns = titleList.value
    .filter((title) => title.dataType === DataTypeEnum.BIG_DECIMAL)
    .map((title) => `col_${title.columnId}`)

  // 按 col_2_rowId 分组
  const groupsByCol2: Map<string, any[]> = new Map()

  rows.forEach((row) => {
    const rowId = row.col_2_rowId
    if (!rowId) return

    if (!groupsByCol2.has(rowId)) {
      groupsByCol2.set(rowId, [])
    }
    groupsByCol2.get(rowId)!.push(row)
  })

  // 对每个分组计算小计
  groupsByCol2.forEach((group) => {
    // 找到小计行（col_3_configType === SUBTOTAL）
    const subtotalRow = group.find(
      (r) => r.col_3_configType === ConfigTypeEnum.SUBTOTAL
    )

    if (!subtotalRow) return

    const dataRows = group.filter((r) => {
      // 只累加非小计、非合计的行
      const notSubtotal =
        r.col_3_configType !== ConfigTypeEnum.SUBTOTAL &&
        r.col_4_configType !== ConfigTypeEnum.SUBTOTAL &&
        r.col_2_configType !== ConfigTypeEnum.TOTAL &&
        r.col_4_configType !== ConfigTypeEnum.ADD
      return notSubtotal
    })

    // 对每个数值列进行计算
    numericColumns.forEach((field) => {
      let subtotal = 0

      dataRows.forEach((row) => {
        const value = row[field]
        if (typeof value === 'number') {
          subtotal += value
        } else {
          subtotal += Number(value) || 0
        }
      })

      // 将结果赋值给小计行
      subtotalRow[field] = subtotal.toFixed(6)
    })
  })
}

// 计算总计行的值（基于 col_1_rowId 分组）
const calculateAllTotals = (rows: any[]) => {
  if (!titleList.value || rows.length === 0) {
    return
  }

  // 获取所有需要计算的列（dataType === BIG_DECIMAL）
  const numericColumns = titleList.value
    .filter((title) => title.dataType === DataTypeEnum.BIG_DECIMAL)
    .map((title) => `col_${title.columnId}`)

  // 按 col_1_rowId 分组
  const groupsByCol1: Map<string, any[]> = new Map()

  rows.forEach((row) => {
    const rowId = row.col_1_rowId
    if (!rowId) return

    if (!groupsByCol1.has(rowId)) {
      groupsByCol1.set(rowId, [])
    }
    groupsByCol1.get(rowId)!.push(row)
  })

  // 对每个分组计算总计
  groupsByCol1.forEach((group) => {
    // 找到总计行（col_2_configType === TOTAL）
    const totalRow = group.find(
      (r) => r.col_2_configType === ConfigTypeEnum.TOTAL
    )

    if (!totalRow) return

    // 只累加非小计、非合计的行
    const dataRows = group.filter((r) => {
      const notSubtotal =
        r.col_3_configType !== ConfigTypeEnum.SUBTOTAL &&
        r.col_4_configType !== ConfigTypeEnum.SUBTOTAL &&
        r.col_2_configType !== ConfigTypeEnum.TOTAL &&
        r.col_4_configType !== ConfigTypeEnum.ADD
      return notSubtotal
    })

    // 对每个数值列进行计算
    numericColumns.forEach((field) => {
      let total = 0

      dataRows.forEach((row) => {
        const value = row[field]
        if (typeof value === 'number') {
          total += value
        } else {
          total += Number(value) || 0
        }
      })

      // 将结果赋值给总计行
      totalRow[field] = total.toFixed(6)
    })
  })
}

// 初始化表格数据的函数
const initTableData = (detailList: BudgetConfigPreviewDetailVO[]) => {
  if (!detailList || detailList.length === 0) {
    tableData.value = []
    return
  }
  const rows: any[] = []
  const rowIndexRef = { current: 0 }

  detailList.forEach((item) => {
    const flattened = flattenTreeData([item], 1, {}, rowIndexRef)
    rows.push(...flattened)
  })

  // 确保每一行都有所有列的字段
  if (titleList.value) {
    const allColumns = titleList.value
    rows.forEach((row) => {
      // 为每行生成真正唯一的ID，包含时间戳前缀，避免缓存问题
      row._uniqueId = getRandomId()

      allColumns.forEach((col) => {
        const colKey = `col_${col.columnId}`
        const configTypeKey = `${colKey}_configType`
        const rowIdKey = `${colKey}_rowId`

        // 初始化列字段，确保没有 undefined
        if (!(colKey in row)) {
          row[colKey] = ''
        }
        if (!(configTypeKey in row)) {
          row[configTypeKey] = 0
        }
        if (!(rowIdKey in row)) {
          row[rowIdKey] = ''
        }

        // 根据数据类型转换值
        if (col.dataType === DataTypeEnum.BIG_DECIMAL) {
          // 确保数字类型，如果为空则设为空字符串而不是0
          const value = row[colKey]
          row[colKey] =
            value === '' || value === null || value === undefined
              ? 0
              : Number(value)
        } else {
          // 字符串类型，确保是字符串
          row[colKey] = String(row[colKey] ?? '')
        }
      })
    })
  }

  // 计算所有小计行的值（基于 col_2_rowId）
  calculateAllSubtotals(rows)

  // 计算所有总计行的值（基于 col_1_rowId）
  calculateAllTotals(rows)

  tableData.value = rows
}

// 合并单元格配置
const mergeCells = computed(() => {
  if (!titleList.value || tableData.value.length === 0) {
    return []
  }
  return calculateMergeCellsV2(tableData.value, titleList.value)
})
// Grid 配置
const gridOptions = computed(() => {
  if (!titleList.value) {
    return {
      data: [],
      columns: [],
      mergeCells: [],
    }
  }

  return {
    data: tableData.value,
    columns: generateColumns(titleList.value),
    mergeCells: mergeCells.value,
    border: true,
    stripe: true,
    align: 'center' as const,
    rowConfig: {
      useKey: true,
      keyField: '_uniqueId',
    },
    columnConfig: {
      resizable: true,
    },
    scrollY: {
      enabled: true,
    },
    cellStyle: cellStyle,
  }
})

const cellStyle: VxeTablePropTypes.CellStyle<any> = ({ row, column }) => {
  if (row[`${column.field}_isNew`]) {
    return {
      backgroundColor: '#04d86a11',
    }
  }
  return null
}

const previewBudgetConfig = async () => {
  if (props.mode === 'view' || props.mode === 'edit') {
    // 预览和编辑模式下，从schemeJson中获取数据
    if (!props.schemeJson) {
      titleList.value = []
      tableData.value = []
      return
    }
    const info = JSON.parse(props.schemeJson)
    titleList.value = info.titleList || []
    tableData.value = info.tableData || []
  } else {
    titleList.value = []
    tableData.value = []
    if (
      props.budgetTemplateId === undefined ||
      props.budgetTemplateId === null ||
      props.budgetTemplateId === ''
    ) {
      return
    }
    const { status, info } = await previewBudgetConfigApi(
      props.budgetTemplateId
    )
    if (status) {
      await nextTick()
      titleList.value = info.titleList || []
      initTableData(info.detailList || [])
    }
  }
}

watch(
  () => props.budgetTemplateId,
  () => {
    previewBudgetConfig()
  },
  {
    immediate: true,
  }
)

// 根据列的 field 获取对应的 dataType
const getColumnDataType = (field: string): DataTypeEnum | undefined => {
  const columnConfig = gridOptions.value.columns.find(
    (col: any) => col.field === field
  )
  return columnConfig?.dataType
}

/**
 * 新加的行的operationType设置为CREATE（项目预算从4列及其之后）
 */
const handleAddRow = (row: any, rowIndex: number, columnIndex: number) => {
  // 创建新行对象
  const newRow: any = {
    _uniqueId: getRandomId(), // 生成唯一ID
    rowId: getRandomId().slice(0, 9),
  }

  // 继承当前行的前面列数据（从 col_1 到当前列的前一列）
  for (let i = 1; i <= columnIndex; i++) {
    const colKey = `col_${i}`
    const configTypeKey = `col_${i}_configType`
    const rowIdKey = `col_${i}_rowId`

    newRow[colKey] = row[colKey] || ''
    newRow[configTypeKey] = row[configTypeKey] || 0
    newRow[rowIdKey] = row[rowIdKey] || ''
    newRow.copyFromRowId = row._uniqueId
  }

  // 当前列及之后的列设置为空或默认值
  if (titleList.value) {
    titleList.value.slice(columnIndex).forEach((title) => {
      newRow[`col_${title.columnId}_isNew`] = true
      if (title.dataType === DataTypeEnum.STRING) {
        newRow[`col_${title.columnId}`] = ''
        newRow[`col_${title.columnId}_configType`] = ConfigTypeEnum.INPUT
        newRow[`col_${title.columnId}_rowId`] = ''
      } else if (title.dataType === DataTypeEnum.BIG_DECIMAL) {
        newRow[`col_${title.columnId}`] = 0
        newRow[`col_${title.columnId}_configType`] = ConfigTypeEnum.INPUT
        newRow[`col_${title.columnId}_rowId`] = ''
      } else {
        // 设置四级预算科目这一列的configType为Input
        newRow[`col_${title.columnId}_configType`] = ConfigTypeEnum.INPUT
        newRow[`col_${title.columnId}`] = ''
      }
    })
  }
  let insertIndex = tableData.value.findLastIndex((item) => {
    if (item.copyFromRowId === row._uniqueId) {
      return true
    }
    return false
  })
  if (insertIndex === -1) {
    insertIndex = rowIndex + 1
  } else {
    insertIndex = insertIndex + 1
  }

  tableData.value.splice(insertIndex, 0, newRow)
}

const handleRemoveBudgetSubject = (row: any, column: any) => {
  // 获取当前行在 tableData 中的索引
  const currentIndex = tableData.value.findIndex(
    (item) => item._uniqueId === row._uniqueId
  )

  if (currentIndex === -1) {
    ElMessage.error('删除失败：未找到目标行')
    return
  }

  // 删除该行
  tableData.value.splice(currentIndex, 1)

  // 重新计算所有小计和合计
  calculateAllSubtotals(tableData.value)
  calculateAllTotals(tableData.value)

  ElMessage.success('删除成功')
}

// 格式化日期为 YYYY年MM月DD日
const formatDate = (date: Date): string => {
  return dayjs(date).format('YYYY年MM月DD日')
}

const getUniqueColumnName = (): string => {
  const date = formatDate(new Date())
  const randomId = getRandomId().slice(0, 4)
  let newColumnName = `全周期${date}调整后预算_${randomId}`

  // 检查是否已存在同名列
  const existingColumn = titleList.value?.find(
    (title) => title.name === newColumnName
  )

  if (existingColumn) {
    return getUniqueColumnName()
  }
  return newColumnName
}

// 列头按钮点击处理（立项周期预算列）
const handleCopyColumn = async (columnIndex: number) => {
  if (!titleList.value) {
    ElMessage.error('数据未加载完成')
    return
  }

  const currentColumn = titleList.value[columnIndex]
  if (currentColumn.isCopiedColumn) {
    ElMessage.error('该列已复制过， 不能再次复制')
    return
  }

  // 生成新列名，唯一列名
  const newColumnName = getUniqueColumnName()

  // 生成新的 columnId（取最大的 columnId + 1）
  const maxColumnId = Math.max(
    ...titleList.value.map((t) => parseInt(String(t.columnId)))
  )
  const newColumnId = maxColumnId + 1

  // 在指定位置插入新列到 titleList
  titleList.value.splice(columnIndex + 1, 0, {
    columnId: newColumnId,
    name: newColumnName,
    dataType: DataTypeEnum.BIG_DECIMAL, // 调整后预算列应该是数字类型
    configType: ConfigTypeEnum.COPY,
    isCopiedColumn: true,
  })
  // 1. 前一列的configType需要变更为ConfigTypeEnum.NORMAL
  currentColumn.configType = ConfigTypeEnum.NORMAL

  // 为所有现有行添加新列字段（使用深拷贝避免缓存问题）
  // 1. 先深拷贝整个数据，切断响应式引用
  const newTableData = cloneDeep(tableData.value)

  // 2. 在新数据上添加新列
  newTableData.forEach((row) => {
    // 生成全新的唯一ID，这是强制刷新 vxe-table 缓存的关键
    row._uniqueId = getRandomId()

    // 添加新列数据
    row[`col_${newColumnId}`] = row[`col_${currentColumn.columnId}`]
    row[`col_${newColumnId}_configType`] =
      row[`col_${currentColumn.columnId}_configType`]
    row[`col_${newColumnId}_rowId`] = ''
    row[`col_${newColumnId}_isNew`] = true
  })

  // 3. 确保所有数字列的数据类型正确（修复空字符串问题）
  newTableData.forEach((row) => {
    titleList.value.forEach((col) => {
      const colKey = `col_${col.columnId}`
      if (col.dataType === DataTypeEnum.BIG_DECIMAL) {
        const value = row[colKey]
        // 统一将空字符串、null、undefined 转换为 0
        if (value === '' || value === null || value === undefined) {
          row[colKey] = 0
        } else if (typeof value === 'string') {
          row[colKey] = value.trim() === '' ? 0 : Number(value)
        } else {
          row[colKey] = Number(value)
        }
      }
    })
  })

  // 4. 强制刷新表格：先清空再赋值新数据
  tableData.value = []

  // 5. 使用 nextTick 确保 Vue 完成清空操作后再赋值新数据
  await nextTick()

  tableData.value = newTableData

  ElMessage.success(`成功添加列：${newColumnName}`)
}

/**
 * 计算col_3_rowId相同的小计行
 * @param row 被点击单元格所在的行
 * @param column 被点击单元格的列
 * @param colKey 如col_2，col_3，当col_2时，就是计算col_2_rowId相同的小计行
 * @returns
 */
const calculateSubtotal = (row: any, column: any, rowIdKey: string) => {
  const rowId = row[rowIdKey]
  let findSubtotalRow: any = null // 小计所在的行
  const list: any[] = []
  tableData.value.forEach((r) => {
    // id不一样直接返回false
    if (r[rowIdKey] !== rowId) {
      return false
    }
    const notSubtotal =
      r.col_3_configType !== ConfigTypeEnum.SUBTOTAL &&
      r.col_4_configType !== ConfigTypeEnum.SUBTOTAL &&
      r.col_2_configType !== ConfigTypeEnum.TOTAL &&
      r.col_4_configType !== ConfigTypeEnum.ADD
    // 不是小计和合计的行都加进来，后面计算小计
    if (notSubtotal) {
      list.push(r)
    } else if (
      rowIdKey === 'col_1_rowId' &&
      r.col_2_configType === ConfigTypeEnum.TOTAL
    ) {
      // 如果是计算col_1_rowId相同的小计，那么要找到第二列小计所在的行，最后用于赋值
      findSubtotalRow = r
    } else if (
      rowIdKey === 'col_2_rowId' &&
      r.col_3_configType === ConfigTypeEnum.SUBTOTAL
    ) {
      // 如果是计算col_2_rowId相同的小计，那么要找到第三列小计所在的行，最后用于赋值
      findSubtotalRow = r
    } else if (
      rowIdKey === 'col_3_rowId' &&
      r.col_4_configType === ConfigTypeEnum.SUBTOTAL
    ) {
      // 如果是计算col_3_rowId相同的小计，那么要找到第四列小计所在的行，最后用于赋值
      findSubtotalRow = r
    }
  })
  // 计算小计：累加前 N-1 行的值
  let subtotal = 0
  const field = column.field
  for (let i = 0; i <= list.length - 1; i++) {
    const value = list[i][field]
    if (typeof value === 'number') {
      subtotal += value
    } else {
      subtotal += Number(value) || 0
    }
  }

  // 将结果赋值给最后一行（小计行）
  if (findSubtotalRow) {
    findSubtotalRow[field] = subtotal.toFixed(6)
  }
}

const handleInputChange = (row: any, column: any) => {
  // 按科目列层级汇总：最深父级 → 二级 → 一级合计
  calculateSubtotal(row, column, 'col_3_rowId')
  calculateSubtotal(row, column, 'col_2_rowId')
  calculateSubtotal(row, column, 'col_1_rowId')
}

const getJsonData = () => {
  const cloneTitleList = cloneDeep(titleList.value)
  cloneTitleList.forEach((item) => {
    if (item.isCopiedColumn) {
      delete item.isCopiedColumn
    }
    // 对数字之前的数字列，禁止再次编辑
    if (item.dataType === DataTypeEnum.BIG_DECIMAL) {
      item.isDisabledColumn = true
    }
  })

  const cloneTableData = cloneDeep(tableData.value)
  cloneTableData.forEach((item) => {
    Object.keys(item).forEach((key) => {
      if (key.endsWith('_isNew')) {
        delete item[key]
      }
    })
  })
  const json = JSON.stringify({
    tableData: cloneTableData,
    titleList: cloneTitleList,
  })
  return json
}

defineExpose({
  getJsonData,
})
</script>

<style lang="scss" scoped>
.budget-reporting-container {
  flex: 1;
  overflow: hidden;
  border-radius: 8px;
  :deep(.vxe-table--body-wrapper) {
    scrollbar-width: thin !important;
  }
}
</style>
