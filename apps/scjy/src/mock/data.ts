/** 生产经营管理系统 — 前端模拟数据（无后端） */
import { reactive } from 'vue'

export type ProjectType = '开拓' | '正式'
export type ProjectStatus = '进行中' | '运行中' | '暂停' | '终止' | '完结' | '已转化' | '初步立项'
export type WarnLevel = 'normal' | 'warn' | 'danger' | 'paused'

export interface ProjectItem {
  id: string
  name: string
  code: string
  type: ProjectType
  status: ProjectStatus
  owner: string
  dept: string
  budgetTotal: number | null
  budgetUsed: number
  contractAmount: number
  receivedAmount: number
  expectedReceiveYear: number
  financeOpening: number
  financePeriod: number
  financeBalance: number
  hours: number
  warn: WarnLevel
  convertedFrom?: string
  category?: string
  weekProgressLate?: boolean
}

export interface ApprovalItem {
  id: string
  title: string
  type: string
  applicant: string
  time: string
  urgent?: boolean
}

export interface RiskItem {
  id: string
  projectName: string
  reason: string
  level: 'warn' | 'danger'
  metric: string
}

/** KPI 顶栏 */
export const overviewKpi = {
  formalActive: 28,
  formalPaused: 3,
  exploreRunning: 16,
  explorePreliminary: 5,
  conversionRate: 37.5,
  convertedCount: 6,
  contractTotal: 4860,
  receivedTotal: 3120,
  receiveRate: 64.2,
  yearExpectedReceive: 1980,
  yearReceived: 860,
  yearPlanReceive: 1120,
  financeExpenseTotal: 2456,
  budgetRiskCount: 7,
  hoursTotal: 18420,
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

/** 开拓漏斗 */
export const funnelStages = [
  { name: '创建', value: 42 },
  { name: '初步立项', value: 36 },
  { name: '正式开拓', value: 28 },
  { name: '转正式', value: 12 },
]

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
  months: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月'],
  receive: [180, 210, 160, 320, 280, 350, 290, 410, 380, 420, 260],
  expense: [150, 170, 190, 220, 240, 260, 250, 280, 300, 310, 220],
}

/** 合同到款构成 */
export const contractPie = [
  { name: '已到款', value: 3120 },
  { name: '未到款', value: 1740 },
]

export const yearReceiveParts = [
  { name: '今年已到款', value: 860 },
  { name: '今年预计到款', value: 1120 },
]

