export interface Record {
  id: string
  name: string
  description: string
  createAt: string
  createBy: string
  updateAt: string
  updateBy: string
  publishedVersionCount: number
  totalVersionCount: number
}

export interface getProcessDefinitionListInfo {
  records: Record[]
  total: number
  size: number
  current: number
  pages: number
}
