/** 我的工作台模拟数据（前端自持，暂无后端接口） */
import { PROJECT_TYPE_CODE } from '@bizOps/constants/projectEnums'

export type Tone = 'primary' | 'warning' | 'danger' | 'orange' | 'info'

/** 工作台里的项目类型：开拓类项目与正式项目 */
export type WorkbenchProjectType = '开拓' | '正式'

const PROJECT_TYPE_BY_WORKBENCH_TYPE: Record<WorkbenchProjectType, number> = {
  开拓: PROJECT_TYPE_CODE.EXPLORE,
  正式: PROJECT_TYPE_CODE.ESTABLISHED,
}

/** 工作台项目类型 → 项目类型编码（1-开拓项目，2-立项项目） */
export const getProjectType = (type: WorkbenchProjectType) =>
  PROJECT_TYPE_BY_WORKBENCH_TYPE[type]

export interface TodoSummaryItem {
  key: string
  label: string
  count: number
  tip: string
  tone: Tone
  /** 固定页面跳转地址 */
  path?: string
  /** 项目类型，决定跳到哪个项目菜单 */
  type?: WorkbenchProjectType
}

export interface FollowProjectItem {
  id: string
  name: string
  code: string
  owner: string
  type: WorkbenchProjectType
  status: string
  budgetRate: number | null
  receiveRate: number | null
  weekProgress: string
  tone: Tone
}

export interface ContractNodeItem {
  id: string
  kind: '收款' | '付款'
  stage: string
  project: string
  amountLabel: string
  dueLabel: string
  date: string
  overdue: boolean
}

export interface RiskBriefItem {
  id: string
  projectName: string
  reason: string
  metric: string
  level: 'warn' | 'danger'
  /** 项目类型，决定跳到哪个项目菜单 */
  type: WorkbenchProjectType
}

export const workbenchMeta = {
  role: '经营主管',
  dept: '创新质量部',
  syncTime: '2026-11-12 06:30',
}

export const todoSummaries: TodoSummaryItem[] = [
  {
    key: 'approval',
    label: '待我审批',
    count: 3,
    tip: '智慧园区综合管控平台 — 正式立项',
    tone: 'primary',
    path: '/approvals',
  },
  {
    key: 'progress',
    label: '跟进进展未报/逾期',
    count: 3,
    tip: '某集团数据中台预研',
    tone: 'warning',
    type: '开拓',
  },
  {
    key: 'budget',
    label: '预算超阈值',
    count: 4,
    tip: '智慧园区综合管控平台',
    tone: 'danger',
    type: '正式',
  },
  {
    key: 'contract',
    label: '合同节点临期/逾期',
    count: 6,
    tip: '海洋观测数据服务平台 · 进展款',
    tone: 'orange',
    path: '/contracts',
  },
]

export const followProjects: FollowProjectItem[] = [
  {
    id: 'P001',
    name: '智慧园区综合管控平台',
    code: 'XM-2026-001',
    owner: '李明',
    type: '正式',
    status: '进行中',
    budgetRate: 86.3,
    receiveRate: 53.3,
    weekProgress: '不强制',
    tone: 'orange',
  },
  {
    id: 'P002',
    name: '新能源场站运维数字化',
    code: 'XM-2026-008',
    owner: '王芳',
    type: '正式',
    status: '进行中',
    budgetRate: 95.8,
    receiveRate: 80.0,
    weekProgress: '正常',
    tone: 'danger',
  },
  {
    id: 'P010',
    name: '海洋观测数据服务平台',
    code: 'XM-2026-022',
    owner: '郑薇',
    type: '正式',
    status: '进行中',
    budgetRate: 82.4,
    receiveRate: 50.0,
    weekProgress: '正常',
    tone: 'orange',
  },
  {
    id: 'P006',
    name: '某集团数据中台预研',
    code: 'KT-2026-003',
    owner: '周婷',
    type: '开拓',
    status: '运行中',
    budgetRate: null,
    receiveRate: null,
    weekProgress: '逾期',
    tone: 'warning',
  },
  {
    id: 'P012',
    name: '工业视觉质检产线',
    code: 'XM-2026-025',
    owner: '赵强',
    type: '正式',
    status: '进行中',
    budgetRate: 30.8,
    receiveRate: 50.0,
    weekProgress: '正常',
    tone: 'primary',
  },
  {
    id: 'P007',
    name: '低空经济监测方案开拓',
    code: 'KT-2026-011',
    owner: '孙磊',
    type: '开拓',
    status: '运行中',
    budgetRate: null,
    receiveRate: null,
    weekProgress: '未报',
    tone: 'warning',
  },
]

