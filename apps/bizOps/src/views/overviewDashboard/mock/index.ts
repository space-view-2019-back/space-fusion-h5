/** 经营总览大屏模拟数据（前端自持，暂无后端接口） */
import type {
  CashflowPoint,
  ContractItem,
  FinanceRow,
  PeriodSnapshot,
} from '../hooks/types'
import type { PeriodKey } from '../utils/period'

/** 数据基准日，各周期区间以此为参照 */
export const baseDate = '2026-11-30'

/** mock 数据覆盖的最早日期，「全部」周期由此起算 */
export const historyStart = '2025-01-01'

/** 财经数据最近一次同步时间 */
export const financeSyncTime = '2026-11-12 06:30'

/**
 * 各周期的数据快照
 *
 * 口径：流水类指标按区间累计，存量类指标为区间内新立项项目的状态分布，
 * 「全部」为「本年 + 上一年」的逐项相加
 *
 * 快照为公司级汇总口径，`@/mock/projects` 为重点项目样本清单，两者不相等
 */
export const periodSnapshot: Record<PeriodKey, PeriodSnapshot> = {
  all: {
    formal: {
      total: 92,
      active: 49,
      paused: 5,
      terminated: 10,
      finished: 28,
    },
    explore: {
      total: 68,
      converted: 20,
      running: 25,
      paused: 7,
      terminated: 8,
      preliminary: 8,
    },
    formalCategory: [
      { name: '智慧城市', value: 25 },
      { name: '能源电力', value: 22 },
      { name: '工业互联', value: 19 },
      { name: '海洋装备', value: 15 },
      { name: '其他', value: 11 },
    ],
    exploreCategory: [
      { name: '客户预研', value: 29 },
      { name: '市场开拓', value: 22 },
      { name: '技术预研', value: 11 },
      { name: '战略预研', value: 6 },
    ],
    contractTotal: 8840,
    receivedTotal: 5820,
    planReceive: 2540,
    financeExpenseTotal: 4570,
  },
  month: {
    formal: {
      total: 6,
      active: 4,
      paused: 1,
      terminated: 0,
      finished: 1,
    },
    explore: {
      total: 7,
      converted: 2,
      running: 2,
      paused: 1,
      terminated: 0,
      preliminary: 2,
    },
    formalCategory: [
      { name: '智慧城市', value: 2 },
      { name: '能源电力', value: 2 },
      { name: '工业互联', value: 1 },
      { name: '海洋装备', value: 1 },
    ],
    exploreCategory: [
      { name: '客户预研', value: 3 },
      { name: '市场开拓', value: 2 },
      { name: '技术预研', value: 1 },
      { name: '战略预研', value: 1 },
    ],
    contractTotal: 480,
    receivedTotal: 260,
    planReceive: 160,
    financeExpenseTotal: 220,
  },
  quarter: {
    formal: {
      total: 14,
      active: 9,
      paused: 2,
      terminated: 1,
      finished: 2,
    },
    explore: {
      total: 15,
      converted: 3,
      running: 5,
      paused: 2,
      terminated: 1,
      preliminary: 4,
    },
    formalCategory: [
      { name: '智慧城市', value: 4 },
      { name: '能源电力', value: 4 },
      { name: '工业互联', value: 3 },
      { name: '海洋装备', value: 2 },
      { name: '其他', value: 1 },
    ],
    exploreCategory: [
      { name: '客户预研', value: 6 },
      { name: '市场开拓', value: 4 },
      { name: '技术预研', value: 3 },
      { name: '战略预研', value: 2 },
    ],
    contractTotal: 1420,
    receivedTotal: 680,
    planReceive: 480,
    financeExpenseTotal: 530,
  },
  year: {
    formal: {
      total: 58,
      active: 28,
      paused: 3,
      terminated: 6,
      finished: 21,
    },
    explore: {
      total: 42,
      converted: 12,
      running: 16,
      paused: 4,
      terminated: 5,
      preliminary: 5,
    },
    formalCategory: [
      { name: '智慧城市', value: 16 },
      { name: '能源电力', value: 14 },
      { name: '工业互联', value: 12 },
      { name: '海洋装备', value: 9 },
      { name: '其他', value: 7 },
    ],
    exploreCategory: [
      { name: '客户预研', value: 18 },
      { name: '市场开拓', value: 14 },
      { name: '技术预研', value: 7 },
      { name: '战略预研', value: 3 },
    ],
    contractTotal: 4860,
    receivedTotal: 3260,
    planReceive: 1120,
    financeExpenseTotal: 2590,
  },
  lastYear: {
    formal: {
      total: 34,
      active: 21,
      paused: 2,
      terminated: 4,
      finished: 7,
    },
    explore: {
      total: 26,
      converted: 8,
      running: 9,
      paused: 3,
      terminated: 3,
      preliminary: 3,
    },
    formalCategory: [
      { name: '智慧城市', value: 9 },
      { name: '能源电力', value: 8 },
      { name: '工业互联', value: 7 },
      { name: '海洋装备', value: 6 },
      { name: '其他', value: 4 },
    ],
    exploreCategory: [
      { name: '客户预研', value: 11 },
      { name: '市场开拓', value: 8 },
      { name: '技术预研', value: 4 },
      { name: '战略预研', value: 3 },
    ],
    contractTotal: 3980,
    receivedTotal: 2560,
    planReceive: 1420,
    financeExpenseTotal: 1980,
  },
}

