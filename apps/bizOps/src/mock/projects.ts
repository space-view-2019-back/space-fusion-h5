/** 经营看板共用项目清单（前端自持模拟数据，暂无后端接口） */

export type ProjectType = '开拓' | '正式'

export type ProjectStatus =
  | '进行中'
  | '运行中'
  | '暂停'
  | '终止'
  | '完结'
  | '已转化'
  | '初步立项'

export type WarnLevel = 'normal' | 'warn' | 'danger' | 'paused'

export interface ProjectItem {
  id: string
  name: string
  code: string
  type: ProjectType
  status: ProjectStatus
  owner: string
  dept: string
  /** 立项日期 */
  startDate: string
  budgetTotal: number | null
  budgetUsed: number
  contractAmount: number
  receivedAmount: number
  /** 财经期初口径（万元） */
  financeOpening: number
  /** 财经本期发生口径（万元） */
  financePeriod: number
  /** 财经余额口径（万元） */
  financeBalance: number
  warn: WarnLevel
}

export const projects: ProjectItem[] = [
  {
    id: 'P001',
    name: '智慧园区综合管控平台',
    code: 'XM-2026-001',
    type: '正式',
    status: '进行中',
    owner: '李明',
    dept: '科研质量部',
    startDate: '2026-02-18',
    budgetTotal: 860,
    budgetUsed: 742,
    contractAmount: 980,
    receivedAmount: 620,
    financeOpening: 480,
    financePeriod: 262,
    financeBalance: 742,
    warn: 'warn',
  },
  {
    id: 'P002',
    name: '新能源场站运维数字化',
    code: 'XM-2026-008',
    type: '正式',
    status: '进行中',
    owner: '王芳',
    dept: '市场部',
    startDate: '2026-04-09',
    budgetTotal: 520,
    budgetUsed: 498,
    contractAmount: 600,
    receivedAmount: 480,
    financeOpening: 320,
    financePeriod: 178,
    financeBalance: 498,
    warn: 'danger',
  },
  {
    id: 'P003',
    name: '工业互联网边缘网关',
    code: 'XM-2025-032',
    type: '正式',
    status: '进行中',
    owner: '赵强',
    dept: '科研质量部',
    startDate: '2025-07-15',
    budgetTotal: 340,
    budgetUsed: 210,
    contractAmount: 380,
    receivedAmount: 190,
    financeOpening: 120,
    financePeriod: 90,
    financeBalance: 210,
    warn: 'normal',
  },
  {
    id: 'P004',
    name: '某市应急指挥可视化',
    code: 'XM-2026-015',
    type: '正式',
    status: '进行中',
    owner: '陈静',
    dept: '市场部',
    startDate: '2026-06-20',
    budgetTotal: null,
    budgetUsed: 86,
    contractAmount: 0,
    receivedAmount: 0,
    financeOpening: 40,
    financePeriod: 46,
    financeBalance: 86,
    warn: 'normal',
  },
  {
    id: 'P005',
    name: '轨道交通信号仿真系统',
    code: 'XM-2025-021',
    type: '正式',
    status: '完结',
    owner: '刘洋',
    dept: '科研质量部',
    startDate: '2025-05-14',
    budgetTotal: 1200,
    budgetUsed: 1180,
    contractAmount: 1350,
    receivedAmount: 1350,
    financeOpening: 1100,
    financePeriod: 80,
    financeBalance: 1180,
    warn: 'normal',
  },
  {
    id: 'P006',
    name: '某集团数据中台预研',
    code: 'KT-2026-003',
    type: '开拓',
    status: '运行中',
    owner: '周婷',
    dept: '市场部',
    startDate: '2026-08-05',
    budgetTotal: null,
    budgetUsed: 0,
    contractAmount: 0,
    receivedAmount: 0,
    financeOpening: 0,
    financePeriod: 12,
    financeBalance: 12,
    warn: 'normal',
  },
  {
    id: 'P007',
    name: '低空经济监测方案开拓',
    code: 'KT-2026-011',
    type: '开拓',
    status: '运行中',
    owner: '孙磊',
    dept: '市场部',
    startDate: '2026-11-06',
    budgetTotal: null,
    budgetUsed: 0,
    contractAmount: 0,
    receivedAmount: 0,
    financeOpening: 0,
    financePeriod: 8,
    financeBalance: 8,
    warn: 'normal',
  },
  {
    id: 'P008',
    name: '智能仓储调度系统开拓',
    code: 'KT-2025-029',
    type: '开拓',
    status: '已转化',
    owner: '李明',
    dept: '市场部',
    startDate: '2025-11-12',
    budgetTotal: null,
    budgetUsed: 0,
    contractAmount: 0,
    receivedAmount: 0,
    financeOpening: 0,
    financePeriod: 0,
    financeBalance: 0,
    warn: 'paused',
  },
  {
    id: 'P009',
    name: '电力巡检机器人集成',
    code: 'XM-2026-019',
    type: '正式',
    status: '暂停',
    owner: '吴浩',
    dept: '科研质量部',
    startDate: '2026-03-25',
    budgetTotal: 450,
    budgetUsed: 180,
    contractAmount: 500,
    receivedAmount: 150,
    financeOpening: 100,
    financePeriod: 80,
    financeBalance: 180,
    warn: 'paused',
  },
  {
    id: 'P010',
    name: '海洋观测数据服务平台',
    code: 'XM-2026-022',
    type: '正式',
    status: '进行中',
    owner: '郑薇',
    dept: '科研质量部',
    startDate: '2026-05-30',
    budgetTotal: 680,
    budgetUsed: 560,
    contractAmount: 720,
    receivedAmount: 360,
    financeOpening: 300,
    financePeriod: 260,
    financeBalance: 560,
    warn: 'warn',
  },
  {
    id: 'P011',
    name: '政务云安全加固开拓',
    code: 'KT-2026-015',
    type: '开拓',
    status: '初步立项',
    owner: '周婷',
    dept: '市场部',
    startDate: '2026-07-08',
    budgetTotal: null,
    budgetUsed: 0,
    contractAmount: 0,
    receivedAmount: 0,
    financeOpening: 0,
    financePeriod: 0,
    financeBalance: 0,
    warn: 'normal',
  },
  {
    id: 'P012',
    name: '工业视觉质检产线',
    code: 'XM-2026-025',
    type: '正式',
    status: '进行中',
    owner: '赵强',
    dept: '科研质量部',
    startDate: '2026-10-16',
    budgetTotal: 390,
    budgetUsed: 120,
    contractAmount: 420,
    receivedAmount: 210,
    financeOpening: 40,
    financePeriod: 80,
    financeBalance: 120,
    warn: 'normal',
  },
]
