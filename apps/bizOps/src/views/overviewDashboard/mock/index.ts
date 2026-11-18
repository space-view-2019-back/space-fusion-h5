/** 经营总览大屏模拟数据（前端自持，暂无后端接口） */
import type { ContractItem, FinanceRow, RiskItem } from '../hooks/types'

/** KPI 顶栏 */
export const overviewKpi = {
  formalActive: 28,
  formalPaused: 3,
  exploreRunning: 16,
  explorePreliminary: 5,
  contractTotal: 4860,
  receivedTotal: 3120,
  receiveRate: 64.2,
  yearExpectedReceive: 1980,
  yearReceived: 860,
  yearPlanReceive: 1120,
  financeExpenseTotal: 2456,
  budgetRiskCount: 7,
  syncTime: '2026-11-12 06:30',
}

/** 市场开拓状态统计 */
export const exploreStats = {
  total: 42,
  converted: 12,
  running: 16,
  paused: 4,
  terminated: 5,
  preliminary: 5,
}

/** 正式立项状态统计 */
export const formalStats = {
  total: 58,
  active: 28,
  paused: 3,
  terminated: 6,
  finished: 21,
}

/** 开拓项目各类别数量（合计 = exploreStats.total） */
export const exploreCategoryPie = [
  { name: '客户预研', value: 18 },
  { name: '市场开拓', value: 14 },
  { name: '技术预研', value: 7 },
  { name: '战略预研', value: 3 },
]

/** 正式项目各类别数据（合计 = formalStats.total） */
export const formalCategoryPie = [
  { name: '智慧城市', value: 16 },
  { name: '能源电力', value: 14 },
  { name: '工业互联', value: 12 },
  { name: '海洋装备', value: 9 },
  { name: '其他', value: 7 },
]

/** 月度到款 vs 支出（万元） */
export const monthlyCashflow = {
  months: [
    '1月',
    '2月',
    '3月',
    '4月',
    '5月',
    '6月',
    '7月',
    '8月',
    '9月',
    '10月',
    '11月',
  ],
  receive: [180, 210, 160, 320, 280, 350, 290, 410, 380, 420, 260],
  expense: [150, 170, 190, 220, 240, 260, 250, 280, 300, 310, 220],
}

/** 合同到款构成 */
export const contractPie = [
  { name: '已到款', value: 3120 },
  { name: '未到款', value: 1740 },
]

/** 年度到款构成 */
export const yearReceiveParts = [
  { name: '今年已到款', value: 860 },
  { name: '今年预计到款', value: 1120 },
]

export const risks: RiskItem[] = [
  {
    id: 'R1',
    projectName: '新能源场站运维数字化',
    reason: '预算执行率 95.8%，已超 90% 阈值',
    level: 'danger',
    metric: '95.8%',
  },
  {
    id: 'R2',
    projectName: '智慧园区综合管控平台',
    reason: '预算执行率 86.3%，达 80% 预警',
    level: 'warn',
    metric: '86.3%',
  },
  {
    id: 'R3',
    projectName: '海洋观测数据服务平台',
    reason: '收款节点逾期 2 个，未到齐 240 万',
    level: 'danger',
    metric: '逾期×2',
  },
  {
    id: 'R4',
    projectName: '电力巡检机器人集成',
    reason: '项目已暂停超过 60 天',
    level: 'warn',
    metric: '暂停',
  },
  {
    id: 'R5',
    projectName: '某市应急指挥可视化',
    reason: '正式项目尚未编制预算',
    level: 'warn',
    metric: '未建预算',
  },
  {
    id: 'R6',
    projectName: '低空经济监测方案开拓',
    reason: '周进展逾期未上报',
    level: 'warn',
    metric: '周进展',
  },
]

export const contracts: ContractItem[] = [
  {
    id: 'C1',
    project: '智慧园区综合管控平台',
    type: '收款',
    amount: 980,
    received: 620,
    status: '执行中',
  },
  {
    id: 'C2',
    project: '新能源场站运维数字化',
    type: '收款',
    amount: 600,
    received: 480,
    status: '执行中',
  },
  {
    id: 'C3',
    project: '智慧园区综合管控平台',
    type: '付款',
    amount: 180,
    paid: 120,
    status: '执行中',
  },
  {
    id: 'C4',
    project: '工业视觉质检产线',
    type: '收款',
    amount: 420,
    received: 210,
    status: '执行中',
  },
]

export const financeRows: FinanceRow[] = [
  {
    project: '智慧园区综合管控平台',
    subject: '采购费',
    opening: 180,
    period: 60,
    balance: 240,
    syncTime: '2026-11-12 06:30',
  },
  {
    project: '新能源场站运维数字化',
    subject: '外协费',
    opening: 100,
    period: 78,
    balance: 178,
    syncTime: '2026-11-12 06:30',
  },
  {
    project: '海洋观测数据服务平台',
    subject: '人工费用',
    opening: 200,
    period: 100,
    balance: 300,
    syncTime: '2026-11-12 06:30',
  },
]
