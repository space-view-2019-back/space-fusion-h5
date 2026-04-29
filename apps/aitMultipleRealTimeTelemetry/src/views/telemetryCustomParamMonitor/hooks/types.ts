export interface SatelliteTreeNode {
  label: string
  value: string
  children?: SatelliteTreeNode[]
}

export interface SatelliteTreeRow {
  id: string
  parentId: string
  label: string
  isLeaf: boolean
}

export interface ParamListItem {
  pc: string
  pn: string
  paramIdMap: Record<string, string>
}

export interface SelectedPackagePayload {
  label: string
  value: string
  paramList: ParamListItem[]
  /** 多分包合并时勾选的全部包 value（与单包一致时可为 undefined） */
  packageValues?: string[]
}

export interface ParamTableRow {
  pc: string
  pn: string
  /** 用于表格勾选/缓存的稳定 key（优先 pc） */
  paramKey: string
  /** 后端返回：卫星Id -> 参数Id */
  paramIdMap: Record<string, string>
  packageLabel?: string
  /** API 分包 value，用于保存/还原多分包 */
  packageValue?: string
}

export interface SavedGroup {
  id: string
  name: string
  satelliteIds: string[]
  packageValue: string
  /** 勾选过的分包 API value 列表（与分包面板勾选一致）；持久化时应优先使用该字段还原 */
  packageValues?: string[]
  /**
   * 卫星Id -> (参数名称 pn -> 参数Id)
   * 注意：同一参数在不同卫星下 paramId 可能不同
   */
  paramIdMap: Record<string, Record<string, string>>
}

export interface SelectedTreeRow {
  id: string
  parentId: string
  label: string
  nodeType: 'satellite' | 'package' | 'param'
  /** 展示用：取当前卫星下的 paramId（若存在） */
  paramId?: string
}

/** 自定义参数并行显示表格行 */
export interface DisplayRow {
  satelliteName: string
  modelName: string
  sourceLabel: string
  paramName: string
  paramCode: string
  /** 参数 id（订阅 / 展示） */
  paramId: string
  currentValue: string
  unit: string
  updateTime: string
}