/** 月度到款 vs 支出（万元），日期为所属月末 */
export const cashflowPoints: CashflowPoint[] = [
  { date: '2025-01-31', receive: 160, expense: 140 },
  { date: '2025-02-28', receive: 140, expense: 130 },
  { date: '2025-03-31', receive: 190, expense: 150 },
  { date: '2025-04-30', receive: 250, expense: 170 },
  { date: '2025-05-31', receive: 210, expense: 165 },
  { date: '2025-06-30', receive: 240, expense: 175 },
  { date: '2025-07-31', receive: 220, expense: 160 },
  { date: '2025-08-31', receive: 260, expense: 200 },
  { date: '2025-09-30', receive: 230, expense: 195 },
  { date: '2025-10-31', receive: 250, expense: 190 },
  { date: '2025-11-30', receive: 210, expense: 160 },
  { date: '2025-12-31', receive: 200, expense: 145 },
  { date: '2026-01-31', receive: 180, expense: 150 },
  { date: '2026-02-28', receive: 210, expense: 170 },
  { date: '2026-03-31', receive: 160, expense: 190 },
  { date: '2026-04-30', receive: 320, expense: 220 },
  { date: '2026-05-31', receive: 280, expense: 240 },
  { date: '2026-06-30', receive: 350, expense: 260 },
  { date: '2026-07-31', receive: 290, expense: 250 },
  { date: '2026-08-31', receive: 410, expense: 280 },
  { date: '2026-09-30', receive: 380, expense: 300 },
  { date: '2026-10-31', receive: 420, expense: 310 },
  { date: '2026-11-30', receive: 260, expense: 220 },
]

export const contracts: ContractItem[] = [
  {
    id: 'C1',
    project: '智慧园区综合管控平台',
    type: '收款',
    amount: 980,
    received: 620,
    status: '执行中',
    signDate: '2026-03-12',
  },
  {
    id: 'C2',
    project: '新能源场站运维数字化',
    type: '收款',
    amount: 600,
    received: 480,
    status: '执行中',
    signDate: '2026-05-20',
  },
  {
    id: 'C3',
    project: '智慧园区综合管控平台',
    type: '付款',
    amount: 180,
    paid: 120,
    status: '执行中',
    signDate: '2026-06-08',
  },
  {
    id: 'C4',
    project: '工业视觉质检产线',
    type: '收款',
    amount: 420,
    received: 210,
    status: '执行中',
    signDate: '2026-10-16',
  },
  {
    id: 'C5',
    project: '海洋观测数据服务平台',
    type: '收款',
    amount: 720,
    received: 360,
    status: '执行中',
    signDate: '2026-07-02',
  },
  {
    id: 'C6',
    project: '低空经济监测方案开拓',
    type: '收款',
    amount: 260,
    received: 90,
    status: '执行中',
    signDate: '2026-11-06',
  },
  {
    id: 'C7',
    project: '工业互联网边缘网关',
    type: '收款',
    amount: 380,
    received: 190,
    status: '执行中',
    signDate: '2025-09-11',
  },
  {
    id: 'C8',
    project: '轨道交通信号仿真系统',
    type: '收款',
    amount: 1350,
    received: 1350,
    status: '已完成',
    signDate: '2025-05-20',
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
    occurDate: '2026-11-30',
  },
  {
    project: '新能源场站运维数字化',
    subject: '外协费',
    opening: 100,
    period: 78,
    balance: 178,
    syncTime: '2026-11-12 06:30',
    occurDate: '2026-10-31',
  },
  {
    project: '海洋观测数据服务平台',
    subject: '人工费用',
    opening: 200,
    period: 100,
    balance: 300,
    syncTime: '2026-11-12 06:30',
    occurDate: '2026-06-30',
  },
  {
    project: '工业视觉质检产线',
    subject: '差旅费',
    opening: 40,
    period: 35,
    balance: 75,
    syncTime: '2026-11-12 06:30',
    occurDate: '2026-08-31',
  },
  {
    project: '工业互联网边缘网关',
    subject: '采购费',
    opening: 120,
    period: 55,
    balance: 175,
    syncTime: '2025-12-28 09:10',
    occurDate: '2025-11-30',
  },
  {
    project: '轨道交通信号仿真系统',
    subject: '外协费',
    opening: 300,
    period: 120,
    balance: 420,
    syncTime: '2025-12-28 09:10',
    occurDate: '2025-07-31',
  },
]
