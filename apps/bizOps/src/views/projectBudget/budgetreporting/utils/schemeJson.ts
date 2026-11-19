import {
  BUDGET_AMOUNT_COLUMN_COUNT,
  ConfigTypeEnum,
  DataTypeEnum,
  TitleVO,
} from '@bizOps/api/budgetConfig'

/** 一级科目行标记：后端在扁平行里用 _rowType 标出「科目汇总行」 */
export const SUBJECT_ROW_TYPE = 'SUBJECT'

/** 明细列为空时的占位值 */
export const EMPTY_DETAIL = '--'

/** 与后端 _uniqueId 同格式：32 位十六进制 */
export const createRowId = () =>
  Array.from({ length: 4 })
    .map(() =>
      Math.floor(Math.random() * 0x100000000)
        .toString(16)
        .padStart(8, '0')
    )
    .join('')

/**
 * schemeJson（预算方案快照）结构说明：
 * - titleList：表头描述，columnId 对应明细行里的 col_<columnId> 字段
 * - tableData：明细行数据，含 col_<id> / col_<id>_configType / col_<id>_rowId
 * 科目列（1级/2级预算科目）没有 groupName，金额列按 groupName 分组（本年/上年）。
 */

/** 金额列数量：有 groupName 的列；兼容旧模板则回退固定 4 列 */
export const getAmountColumnCount = (list: any[]) => {
  const grouped = (list || []).filter((t) => !!t.groupName).length
  if (grouped > 0) return grouped
  return BUDGET_AMOUNT_COLUMN_COUNT
}

/** 科目列数量 = 总列数 - 金额列数量 */
export const getSubjectColumnCount = (list: any[]) =>
  Math.max((list?.length || 0) - getAmountColumnCount(list), 0)

/**
 * 归一化表头
 * - 科目列后端一般不带 dataType，缺省按字符串处理（避免被当成数值转成 NaN）
 * - 金额列缺省按数值处理
 */
export const normalizeTitleList = (list: any[]): TitleVO[] => {
  const titles = list || []
  const subjectCount = getSubjectColumnCount(titles)
  return titles.map((title: any, index: number) => ({
    ...title,
    configType: Number(title.configType ?? 0) as ConfigTypeEnum,
    dataType: (title.dataType === undefined || title.dataType === null
      ? index >= subjectCount
        ? DataTypeEnum.BIG_DECIMAL
        : DataTypeEnum.STRING
      : Number(title.dataType)) as DataTypeEnum,
  }))
}

/**
 * 归一化明细行
 * - 补齐缺失的列值 / configType / rowId / _uniqueId
 * - 数值列按数字处理（空值保持空，不填 0）；字符串列保持字符串
 */
export const normalizeTableData = (rows: any[], titles: TitleVO[]) => {
  const subjectCount = getSubjectColumnCount(titles)
  return (rows || []).map((row: any) => {
    const next: any = { ...row }
    next._uniqueId = row?._uniqueId || createRowId()
    titles.forEach((title: TitleVO, index: number) => {
      const colKey = `col_${title.columnId}`
      const configTypeKey = `${colKey}_configType`
      const rowIdKey = `${colKey}_rowId`

      if (!(configTypeKey in next)) {
        next[configTypeKey] =
          index < subjectCount
            ? ConfigTypeEnum.NORMAL
            : (title.configType ?? ConfigTypeEnum.NORMAL)
      }
      if (!(rowIdKey in next)) {
        next[rowIdKey] = ''
      }

      const value = next[colKey]
      if (value === undefined || value === null || value === '') {
        next[colKey] = title.dataType === DataTypeEnum.BIG_DECIMAL ? null : ''
        return
      }
      if (title.dataType === DataTypeEnum.BIG_DECIMAL) {
        const num = Number(value)
        next[colKey] = Number.isNaN(num) ? null : num
      } else {
        next[colKey] = String(value)
      }
    })
    return next
  })
}

/** 明细列是否为空（无二级明细） */
const isEmptyDetail = (row: any, detailField: string) => {
  if (!detailField) return false
  const value = row?.[detailField]
  return value === '' || value === null || value === undefined || value === EMPTY_DETAIL
}

/**
 * 把扁平行整理成「一级科目 + 二级明细」两层树
 * - 分组依据：一级科目列的 rowId；后端把明细行的 rowId 与所属一级科目保持一致
 * - 无 rowId 时按出现顺序归入当前一级科目
 * - 父行识别：_rowType === 'SUBJECT' > 明细列为空 > 同组第一行
 * - 返回的树节点与传入的行是同一对象引用，编辑可直接反映到原始数据
 */
export const buildSubjectTree = (
  rows: any[],
  parentField: string,
  detailField: string
) => {
  const parentMap = new Map<any, any>()
  const groups: any[][] = []
  let currentGroup: any[] | null = null
  let currentKey = ''

  ;(rows || []).forEach((row, index) => {
    const rowId = String(row?.[`${parentField}_rowId`] || '').trim()
    const isSubject = row?._rowType === SUBJECT_ROW_TYPE

    // 明确标记的一级科目：开启新分组
    if (isSubject) {
      currentKey = rowId || `__subject_${index}`
      currentGroup = [row]
      groups.push(currentGroup)
      return
    }

    // rowId 与当前一级科目一致：明细行
    if (rowId && currentGroup && currentKey === rowId) {
      currentGroup.push(row)
      return
    }

    // rowId 变了但没有 SUBJECT 标记：视为新的一级科目
    if (rowId) {
      currentKey = rowId
      currentGroup = [row]
      groups.push(currentGroup)
      return
    }

    // 无 rowId：归入当前一级科目，没有则自成一组
    if (currentGroup) {
      currentGroup.push(row)
      return
    }
    currentKey = `__row_${index}`
    currentGroup = [row]
    groups.push(currentGroup)
  })

  const tree: any[] = []
  groups.forEach((groupRows) => {
    const parentRow =
      groupRows.find((row) => row?._rowType === SUBJECT_ROW_TYPE) ??
      groupRows.find((row) => isEmptyDetail(row, detailField)) ??
      groupRows[0]

    const children = groupRows.filter((row) => row !== parentRow)
    parentRow.children = children
    parentRow._isSubjectRow = true
    children.forEach((child) => {
      child._isSubjectRow = false
      child._parentKey = currentKey
      parentMap.set(child, parentRow)
    })
    tree.push(parentRow)
  })

  return { tree, parentMap }
}