export const projects = reactive<ProjectItem[]>([
  {
    id: 'P001',
    name: '智慧园区综合管控平台',
    code: 'XM-2026-001',
    type: '正式',
    status: '进行中',
    owner: '李明',
    dept: '科研质量部',
    budgetTotal: 860,
    budgetUsed: 742,
    contractAmount: 980,
    receivedAmount: 620,
    expectedReceiveYear: 260,
    financeOpening: 480,
    financePeriod: 262,
    financeBalance: 742,
    hours: 3260,
    warn: 'warn',
    convertedFrom: 'KT-2025-018',
  },
  {
    id: 'P002',
    name: '新能源场站运维数字化',
    code: 'XM-2026-008',
    type: '正式',
    status: '进行中',
    owner: '王芳',
    dept: '市场部',
    budgetTotal: 520,
    budgetUsed: 498,
    contractAmount: 600,
    receivedAmount: 480,
    expectedReceiveYear: 80,
    financeOpening: 320,
    financePeriod: 178,
    financeBalance: 498,
    hours: 2100,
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
    budgetTotal: 340,
    budgetUsed: 210,
    contractAmount: 380,
    receivedAmount: 190,
    expectedReceiveYear: 120,
    financeOpening: 120,
    financePeriod: 90,
    financeBalance: 210,
    hours: 1680,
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
    budgetTotal: null,
    budgetUsed: 86,
    contractAmount: 0,
    receivedAmount: 0,
    expectedReceiveYear: 0,
    financeOpening: 40,
    financePeriod: 46,
    financeBalance: 86,
    hours: 920,
    warn: 'normal',
  },
  {
    id: 'P005',
    name: '轨道交通信号仿真系统',
    code: 'XM-2024-021',
    type: '正式',
    status: '完结',
    owner: '刘洋',
    dept: '科研质量部',
    budgetTotal: 1200,
    budgetUsed: 1180,
    contractAmount: 1350,
    receivedAmount: 1350,
    expectedReceiveYear: 0,
    financeOpening: 1100,
    financePeriod: 80,
    financeBalance: 1180,
    hours: 5400,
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
    budgetTotal: null,
    budgetUsed: 0,
    contractAmount: 0,
    receivedAmount: 0,
    expectedReceiveYear: 0,
    financeOpening: 0,
    financePeriod: 12,
    financeBalance: 12,
    hours: 480,
    warn: 'normal',
    category: '客户预研',
    weekProgressLate: false,
  },
  {
    id: 'P007',
    name: '低空经济监测方案开拓',
    code: 'KT-2026-011',
    type: '开拓',
    status: '运行中',
    owner: '孙磊',
    dept: '市场部',
    budgetTotal: null,
    budgetUsed: 0,
    contractAmount: 0,
    receivedAmount: 0,
    expectedReceiveYear: 0,
    financeOpening: 0,
    financePeriod: 8,
    financeBalance: 8,
    hours: 260,
    warn: 'normal',
    category: '市场开拓',
    weekProgressLate: true,
  },
  {
    id: 'P008',
    name: '智能仓储调度系统开拓',
    code: 'KT-2025-029',
    type: '开拓',
    status: '已转化',
    owner: '李明',
    dept: '市场部',
    budgetTotal: null,
    budgetUsed: 0,
    contractAmount: 0,
    receivedAmount: 0,
    expectedReceiveYear: 0,
    financeOpening: 0,
    financePeriod: 0,
    financeBalance: 0,
    hours: 1100,
    warn: 'paused',
    category: '客户预研',
  },
  {
    id: 'P009',
    name: '电力巡检机器人集成',
    code: 'XM-2026-019',
    type: '正式',
    status: '暂停',
    owner: '吴浩',
    dept: '科研质量部',
    budgetTotal: 450,
    budgetUsed: 180,
    contractAmount: 500,
    receivedAmount: 150,
    expectedReceiveYear: 200,
    financeOpening: 100,
    financePeriod: 80,
    financeBalance: 180,
    hours: 760,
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
    budgetTotal: 680,
    budgetUsed: 560,
    contractAmount: 720,
    receivedAmount: 360,
    expectedReceiveYear: 240,
    financeOpening: 300,
    financePeriod: 260,
    financeBalance: 560,
    hours: 1980,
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
    budgetTotal: null,
    budgetUsed: 0,
    contractAmount: 0,
    receivedAmount: 0,
    expectedReceiveYear: 0,
    financeOpening: 0,
    financePeriod: 0,
    financeBalance: 0,
    hours: 80,
    warn: 'normal',
    category: '市场开拓',
  },
  {
    id: 'P012',
    name: '工业视觉质检产线',
    code: 'XM-2026-025',
    type: '正式',
    status: '进行中',
    owner: '赵强',
    dept: '科研质量部',
    budgetTotal: 390,
    budgetUsed: 120,
    contractAmount: 420,
    receivedAmount: 210,
    expectedReceiveYear: 180,
    financeOpening: 40,
    financePeriod: 80,
    financeBalance: 120,
    hours: 640,
    warn: 'normal',
  },
])

export const risks: RiskItem[] = [
  { id: 'R1', projectName: '新能源场站运维数字化', reason: '预算执行率 95.8%，已超 90% 阈值', level: 'danger', metric: '95.8%' },
  { id: 'R2', projectName: '智慧园区综合管控平台', reason: '预算执行率 86.3%，达 80% 预警', level: 'warn', metric: '86.3%' },
  { id: 'R3', projectName: '海洋观测数据服务平台', reason: '收款节点逾期 2 个，未到齐 240 万', level: 'danger', metric: '逾期×2' },
  { id: 'R4', projectName: '电力巡检机器人集成', reason: '项目已暂停超过 60 天', level: 'warn', metric: '暂停' },
  { id: 'R5', projectName: '某市应急指挥可视化', reason: '正式项目尚未编制预算', level: 'warn', metric: '未建预算' },
  { id: 'R6', projectName: '低空经济监测方案开拓', reason: '周进展逾期未上报', level: 'warn', metric: '周进展' },
]

export const approvals: ApprovalItem[] = [
  { id: 'A1', title: '智慧园区综合管控平台 — 正式立项', type: '正式立项', applicant: '李明', time: '2026-11-11 16:20', urgent: true },
  { id: 'A2', title: '海洋观测数据服务平台 — 暂停恢复', type: '暂停恢复', applicant: '郑薇', time: '2026-11-11 10:05' },
  { id: 'A3', title: '工业视觉质检产线 — 结项关闭', type: '结项关闭', applicant: '赵强', time: '2026-11-10 14:40' },
]

export const budgetSubjects = [
  { name: '人工费用', budget: 320, used: 286 },
  { name: '差旅费', budget: 80, used: 62 },
  { name: '采购费', budget: 260, used: 240 },
  { name: '外协费', budget: 120, used: 98 },
  { name: '其他', budget: 80, used: 56 },
]

export interface ContractItem {
  id: string
  project: string
  type: '收款' | '付款'
  amount: number
  received?: number
  paid?: number
  status: string
}

export const contracts = reactive<ContractItem[]>([
  { id: 'C1', project: '智慧园区综合管控平台', type: '收款', amount: 980, received: 620, status: '执行中' },
  { id: 'C2', project: '新能源场站运维数字化', type: '收款', amount: 600, received: 480, status: '执行中' },
  { id: 'C3', project: '智慧园区综合管控平台', type: '付款', amount: 180, paid: 120, status: '执行中' },
  { id: 'C4', project: '工业视觉质检产线', type: '收款', amount: 420, received: 210, status: '执行中' },
])

