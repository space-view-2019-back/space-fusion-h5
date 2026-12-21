import {
  PROJECT_CATEGORY_OPTIONS,
  PROJECT_TYPE_CODE,
} from '@bizOps/constants/projectEnums'

import type {
  ProjectBatchSaveRowDTO,
  ProjectBatchSaveRowDTOProjectCategoryEnum,
  ProjectBatchSaveRowDTOProjectTypeEnum,
  ProjectImportRowVO,
} from '@/api/generated/sat-biz-ops'
import { generateProjectNumber } from '@/utils/projectNumber'

/**
 * 项目导入映射：导入解析行 → 后端批量保存入参。
 *
 * 后端批量保存是整批原子的：任一行缺必填字段则整批不保存。
 * 因此这里先逐行校验，缺必填字段的行不提交，只提交完整的行，
 * 模板里没有的字段不传，保存后由后端留空。
 */

/** 导入解析时把名称解析成ID所需的上下文 */
export interface ProjectImportContext {
  /** 负责人姓名 → 用户ID */
  userIdByName: Map<string, string>
  /** 部门名称 → 部门ID */
  deptIdByName: Map<string, string>
  /** 用户ID → 所属部门ID */
  deptIdByUser: (userId: string) => string
}

/** 未导入的行及缺失的字段 */
export interface SkippedImportRow {
  /** Excel 行号 */
  rowNum?: number
  /** 项目名称 */
  projectName: string
  /** 缺失的必填字段 */
  missing: string[]
}

/** 导入映射结果 */
export interface ProjectImportMapping {
  /** 可提交的后端入参 */
  rows: ProjectBatchSaveRowDTO[]
  /** 未导入的行 */
  skipped: SkippedImportRow[]
}

/** 部门-用户树节点 */
interface TreeNode {
  /** 用户树里是姓名，部门树里是部门名 */
  label?: string
  deptName?: string
  value?: string | number
  id?: string | number
  children?: TreeNode[]
}

/** 树节点名称：用户树是姓名，部门树是部门名 */
const readNodeName = (node: TreeNode): string =>
  String(node.label ?? node.deptName ?? '').trim()

/** 树节点ID */
const readNodeId = (node: TreeNode): string => {
  const id = node.value ?? node.id
  return id === undefined || id === null ? '' : String(id)
}

/** 用户树 → 姓名到用户ID（叶子节点是用户，同名取先出现的） */
export const buildUserIdByNameMap = (
  nodes: TreeNode[] = []
): Map<string, string> => {
  const map = new Map<string, string>()

  const walk = (list: TreeNode[]) => {
    list.forEach((node) => {
      if (!node) return
      if (node.children?.length) {
        walk(node.children)
        return
      }
      const name = readNodeName(node)
      const id = readNodeId(node)
      if (name && id && !map.has(name)) map.set(name, id)
    })
  }

  walk(nodes)
  return map
}

/** 部门树 → 部门名到部门ID */
export const buildDeptIdByNameMap = (
  nodes: TreeNode[] = []
): Map<string, string> => {
  const map = new Map<string, string>()

  const walk = (list: TreeNode[]) => {
    list.forEach((node) => {
      if (!node) return
      const name = readNodeName(node)
      const id = readNodeId(node)
      if (name && id && !map.has(name)) map.set(name, id)
      if (node.children?.length) walk(node.children)
    })
  }

  walk(nodes)
  return map
}

/** 去掉分隔符与空格，只留可以比对的文字 */
const normalizeMatchText = (text: string): string =>
  text.replace(/[\s/、,，·\-_]/g, '')

/**
 * 项目分类归一：数字码原样透传（后端枚举 1-5），中文按标签匹配。
 * 标签只写一部分也算命中（如「整星」对应「整星/平台」），
 * 取不到值说明这一格没填或写法认不出来，交给必填校验拦下。
 */
export const normalizeProjectCategory = (
  raw?: string | number | null
): string | undefined => {
  if (raw === undefined || raw === null) return undefined
  const text = String(raw).trim()
  if (!text) return undefined
  if (/^\d+$/.test(text)) return text
  const keyword = normalizeMatchText(text)
  if (!keyword) return undefined
  // 分类只写一部分也认（如「整星」对应「整星/平台」）
  const hit = PROJECT_CATEGORY_OPTIONS.find((option) => {
    const label = normalizeMatchText(option.label)
    return (
      label === keyword || label.includes(keyword) || keyword.includes(label)
    )
  })
  return hit ? String(hit.value) : undefined
}

