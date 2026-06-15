/** AI 解析返回的包参数项 */
export interface AiCodeListItem {
  code: string // 参数代号（如 XH030）
  type: number // 统计类型：1=区间类, 2=计数类, 3=状态类
  keys: string[] // [0]=包ID, [1]=参数ID
  rang?: string // 区间/计数/状态类的取值（如区间类 "0~50"）
}

/** AI 解析报表数据返回结构 */
export interface AiParseResult {
  title?: string
  contentSummary?: string
  codeList?: AiCodeListItem[]
}

/** 报表规划队列搜索参数 */
export interface ReportPlanSearchParams {
  reportName?: string
  contentSummary?: string
  satelliteId?: string[]
  creator?: string
  params?: string[]
  statPeriod?: string
  usageRange?: string
  startTime?: string
  endTime?: string
}

/** 报表规划队列行数据 */
export interface ReportPlanRow {
  id: string
  reportName: string
  satelliteId: string
  creator: string
  createTime: string
  status: string // pending | running | completed | failed | cancelled
  progress: number
  shared: string[] // 用户ID列表，显示时通过 idNicknameMap 转换
  updateTime: string
}

/** 统计周期选项 */
export const STAT_PERIOD_OPTIONS = [
  { label: '1个月', value: '1m' },
  { label: '2个月', value: '2m' },
  { label: '3个月', value: '3m' },
  { label: '6个月', value: '6m' },
]

/** 使用范围选项 */
export const USAGE_RANGE_OPTIONS = [
  { label: '单星', value: 'single' },
  { label: '批量', value: 'batch' },
]

/** 参数选项已改为从卫星遥测数据动态加载，不再使用硬编码列表 */

/** 统计类型选项 */
export const TOTAL_TYPE_OPTIONS = [
  { label: '区间类', value: 1 },
  { label: '计数类', value: 2 },
  { label: '状态类', value: 3 },
]

/** 状态类选中项（存储 value + label，清空时整体置 null） */
export interface StateOptionItem {
  value: string
  label: string
}

/** 已选参数配置行数据 */
export interface SelectedParamConfig {
  paramId: string
  paraName: string
  paraCode: string
  totalType: number // 1=区间类, 2=计数类, 3=状态类
  min: string
  max: string
  stateOption: StateOptionItem | null // 状态类：选中项，清空时为 null
  packageId?: string // 遥测包 ID（用于分组）
  packageName?: string // 遥测包名称（用于分组）
  paramList: RelatedParamConfig[]
}

/** 按遥测包分组的参数配置 */
export interface PackageParamGroup {
  packageId: string // 遥测包 ID
  packageName: string // 遥测包名称
  params: SelectedParamConfig[] // 该包下的参数列表
}

/** 关联参数配置（子节点跟随父节点统计类型，状态类时携带 stateOption） */
export interface RelatedParamConfig {
  paramId: string
  paraName: string
  paraCode: string
  totalType?: number // 继承父节点统计类型：1=区间类, 2=计数类, 3=状态类
  stateOption?: StateOptionItem[] // 状态类：多选选中项数组
}

/** 报表类型选项 */
export const REPORT_TYPE_OPTIONS = [
  { label: '轨道健康判读', value: 'orbit' },
  { label: '电源健康判读', value: 'power' },
  { label: '姿态健康判读', value: 'attitude' },
  { label: '热控健康判读', value: 'thermal' },
  { label: '综合健康判读', value: 'comprehensive' },
]

/** 报表结果参数行数据 */
export interface ReportResultParam {
  name: string
  avg: string[]
  max: string[]
  min: string[]
  curveData: number[] // 曲线数据，用于 ECharts mini 图
  curveColor: string // 曲线颜色
}

/** 报表结果汇总行数据 */
export interface ReportResultSummary {
  abnormalParams: number[] // 各月异常参数数
  conclusions: string[] // 各月结论: '正常' | '异常'
  abnormalAnalysis: string // 异常结果分析文本
}

/** 报表状态选项 */
export const REPORT_STATUS_OPTIONS = [
  { label: '排队中', value: 'pending' },
  { label: '生成中', value: 'running' },
  { label: '已完成', value: 'completed' },
  { label: '失败', value: 'failed' },
  { label: '已取消', value: 'cancelled' },
]

/** queryCondition 中单个参数的解析详情 */
export interface QueryConditionParamDetail {
  paramId: string
  paramName: string
  paramCode: string
  packageName: string
  totalType: string
  totalTypeLabel: string
  min: string
  max: string
  relatedParams: { paramId: string; paramName: string; paramCode: string }[]
}

/** queryCondition 解析后的完整结构 */
export interface ParsedQueryCondition {
  reportName: string
  reportDesc: string
  reportType: string
  satelliteId: string
  timeRange: { startTime: string; endTime: string }
  timeRanges: { startTime: string; endTime: string }[]
  params: QueryConditionParamDetail[]
}