/** 合同收付款节点调整履历（模拟） */
export interface ContractNodeHistoryItem {
  id: string
  contractId: string
  project: string
  side: '收款' | '付款'
  nodeName: string
  changeType: '计划时间变更' | '金额调整' | '确认完成' | '节点作废'
  beforeValue: string
  afterValue: string
  reason: string
  applicant: string
  approver: string
  status: '已通过' | '审批中' | '已驳回'
  applyTime: string
  approveTime?: string
  hasMaterial?: boolean
}

/** 开拓项目进展上报（周进展 + 不定期） */
export interface ProgressReportItem {
  id: string
  projectId: string
  projectName: string
  projectCode: string
  reportType: '周进展' | '不定期上报'
  content: string
  nextPlan: string
  risk?: string
  reporter: string
  reportTime: string
  attachments?: string[]
  pushed?: boolean
}

export const progressReports = reactive<ProgressReportItem[]>([
  // —— 某集团数据中台预研 P006 ——
  {
    id: 'PR1',
    projectId: 'P006',
    projectName: '某集团数据中台预研',
    projectCode: 'KT-2026-003',
    reportType: '周进展',
    content: '完成客户侧数据资产盘点访谈，输出初稿清单 128 项；梳理主数据责任部门 6 个。',
    nextPlan: '下周组织架构与权限模型评审，并确认试点业务域。',
    risk: '客户接口人对接窗口偏短',
    reporter: '周婷',
    reportTime: '2026-10-17 17:10',
    attachments: ['数据资产清单-初稿.xlsx'],
    pushed: true,
  },
  {
    id: 'PR2',
    projectId: 'P006',
    projectName: '某集团数据中台预研',
    projectCode: 'KT-2026-003',
    reportType: '周进展',
    content: '完成权限模型初稿，与信息化部对齐组织同步方案；补充数据分级分类建议。',
    nextPlan: '组织湖仓选型对比会，输出推荐方案。',
    reporter: '周婷',
    reportTime: '2026-10-24 18:05',
    attachments: ['权限模型-v0.2.docx'],
    pushed: true,
  },
  {
    id: 'PR3',
    projectId: 'P006',
    projectName: '某集团数据中台预研',
    projectCode: 'KT-2026-003',
    reportType: '不定期上报',
    content: '客户临时召开技术方案沟通会，确认采用湖仓一体路线，要求 2 周内提交建设范围建议书。',
    nextPlan: '补充湖仓选型对比材料并回传客户，同步启动转正材料预研。',
    reporter: '周婷',
    reportTime: '2026-10-28 11:05',
    attachments: ['湖仓选型纪要.docx'],
    pushed: true,
  },
  {
    id: 'PR4',
    projectId: 'P006',
    projectName: '某集团数据中台预研',
    projectCode: 'KT-2026-003',
    reportType: '周进展',
    content: '完成湖仓三家厂商对比，初步倾向方案 A；同步梳理一期 4 个主题域。',
    nextPlan: '内部技术评审后提交客户确认。',
    risk: '预算口径尚未与客户财务对齐',
    reporter: '周婷',
    reportTime: '2026-11-01 17:40',
    attachments: ['湖仓选型对比表.xlsx'],
    pushed: true,
  },
  {
    id: 'PR5',
    projectId: 'P006',
    projectName: '某集团数据中台预研',
    projectCode: 'KT-2026-003',
    reportType: '不定期上报',
    content: '客户信息中心主任现场调研，明确希望先做经营分析主题域试点。',
    nextPlan: '输出经营分析主题域需求清单与样例看板草图。',
    reporter: '周婷',
    reportTime: '2026-11-05 15:22',
    attachments: ['调研纪要-1105.pdf'],
    pushed: true,
  },
  {
    id: 'PR6',
    projectId: 'P006',
    projectName: '某集团数据中台预研',
    projectCode: 'KT-2026-003',
    reportType: '周进展',
    content: '完成经营分析主题域需求 36 条；样例看板 3 张已获客户口头认可。',
    nextPlan: '整理转正式立项材料，准备公司领导审批。',
    reporter: '周婷',
    reportTime: '2026-11-07 17:20',
    attachments: ['主题域需求清单.xlsx', '样例看板.png'],
    pushed: true,
  },
  {
    id: 'PR7',
    projectId: 'P006',
    projectName: '某集团数据中台预研',
    projectCode: 'KT-2026-003',
    reportType: '不定期上报',
    content: '客户发来正式询价意向函，要求本周反馈报价区间与实施周期。',
    nextPlan: '协同经营主管测算报价，准备商务应答。',
    risk: '竞争对手已在场，报价窗口紧张',
    reporter: '周婷',
    reportTime: '2026-11-11 09:48',
    attachments: ['询价意向函.pdf'],
    pushed: true,
  },

  // —— 低空经济监测方案开拓 P007 ——
  {
    id: 'PR8',
    projectId: 'P007',
    projectName: '低空经济监测方案开拓',
    projectCode: 'KT-2026-011',
    reportType: '周进展',
    content: '完成示范区基础资料收集，梳理现有雷达与摄像头点位 12 处。',
    nextPlan: '现场踏勘并绘制监测覆盖示意图。',
    reporter: '孙磊',
    reportTime: '2026-10-18 16:30',
    pushed: true,
  },
  {
    id: 'PR9',
    projectId: 'P007',
    projectName: '低空经济监测方案开拓',
    projectCode: 'KT-2026-011',
    reportType: '周进展',
    content: '完成示范区航线合规性摸底，形成风险点清单 9 条。',
    nextPlan: '联合当地空管办确认申报路径。',
    risk: '空域审批周期不确定',
    reporter: '孙磊',
    reportTime: '2026-10-25 17:05',
    attachments: ['航线合规风险清单.xlsx'],
    pushed: true,
  },
  {
    id: 'PR10',
    projectId: 'P007',
    projectName: '低空经济监测方案开拓',
    projectCode: 'KT-2026-011',
    reportType: '不定期上报',
    content: '空管办口头反馈：试点航线可按“临时飞行活动”报批，需补充安全评估报告。',
    nextPlan: '编制安全评估报告大纲，对接第三方评估机构。',
    reporter: '孙磊',
    reportTime: '2026-10-30 10:18',
    attachments: ['空管沟通纪要.docx'],
    pushed: true,
  },
  {
    id: 'PR11',
    projectId: 'P007',
    projectName: '低空经济监测方案开拓',
    projectCode: 'KT-2026-011',
    reportType: '周进展',
    content: '完成监测平台功能清单初稿，明确黑飞告警、航迹回放、统计报表三类核心能力。',
    nextPlan: '与示范区管委会演示原型并收集意见。',
    reporter: '孙磊',
    reportTime: '2026-11-02 18:12',
    pushed: true,
  },
  {
    id: 'PR12',
    projectId: 'P007',
    projectName: '低空经济监测方案开拓',
    projectCode: 'KT-2026-011',
    reportType: '不定期上报',
    content: '管委会希望增加“活动备案一站式申报”模块，并要求支持移动端。',
    nextPlan: '评估工作量后更新方案报价边界。',
    risk: '周进展已逾期一天，需尽快补报',
    reporter: '孙磊',
    reportTime: '2026-11-09 16:40',
    attachments: ['需求变更纪要.pdf'],
    pushed: true,
  },
  {
    id: 'PR13',
    projectId: 'P007',
    projectName: '低空经济监测方案开拓',
    projectCode: 'KT-2026-011',
    reportType: '周进展',
    content: '完成移动端信息架构草图；安全评估机构已选定并启动合同文本。',
    nextPlan: '下周提交安全评估大纲评审。',
    reporter: '孙磊',
    reportTime: '2026-11-11 17:55',
    pushed: true,
  },

  // —— 智能仓储调度系统开拓 P008（已转化，保留历史进展）——
  {
    id: 'PR14',
    projectId: 'P008',
    projectName: '智能仓储调度系统开拓',
    projectCode: 'KT-2025-029',
    reportType: '周进展',
    content: '完成 WMS/WCS 接口摸底，确认可对接现有立库系统。',
    nextPlan: '输出转正式立项建议书。',
    reporter: '李明',
    reportTime: '2026-08-15 17:00',
    pushed: true,
  },
  {
    id: 'PR15',
    projectId: 'P008',
    projectName: '智能仓储调度系统开拓',
    projectCode: 'KT-2025-029',
    reportType: '不定期上报',
    content: '客户确认立项意向，要求按新项目代号启动正式立项审批。',
    nextPlan: '发起转正式经营项目流程。',
    reporter: '李明',
    reportTime: '2026-08-22 09:30',
    attachments: ['立项意向确认函.pdf'],
    pushed: true,
  },
  {
    id: 'PR16',
    projectId: 'P008',
    projectName: '智能仓储调度系统开拓',
    projectCode: 'KT-2025-029',
    reportType: '周进展',
    content: '转正式材料齐备并提交高层审批，开拓阶段周进展停止。',
    nextPlan: '跟踪正式立项审批结果。',
    reporter: '李明',
    reportTime: '2026-08-29 16:20',
    pushed: true,
  },

  // —— 政务云安全加固开拓 P011 ——
  {
    id: 'PR17',
    projectId: 'P011',
    projectName: '政务云安全加固开拓',
    projectCode: 'KT-2026-015',
    reportType: '周进展',
    content: '完成客户安全现状问卷回收，识别高危项 7 条。',
    nextPlan: '编制初步加固方案与投资估算。',
    reporter: '周婷',
    reportTime: '2026-10-20 17:35',
    pushed: true,
  },
  {
    id: 'PR18',
    projectId: 'P011',
    projectName: '政务云安全加固开拓',
    projectCode: 'KT-2026-015',
    reportType: '不定期上报',
    content: '客户等保办提出需兼容国产密码算法，方案边界调整。',
    nextPlan: '补充国密适配清单，更新方案版本。',
    risk: '国产密码模块供货周期约 8 周',
    reporter: '周婷',
    reportTime: '2026-10-27 14:12',
    attachments: ['国密要求说明.pdf'],
    pushed: true,
  },
  {
    id: 'PR19',
    projectId: 'P011',
    projectName: '政务云安全加固开拓',
    projectCode: 'KT-2026-015',
    reportType: '周进展',
    content: '初步立项材料已提交，等待市场部终审；等保测评伙伴短名单已形成。',
    nextPlan: '终审通过后启动正式开拓立项。',
    reporter: '周婷',
    reportTime: '2026-11-06 18:00',
    attachments: ['初步立项材料.zip'],
    pushed: false,
  },
  {
    id: 'PR20',
    projectId: 'P011',
    projectName: '政务云安全加固开拓',
    projectCode: 'KT-2026-015',
    reportType: '不定期上报',
    content: '市场部反馈需补充投资回收测算页后再次提交。',
    nextPlan: '补充测算后于本周内重新提交初步立项。',
    reporter: '周婷',
    reportTime: '2026-11-10 10:26',
    pushed: true,
  },
  {
    id: 'PR21',
    projectId: 'P011',
    projectName: '政务云安全加固开拓',
    projectCode: 'KT-2026-015',
    reportType: '周进展',
    content: '投资回收测算已补齐并重新提交；同步完成合作伙伴资质核验。',
    nextPlan: '跟踪市场部终审进度，准备启动会材料。',
    reporter: '周婷',
    reportTime: '2026-11-12 09:15',
    attachments: ['投资回收测算.xlsx'],
    pushed: true,
  },
])

