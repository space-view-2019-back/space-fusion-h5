/**
 * 合同草稿浏览器本地存储
 * Source: https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage
 */

/** 草稿来源：手动创建 / 文件导入 */
export type ContractDraftSourceType = 'manual' | 'import'

export interface LocalContractDraft {
  id: string
  contractName: string
  contractData: string
  /** 未标注的历史草稿视为手动 */
  sourceType?: ContractDraftSourceType
  createdAt: string
  updatedAt: string
}

export interface LocalDraftPageQuery {
  current?: number
  size?: number
  contractName?: string
}

export interface LocalDraftPageResult {
  records: LocalContractDraft[]
  total: number
}

const STORAGE_KEY = 'bizOps_contract_drafts'

const formatNow = () => {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

const createId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  return `draft_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
}

const readAll = (): LocalContractDraft[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

const writeAll = (list: LocalContractDraft[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
}

/** 保存或更新草稿，返回草稿 id */
export const saveLocalContractDraft = (payload: {
  id?: string
  contractName: string
  contractData?: string
  sourceType?: ContractDraftSourceType
}): string => {
  const list = readAll()
  const now = formatNow()
  const existingIndex = payload.id
    ? list.findIndex((item) => String(item.id) === String(payload.id))
    : -1

  if (existingIndex >= 0) {
    const prev = list[existingIndex]
    list[existingIndex] = {
      ...prev,
      contractName: payload.contractName,
      contractData: payload.contractData ?? prev.contractData,
      sourceType: payload.sourceType ?? prev.sourceType ?? 'manual',
      updatedAt: now,
    }
    writeAll(list)
    return String(prev.id)
  }

  const id = payload.id ? String(payload.id) : createId()
  list.unshift({
    id,
    contractName: payload.contractName,
    contractData: payload.contractData || '',
    sourceType: payload.sourceType ?? 'manual',
    createdAt: now,
    updatedAt: now,
  })
  writeAll(list)
  return id
}

/** 草稿来源展示文案 */
export const getContractDraftSourceLabel = (
  sourceType?: ContractDraftSourceType
) => {
  return sourceType === 'import' ? '导入' : '手动'
}

/** 分页查询本地草稿（按更新时间倒序） */
export const getLocalContractDraftPage = (
  query: LocalDraftPageQuery = {}
): LocalDraftPageResult => {
  const current = Math.max(1, query.current || 1)
  const size = Math.max(1, query.size || 10)
  const keyword = (query.contractName || '').trim().toLowerCase()

  let list = readAll().slice()
  list.sort((a, b) => {
    const aTime = a.updatedAt || a.createdAt || ''
    const bTime = b.updatedAt || b.createdAt || ''
    return bTime.localeCompare(aTime)
  })

  if (keyword) {
    list = list.filter((item) =>
      (item.contractName || '').toLowerCase().includes(keyword)
    )
  }

  const total = list.length
  const start = (current - 1) * size
  const records = list.slice(start, start + size)

  return { records, total }
}

/** 批量删除本地草稿 */
export const batchDeleteLocalContractDraft = (ids: Array<string | number>) => {
  if (!ids.length) return
  const idSet = new Set(ids.map((id) => String(id)))
  const next = readAll().filter((item) => !idSet.has(String(item.id)))
  writeAll(next)
}
