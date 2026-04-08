import { ElMessage } from 'element-plus'
import { processJson } from '../../../api/low-code/types'

// 导出重构后的 hooks
export { useFormData } from './useFormData'
export { useProcessFlow } from './useProcessFlow'
export { useFormValidation } from './useFormValidation'
export { useSubTable } from './useSubTable'
export { useFormSubmit } from './useFormSubmit'
export { useDialogHelpers } from './useDialogHelpers'
export { useFormInit } from './useFormInit'
export { useCellMerge } from './useCellMerge'
export { useSearch } from './useSearch'
export { useTable } from './useTable'
export { useUploadPreview } from './useUploadPreview'
export { useAutoRowHeight } from './useAutoRowHeight'

/**
 * 节点属性（显式结构化）
 *
 * DingTalkProcessNodeSubmitPropertiesDTO
 */
export interface DingTalkProcessNodeSubmitPropertiesDTO {
  /**
   * 审批方式与类型
   */
  actType?: ActType
  /**
   * MANUAL/AUTO_AGREE/AUTO_REFUSE
   */
  approvalType?: ApprovalType
  /**
   * 审批人/角色配置
   */
  commonApprover?: CommonApprover
  /**
   * 当 commonApprover = ROLE 时使用
   */
  roleList?: string[]
  /**
   * 当 commonApprover = SPECIFIED_MEMBER 时使用
   */
  userList?: string[]
  [property: string]: any
}

/**
 * 审批方式与类型
 */
export enum ActType {
  And = 'AND',
  Default = 'DEFAULT',
  Or = 'OR',
}

/**
 * MANUAL/AUTO_AGREE/AUTO_REFUSE
 */
export enum ApprovalType {
  AutoAgree = 'AUTO_AGREE',
  AutoRefuse = 'AUTO_REFUSE',
  Manual = 'MANUAL',
}

/**
 * 审批人/角色配置
 */
export enum CommonApprover {
  Role = 'ROLE',
  Self = 'SELF',
  SpecifiedMember = 'SPECIFIED_MEMBER',
}

/**
 * 基础信息
 */
export enum Type {
  Start = 'START', // 开始节点
  Approver = 'APPROVER', // 审批节点
  Audit = 'AUDIT', // 办理节点
  Condition = 'CONDITION', // 条件节点
  Notifier = 'NOTIFIER', // 抄送节点
  Route = 'ROUTE', // 路由节点
}

/**
 * 钉钉流程节点配置（启动审批流程时使用）
 * 用于指定审批流程的节点配置，包括审批人、条件等
 * 当提供此配置时，系统会根据配置启动对应的审批流程
 *
 * DingTalkProcessNodeSubmitDTO
 *
 * 子节点（提交不传条件分支，条件在流程配置阶段已固定）
 */
export interface DingTalkProcessNodeSubmitDTO {
  /**
   * 子节点（提交不传条件分支，条件在流程配置阶段已固定）
   */
  name?: string
  nodeId?: string
  prevId?: string
  /**
   * 节点属性（显式结构化）
   */
  properties?: DingTalkProcessNodeSubmitPropertiesDTO
  /**
   * 基础信息
   */
  type?: Type
  [property: string]: any
}

export const processToData = (data: processJson, type?: 'permission') => {
  console.log(data, ' data ')

  let result: DingTalkProcessNodeSubmitDTO[] = []
  const deepData = (_data: processJson) => {
    // @ts-ignore
    if (_data.routeNode) {
      // @ts-ignore
      result.push({ ..._data.route })
      // @ts-ignore
      result.push({ ..._data.routeNode })
    }

    const data: any = {
      name: _data.name,
      nodeId: _data.nodeId,
      type: _data.type as Type,
      prevId: _data.prevId,
      properties: {
        ..._data.properties,
        userList: _data.userItem
          ? _data.userItem.map((item: any) => item.value)
          : [],
      },
    }

    if (type === 'permission') {
      data.formEditPermPropertiesList = _data.formEditPermPropertiesList
    }

    // @ts-ignore
    if (_data.condition) {
      // @ts-ignore
      data.condition = _data.condition
    }

    result.push(data)

    if (_data.childNode) {
      deepData(_data.childNode)
    }
  }

  const newData: any = {
    name: data.name,
    nodeId: data.nodeId,
    type: data.type as Type,
    properties: {
      userList: data.userItem.map((item: any) => item.value),
    },
  }

  if (type === 'permission') {
    newData.formEditPermPropertiesList = data.formEditPermPropertiesList
  }

  result.push(newData)

  // @ts-ignore
  if (data && data.routeNode) {
    // @ts-ignore
    result.push({ ...data.route })
    // @ts-ignore
    result.push({ ...data.routeNode })
  }

  if (data.childNode) {
    deepData(data.childNode)
  }

  return result
}

export const parseBlankTemplate = (template: string) => {
  interface BlankInfo {
    index: number
    position: number
    placeholder: string
  }

  const blankRegex = /\{{{bank}}}/g
  const blanks: BlankInfo[] = []
  const errors: string[] = []
  let match

  while ((match = blankRegex.exec(template)) !== null) {
    blanks.push({
      index: parseInt(match[1]),
      position: match.index,
      placeholder: match[0],
    })
  }

  if (blanks.length === 0) {
    errors.push('模板中没有找到填空位置，请使用 {{{bank}}} 标记')
  }

  // 检查编号连续性
  // const indices = blanks.map((b) => b.index).sort((a, b) => a - b)
  // for (let i = 0; i < indices.length; i++) {
  //   if (indices[i] !== i + 1) {
  //     errors.push(`填空编号不连续，期望 ${i + 1}，实际 ${indices[i]}`)
  //     break
  //   }
  // }

  // // 检查重复
  // const uniqueIndices = new Set(indices)
  // if (uniqueIndices.size !== indices.length) {
  //   errors.push('存在重复的填空编号')
  // }

  return {
    isValid: errors.length === 0,
    blanks: blanks.sort((a, b) => a.index - b.index),
    errors,
  }
}

// 传统复制方法
export const fallbackCopyText = (text: string) => {
  const textArea = document.createElement('textarea')
  textArea.value = text
  textArea.style.cssText = 'position:fixed;left:-9999px;opacity:0;'
  document.body.appendChild(textArea)
  textArea.select()

  try {
    const successful = document.execCommand('copy')
    document.body.removeChild(textArea)
    if (successful) {
      ElMessage.success('复制成功')
    } else {
      ElMessage.error('复制失败，请手动复制')
    }
  } catch (err) {
    document.body.removeChild(textArea)
    ElMessage.error('复制失败，请手动复制')
  }
}