export function getProjectProgressReports(projectId: string) {
  return progressReports
    .filter((r) => r.projectId === projectId)
    .slice()
    .sort((a, b) => (a.reportTime < b.reportTime ? 1 : -1))
}

/** 正式立项项目计划节点执行（模拟） */
export interface ProjectPlanNode {
  id: string
  name: string
  planDate: string
  actualDate?: string
  owner: string
  status: '未开始' | '进行中' | '已完成' | '逾期'
  progress: number
  remark?: string
}

export function getProjectPlanNodes(projectId: string): ProjectPlanNode[] {
  const map: Record<string, ProjectPlanNode[]> = {
    P001: [
      { id: 'PN1', name: '需求基线确认', planDate: '2026-03-01', actualDate: '2026-02-28', owner: '李明', status: '已完成', progress: 100 },
      { id: 'PN2', name: '详细设计评审', planDate: '2026-05-15', actualDate: '2026-05-18', owner: '李明', status: '已完成', progress: 100 },
      { id: 'PN3', name: '系统联调', planDate: '2026-09-30', owner: '赵强', status: '进行中', progress: 65, remark: '边缘侧联调中' },
      { id: 'PN4', name: '验收交付', planDate: '2026-12-20', owner: '李明', status: '未开始', progress: 0 },
    ],
    P002: [
      { id: 'PN1', name: '现场调研', planDate: '2026-02-20', actualDate: '2026-02-18', owner: '王芳', status: '已完成', progress: 100 },
      { id: 'PN2', name: '试点上线', planDate: '2026-08-01', actualDate: '2026-08-10', owner: '王芳', status: '已完成', progress: 100 },
      { id: 'PN3', name: '全站推广', planDate: '2026-10-15', owner: '王芳', status: '逾期', progress: 40, remark: '部分场站网络未就绪' },
      { id: 'PN4', name: '结项评审', planDate: '2026-12-10', owner: '王芳', status: '未开始', progress: 0 },
    ],
    P003: [
      { id: 'PN1', name: '样机试制', planDate: '2026-06-30', actualDate: '2026-06-28', owner: '赵强', status: '已完成', progress: 100 },
      { id: 'PN2', name: '小批量验证', planDate: '2026-10-31', owner: '赵强', status: '进行中', progress: 55 },
      { id: 'PN3', name: '批量交付', planDate: '2026-12-31', owner: '赵强', status: '未开始', progress: 0 },
    ],
    P010: [
      { id: 'PN1', name: '传感器部署', planDate: '2026-06-01', actualDate: '2026-06-05', owner: '郑薇', status: '已完成', progress: 100 },
      { id: 'PN2', name: '数据链路打通', planDate: '2026-09-01', owner: '郑薇', status: '逾期', progress: 70 },
      { id: 'PN3', name: '平台验收', planDate: '2027-01-15', owner: '郑薇', status: '未开始', progress: 0 },
    ],
    P012: [
      { id: 'PN1', name: '视觉方案锁定', planDate: '2026-07-10', actualDate: '2026-07-08', owner: '赵强', status: '已完成', progress: 100 },
      { id: 'PN2', name: '产线集成', planDate: '2026-11-20', owner: '赵强', status: '进行中', progress: 35 },
      { id: 'PN3', name: '产线验收', planDate: '2026-12-25', owner: '赵强', status: '未开始', progress: 0 },
    ],
  }
  return map[projectId] || [
    { id: 'PN1', name: '启动', planDate: '2026-06-01', owner: '项目负责人', status: '进行中', progress: 30 },
    { id: 'PN2', name: '执行', planDate: '2026-10-01', owner: '项目负责人', status: '未开始', progress: 0 },
    { id: 'PN3', name: '验收', planDate: '2026-12-31', owner: '项目负责人', status: '未开始', progress: 0 },
  ]
}