export const contractNodes: ContractNodeItem[] = [
  {
    id: 'N1',
    kind: '收款',
    stage: '进展款',
    project: '海洋观测数据服务平台',
    amountLabel: '144万',
    dueLabel: '逾期 63 天',
    date: '2026-09-10',
    overdue: true,
  },
  {
    id: 'N2',
    kind: '收款',
    stage: '验收款',
    project: '智慧园区综合管控平台',
    amountLabel: '196万',
    dueLabel: '逾期 18 天',
    date: '2026-10-25',
    overdue: true,
  },
  {
    id: 'N3',
    kind: '收款',
    stage: '预付款',
    project: '新能源场站运维数字化',
    amountLabel: '120万',
    dueLabel: '临期 5 天',
    date: '2026-11-17',
    overdue: false,
  },
  {
    id: 'N4',
    kind: '付款',
    stage: '外协节点',
    project: '工业视觉质检产线',
    amountLabel: '36万',
    dueLabel: '临期 12 天',
    date: '2026-11-24',
    overdue: false,
  },
  {
    id: 'N5',
    kind: '收款',
    stage: '尾款',
    project: '轨道交通信号仿真系统',
    amountLabel: '80万',
    dueLabel: '临期 15 天',
    date: '2026-11-27',
    overdue: false,
  },
  {
    id: 'N6',
    kind: '付款',
    stage: '采购节点',
    project: '电力巡检机器人集成',
    amountLabel: '52万',
    dueLabel: '逾期 7 天',
    date: '2026-11-05',
    overdue: true,
  },
  {
    id: 'N7',
    kind: '收款',
    stage: '里程碑款',
    project: '工业互联网边缘网关',
    amountLabel: '95万',
    dueLabel: '临期 20 天',
    date: '2026-12-02',
    overdue: false,
  },
  {
    id: 'N8',
    kind: '收款',
    stage: '进展款',
    project: '某市应急指挥可视化',
    amountLabel: '60万',
    dueLabel: '临期 28 天',
    date: '2026-12-10',
    overdue: false,
  },
]

export const riskBriefs: RiskBriefItem[] = [
  {
    id: 'R1',
    projectName: '新能源场站运维数字化',
    reason: '预算执行率 95.8%，已超 90% 阈值',
    metric: '95.8%',
    level: 'danger',
    type: '正式',
  },
  {
    id: 'R2',
    projectName: '智慧园区综合管控平台',
    reason: '预算执行率 86.3%，达 80% 预警',
    metric: '86.3%',
    level: 'warn',
    type: '正式',
  },
  {
    id: 'R3',
    projectName: '海洋观测数据服务平台',
    reason: '收款节点逾期 2 个，未到齐 240 万',
    metric: '逾期×2',
    level: 'danger',
    type: '正式',
  },
  {
    id: 'R4',
    projectName: '低空经济监测方案开拓',
    reason: '周进展逾期未上报',
    metric: '周进展',
    level: 'warn',
    type: '开拓',
  },
  {
    id: 'R5',
    projectName: '电力巡检机器人集成',
    reason: '项目已暂停超过 60 天',
    metric: '暂停',
    level: 'warn',
    type: '正式',
  },
  {
    id: 'R6',
    projectName: '某市应急指挥可视化',
    reason: '正式项目尚未编制预算',
    metric: '未建预算',
    level: 'warn',
    type: '正式',
  },
  {
    id: 'R7',
    projectName: '某集团数据中台预研',
    reason: '市场开拓周进展连续 2 周未报',
    metric: '未报×2',
    level: 'danger',
    type: '开拓',
  },
  {
    id: 'R8',
    projectName: '工业视觉质检产线',
    reason: '外协付款节点临期，需确认发票',
    metric: '临期',
    level: 'warn',
    type: '正式',
  },
]