/** 项目负责人ID：后端已解析的直接用，否则按姓名匹配用户 */
const resolveLeaderId = (
  row: ProjectImportRowVO,
  context: ProjectImportContext
): string => {
  const backendId = String(row.projectLeaderId ?? '').trim()
  if (backendId) return backendId
  const leaderName = String(row.projectLeaderName ?? '').trim()
  if (!leaderName) return ''
  return context.userIdByName.get(leaderName) ?? ''
}

/**
 * 责任部门ID：后端已解析的直接用，否则按部门名匹配，
 * 部门名没匹配上时按负责人反查其所属部门
 */
const resolveDeptId = (
  row: ProjectImportRowVO,
  leaderId: string,
  context: ProjectImportContext
): string => {
  const backendId = String(row.responsibleDeptId ?? '').trim()
  if (backendId) return backendId
  const deptName = String(row.responsibleDeptName ?? '').trim()
  if (deptName) {
    const matched = context.deptIdByName.get(deptName)
    if (matched) return matched
  }
  return leaderId ? context.deptIdByUser(leaderId) : ''
}

/** 在研扩展字段：后端在项目类型为在研时必填 */
const researchFields = (row: ProjectImportRowVO) => ({
  contractAmount: row.contractAmount,
  signedContract: row.signedContract,
  deliveryDate: row.deliveryDate,
  directCostLimit: row.directCostLimit,
  laborCostLimit: row.laborCostLimit,
  indirectAllocationLimit: row.indirectAllocationLimit,
  targetProfit: row.targetProfit,
  weeklyProgress: row.weeklyProgress,
})

/**
 * 导入解析行 → 批量保存入参。
 * 模板里有的字段照搬，没有的留空；缺必填字段的行不提交并记录原因。
 */
export const mapImportRows = (
  importRows: ProjectImportRowVO[],
  projectType: number,
  context: ProjectImportContext
): ProjectImportMapping => {
  const rows: ProjectBatchSaveRowDTO[] = []
  const skipped: SkippedImportRow[] = []
  const isResearch = projectType === PROJECT_TYPE_CODE.ESTABLISHED

  importRows.forEach((importRow, index) => {
    const projectName = String(importRow.projectName ?? '').trim()
    const rawCategory = String(importRow.projectCategory ?? '').trim()
    const projectCategory = normalizeProjectCategory(rawCategory)
    const userName = String(importRow.userName ?? '').trim()
    const leaderId = resolveLeaderId(importRow, context)
    const deptId = resolveDeptId(importRow, leaderId, context)

    const missing: string[] = []
    if (!projectName) missing.push('项目名称')
    if (!projectCategory) {
      missing.push(
        rawCategory ? `项目分类「${rawCategory}」认不出来` : '项目分类'
      )
    }
    if (!userName) missing.push('用户')
    if (!leaderId) missing.push('项目负责人')
    if (!deptId) missing.push('责任部门')

    if (isResearch) {
      if (importRow.contractAmount === undefined) missing.push('合同总额')
      if (importRow.signedContract === undefined) missing.push('是否签署合同')
      if (!importRow.deliveryDate) missing.push('交付时间')
      if (importRow.directCostLimit === undefined)
        missing.push('直接成本支出上限额')
      if (importRow.laborCostLimit === undefined) missing.push('人工支出上限额')
      if (importRow.indirectAllocationLimit === undefined)
        missing.push('间接分摊支出上限额')
      if (importRow.targetProfit === undefined) missing.push('目标利润')
    }

    if (missing.length) {
      skipped.push({
        rowNum: importRow.rowNum ?? index + 1,
        projectName,
        missing,
      })
      return
    }

    const row: ProjectBatchSaveRowDTO = {
      rowNum: importRow.rowNum,
      // 项目代号必填：模板没填时先由前端生成占位值
      projectNumber:
        String(importRow.projectNumber ?? '').trim() || generateProjectNumber(),
      projectName,
      projectCategory:
        projectCategory as ProjectBatchSaveRowDTOProjectCategoryEnum,
      userName,
      projectLeaderId: leaderId,
      responsibleDeptId: deptId,
      userInitialDemand:
        String(importRow.userInitialDemand ?? '').trim() || undefined,
      projectType: String(projectType) as ProjectBatchSaveRowDTOProjectTypeEnum,
    }

    if (isResearch) {
      Object.assign(row, researchFields(importRow))
    }

    rows.push(row)
  })

  return { rows, skipped }
}