export const contractNodeHistories: ContractNodeHistoryItem[] = [
  {
    id: 'H1',
    contractId: 'C1',
    project: '智慧园区综合管控平台',
    side: '收款',
    nodeName: '进度款 40%',
    changeType: '计划时间变更',
    beforeValue: '2026-07-20',
    afterValue: '2026-08-20',
    reason: '客户验收节奏延后，已上传证明材料',
    applicant: '周婷',
    approver: '业务主管领导',
    status: '已通过',
    applyTime: '2026-07-05 10:22',
    approveTime: '2026-07-06 15:40',
    hasMaterial: true,
  },
  {
    id: 'H2',
    contractId: 'C1',
    project: '智慧园区综合管控平台',
    side: '付款',
    nodeName: '设备尾款',
    changeType: '计划时间变更',
    beforeValue: '2026-09-30',
    afterValue: '2026-10-15',
    reason: '供货延期，采购调整付款节点',
    applicant: '王磊',
    approver: '部门领导',
    status: '已通过',
    applyTime: '2026-09-18 09:10',
    approveTime: '2026-09-18 16:05',
  },
  {
    id: 'H3',
    contractId: 'C2',
    project: '新能源场站运维数字化',
    side: '收款',
    nodeName: '尾款',
    changeType: '计划时间变更',
    beforeValue: '2026-10-15',
    afterValue: '2026-11-01',
    reason: '现场联调延期，申请调整到款计划',
    applicant: '周婷',
    approver: '业务主管领导',
    status: '审批中',
    applyTime: '2026-10-20 14:33',
    hasMaterial: true,
  },
  {
    id: 'H4',
    contractId: 'C3',
    project: '智慧园区综合管控平台',
    side: '付款',
    nodeName: '外协预付款',
    changeType: '金额调整',
    beforeValue: '50 万',
    afterValue: '60 万',
    reason: '外协范围扩大，补充预付',
    applicant: '王磊',
    approver: '部门领导',
    status: '已通过',
    applyTime: '2026-04-02 11:20',
    approveTime: '2026-04-03 09:48',
  },
  {
    id: 'H5',
    contractId: 'C4',
    project: '工业视觉质检产线',
    side: '收款',
    nodeName: '验收款',
    changeType: '确认完成',
    beforeValue: '未确认',
    afterValue: '已确认完成',
    reason: '节点确认人完成确认',
    applicant: '赵强',
    approver: '—',
    status: '已通过',
    applyTime: '2026-11-08 16:12',
    approveTime: '2026-11-08 16:12',
  },
  {
    id: 'H6',
    contractId: 'C2',
    project: '新能源场站运维数字化',
    side: '收款',
    nodeName: '中期款',
    changeType: '计划时间变更',
    beforeValue: '2026-06-01',
    afterValue: '2026-07-01',
    reason: '证明材料不完整',
    applicant: '周婷',
    approver: '业务主管领导',
    status: '已驳回',
    applyTime: '2026-05-22 09:40',
    approveTime: '2026-05-22 17:15',
    hasMaterial: true,
  },
]

export const financeRows = [
  { project: '智慧园区综合管控平台', subject: '采购费', opening: 180, period: 60, balance: 240, syncTime: '2026-11-12 06:30' },
  { project: '新能源场站运维数字化', subject: '外协费', opening: 100, period: 78, balance: 178, syncTime: '2026-11-12 06:30' },
  { project: '海洋观测数据服务平台', subject: '人工费用', opening: 200, period: 100, balance: 300, syncTime: '2026-11-12 06:30' },
]

export const syncLogs = [
  { id: 'S1', time: '2026-11-12 06:30', type: '定时拉取', result: '成功', detail: '拉取支出 326 条，科目 48 条' },
  { id: 'S2', time: '2026-11-11 06:30', type: '定时拉取', result: '成功', detail: '拉取支出 318 条' },
  { id: 'S3', time: '2026-11-10 14:12', type: '手工补拉', result: '成功', detail: '补拉项目 XM-2026-008' },
]

export const hoursRows = [
  { dept: '科研质量部', month: '2026-10', hours: 6820, status: '已受控' },
  { dept: '市场部', month: '2026-10', hours: 2140, status: '已受控' },
  { dept: '办公室', month: '2026-10', hours: 860, status: '待审批' },
]

export function execRate(p: ProjectItem): number | null {
  if (p.budgetTotal == null || p.budgetTotal === 0) return null
  return Math.round((p.budgetUsed / p.budgetTotal) * 1000) / 10
}

export function receiveRate(p: ProjectItem): number {
  if (!p.contractAmount) return 0
  return Math.round((p.receivedAmount / p.contractAmount) * 1000) / 10
}

export function formatWan(n: number): string {
  if (n >= 10000) return (n / 10000).toFixed(2) + ' 亿'
  return n.toLocaleString('zh-CN') + ' 万'
}

export interface ContractNode {
  id: string
  side: '收款' | '付款'
  name: string
  planDate: string
  planAmount: number
  actualAmount: number
  actualDate?: string
  status: '已完成' | '部分到款' | '未开始' | '逾期' | '已付款' | '部分付款'
  confirmer?: string
}

export interface ErpPurchaseRow {
  id: string
  poNo: string
  material: string
  spec: string
  qty: number
  unit: string
  amount: number
  supplier: string
  status: '已到货' | '部分到货' | '采购中' | '已取消'
  planDate: string
  receiveDate?: string
}

/** 按项目生成科目预算执行（模拟，随项目预算缩放） */
export function getProjectBudgetSubjects(p: ProjectItem) {
  if (p.budgetTotal == null) return []
  const base = budgetSubjects
  const baseTotal = base.reduce((s, i) => s + i.budget, 0) || 1
  const scale = p.budgetTotal / baseTotal
  const usedScale = p.budgetUsed / (base.reduce((s, i) => s + i.used, 0) || 1)
  return base.map((i) => ({
    name: i.name,
    budget: Math.round(i.budget * scale),
    used: Math.round(i.used * usedScale),
  }))
}

/** 项目关联合同收付款节点（模拟） */
export function getProjectContractNodes(projectId: string): ContractNode[] {
  const map: Record<string, ContractNode[]> = {
    P001: [
      { id: 'N1', side: '收款', name: '首付款 30%', planDate: '2026-03-15', planAmount: 294, actualAmount: 294, actualDate: '2026-03-12', status: '已完成', confirmer: '市场部-周婷' },
      { id: 'N2', side: '收款', name: '进度款 40%', planDate: '2026-08-20', planAmount: 392, actualAmount: 326, actualDate: '2026-09-02', status: '部分到款', confirmer: '市场部-周婷' },
      { id: 'N3', side: '收款', name: '验收款 30%', planDate: '2026-12-30', planAmount: 294, actualAmount: 0, status: '未开始' },
      { id: 'N4', side: '付款', name: '外协预付款', planDate: '2026-04-10', planAmount: 60, actualAmount: 60, actualDate: '2026-04-08', status: '已付款', confirmer: '采购-王磊' },
      { id: 'N5', side: '付款', name: '设备尾款', planDate: '2026-10-15', planAmount: 120, actualAmount: 60, actualDate: '2026-10-20', status: '部分付款', confirmer: '采购-王磊' },
    ],
    P002: [
      { id: 'N1', side: '收款', name: '合同预付款', planDate: '2026-02-01', planAmount: 180, actualAmount: 180, actualDate: '2026-01-28', status: '已完成' },
      { id: 'N2', side: '收款', name: '中期款', planDate: '2026-07-01', planAmount: 240, actualAmount: 300, actualDate: '2026-07-15', status: '已完成' },
      { id: 'N3', side: '收款', name: '尾款', planDate: '2026-11-01', planAmount: 180, actualAmount: 0, status: '逾期' },
      { id: 'N4', side: '付款', name: '外协服务费', planDate: '2026-06-20', planAmount: 90, actualAmount: 90, actualDate: '2026-06-18', status: '已付款' },
    ],
    P003: [
      { id: 'N1', side: '收款', name: '首款 50%', planDate: '2026-05-10', planAmount: 190, actualAmount: 190, actualDate: '2026-05-08', status: '已完成' },
      { id: 'N2', side: '收款', name: '尾款 50%', planDate: '2026-11-30', planAmount: 190, actualAmount: 0, status: '未开始' },
    ],
    P010: [
      { id: 'N1', side: '收款', name: '启动款', planDate: '2026-04-01', planAmount: 216, actualAmount: 216, actualDate: '2026-04-05', status: '已完成' },
      { id: 'N2', side: '收款', name: '进度款', planDate: '2026-09-15', planAmount: 288, actualAmount: 144, status: '逾期' },
      { id: 'N3', side: '收款', name: '验收款', planDate: '2027-01-20', planAmount: 216, actualAmount: 0, status: '未开始' },
      { id: 'N4', side: '付款', name: '传感器采购', planDate: '2026-06-01', planAmount: 150, actualAmount: 150, actualDate: '2026-06-03', status: '已付款' },
    ],
    P012: [
      { id: 'N1', side: '收款', name: '预付款', planDate: '2026-06-01', planAmount: 210, actualAmount: 210, actualDate: '2026-05-28', status: '已完成' },
      { id: 'N2', side: '收款', name: '验收款', planDate: '2026-12-15', planAmount: 210, actualAmount: 0, status: '未开始' },
    ],
  }
  return map[projectId] || []
}

/** 项目关联 ERP 物资采购（二期能力，前端模拟展示） */
export function getProjectErpPurchases(projectId: string): ErpPurchaseRow[] {
  const map: Record<string, ErpPurchaseRow[]> = {
    P001: [
      { id: 'E1', poNo: 'PO-2026-1008', material: '边缘计算网关', spec: 'EG-2000', qty: 12, unit: '台', amount: 48, supplier: '华智物联', status: '已到货', planDate: '2026-05-20', receiveDate: '2026-05-18' },
      { id: 'E2', poNo: 'PO-2026-1188', material: '工业交换机', spec: 'IS-24G', qty: 8, unit: '台', amount: 16, supplier: '南瑞配套', status: '已到货', planDate: '2026-06-10', receiveDate: '2026-06-12' },
      { id: 'E3', poNo: 'PO-2026-1420', material: '服务器', spec: 'R740 2U', qty: 4, unit: '台', amount: 36, supplier: '浪潮', status: '部分到货', planDate: '2026-09-30', receiveDate: '2026-10-08' },
      { id: 'E4', poNo: 'PO-2026-1555', material: '摄像头模组', spec: '4K-AI', qty: 60, unit: '套', amount: 22, supplier: '海康配套', status: '采购中', planDate: '2026-11-20' },
    ],
    P002: [
      { id: 'E1', poNo: 'PO-2026-0881', material: '巡检终端', spec: 'HT-900', qty: 30, unit: '台', amount: 45, supplier: '特变电工配套', status: '已到货', planDate: '2026-04-15', receiveDate: '2026-04-14' },
      { id: 'E2', poNo: 'PO-2026-0912', material: '通信模块', spec: '5G-CPE', qty: 30, unit: '套', amount: 18, supplier: '中移物联', status: '已到货', planDate: '2026-05-01', receiveDate: '2026-05-03' },
      { id: 'E3', poNo: 'PO-2026-1302', material: '备件包', spec: '标准件', qty: 10, unit: '箱', amount: 6, supplier: '本地仓配', status: '采购中', planDate: '2026-11-15' },
    ],
    P003: [
      { id: 'E1', poNo: 'PO-2026-1101', material: 'PCB 主板', spec: 'GW-V3', qty: 200, unit: '片', amount: 28, supplier: '嘉立创代工', status: '已到货', planDate: '2026-07-01', receiveDate: '2026-07-02' },
      { id: 'E2', poNo: 'PO-2026-1210', material: '外壳模具', spec: 'ABS-黑', qty: 1, unit: '套', amount: 12, supplier: '苏州模具', status: '已到货', planDate: '2026-08-12', receiveDate: '2026-08-20' },
    ],
    P010: [
      { id: 'E1', poNo: 'PO-2026-0770', material: '海洋传感器', spec: 'CTD-Pro', qty: 16, unit: '套', amount: 64, supplier: '海洋仪器所', status: '已到货', planDate: '2026-05-20', receiveDate: '2026-05-25' },
      { id: 'E2', poNo: 'PO-2026-0999', material: '浮标平台', spec: 'FB-3M', qty: 2, unit: '套', amount: 80, supplier: '深蓝装备', status: '部分到货', planDate: '2026-08-01', receiveDate: '2026-08-15' },
      { id: 'E3', poNo: 'PO-2026-1408', material: '数据传输天线', spec: 'SAT-L', qty: 4, unit: '套', amount: 20, supplier: '航天配套', status: '采购中', planDate: '2026-11-28' },
    ],
    P012: [
      { id: 'E1', poNo: 'PO-2026-1255', material: '工业相机', spec: '12MP-Global', qty: 6, unit: '台', amount: 18, supplier: 'Basler代理', status: '已到货', planDate: '2026-07-20', receiveDate: '2026-07-19' },
      { id: 'E2', poNo: 'PO-2026-1333', material: '光源控制器', spec: 'LC-8CH', qty: 6, unit: '台', amount: 9, supplier: '奥普特', status: '采购中', planDate: '2026-11-10' },
    ],
  }
  return map[projectId] || []
}

export function getErpSummary(rows: ErpPurchaseRow[]) {
  const total = rows.reduce((s, r) => s + r.amount, 0)
  const arrived = rows.filter((r) => r.status === '已到货').reduce((s, r) => s + r.amount, 0)
  const inPurchase = rows.filter((r) => r.status === '采购中' || r.status === '部分到货').length
  return { total, arrived, inPurchase, count: rows.length }
}
