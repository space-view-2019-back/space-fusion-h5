/** 项目看板驾驶舱模拟数据（前端自持，暂无后端接口） */
import { projects } from '@/mock/projects'
import type { ProjectItem } from '@/mock/projects'

import type {
  BudgetSubject,
  ContractNode,
  ErpPurchaseRow,
  ErpSummary,
  ProgressReportItem,
  ProjectCostItem,
  ProjectCostTrendPoint,
  ProjectPlanNode,
} from '../hooks/types'

/** 预算科目基准（按项目预算规模缩放） */
const budgetSubjects: BudgetSubject[] = [
  { name: '人工费用', budget: 320, used: 286 },
  { name: '差旅费', budget: 80, used: 62 },
  { name: '采购费', budget: 260, used: 240 },
  { name: '外协费', budget: 120, used: 98 },
  { name: '其他', budget: 80, used: 56 },
]

/** 按项目生成科目预算执行 */
export const getProjectBudgetSubjects = (p: ProjectItem): BudgetSubject[] => {
  if (p.budgetTotal == null) return []
  const baseTotal = budgetSubjects.reduce((s, i) => s + i.budget, 0) || 1
  const usedTotal = budgetSubjects.reduce((s, i) => s + i.used, 0) || 1
  const scale = p.budgetTotal / baseTotal
  const usedScale = p.budgetUsed / usedTotal
  return budgetSubjects.map((i) => ({
    name: i.name,
    budget: Math.round(i.budget * scale),
    used: Math.round(i.used * usedScale),
  }))
}

const contractNodeMap: Record<string, ContractNode[]> = {
  P001: [
    {
      id: 'N1',
      side: '收款',
      name: '首付款 30%',
      planDate: '2026-03-15',
      planAmount: 294,
      actualAmount: 294,
      actualDate: '2026-03-12',
      status: '已完成',
      confirmer: '市场部-周婷',
    },
    {
      id: 'N2',
      side: '收款',
      name: '进度款 40%',
      planDate: '2026-08-20',
      planAmount: 392,
      actualAmount: 326,
      actualDate: '2026-09-02',
      status: '部分到款',
      confirmer: '市场部-周婷',
    },
    {
      id: 'N3',
      side: '收款',
      name: '验收款 30%',
      planDate: '2026-12-30',
      planAmount: 294,
      actualAmount: 0,
      status: '未开始',
    },
    {
      id: 'N4',
      side: '付款',
      name: '外协预付款',
      planDate: '2026-04-10',
      planAmount: 60,
      actualAmount: 60,
      actualDate: '2026-04-08',
      status: '已付款',
      confirmer: '采购-王磊',
    },
    {
      id: 'N5',
      side: '付款',
      name: '设备尾款',
      planDate: '2026-10-15',
      planAmount: 120,
      actualAmount: 60,
      actualDate: '2026-10-20',
      status: '部分付款',
      confirmer: '采购-王磊',
    },
  ],
  P002: [
    {
      id: 'N1',
      side: '收款',
      name: '合同预付款',
      planDate: '2026-02-01',
      planAmount: 180,
      actualAmount: 180,
      actualDate: '2026-01-28',
      status: '已完成',
    },
    {
      id: 'N2',
      side: '收款',
      name: '中期款',
      planDate: '2026-07-01',
      planAmount: 240,
      actualAmount: 300,
      actualDate: '2026-07-15',
      status: '已完成',
    },
    {
      id: 'N3',
      side: '收款',
      name: '尾款',
      planDate: '2026-11-01',
      planAmount: 180,
      actualAmount: 0,
      status: '逾期',
    },
    {
      id: 'N4',
      side: '付款',
      name: '外协服务费',
      planDate: '2026-06-20',
      planAmount: 90,
      actualAmount: 90,
      actualDate: '2026-06-18',
      status: '已付款',
    },
  ],
  P003: [
    {
      id: 'N1',
      side: '收款',
      name: '首款 50%',
      planDate: '2026-05-10',
      planAmount: 190,
      actualAmount: 190,
      actualDate: '2026-05-08',
      status: '已完成',
    },
    {
      id: 'N2',
      side: '收款',
      name: '尾款 50%',
      planDate: '2026-11-30',
      planAmount: 190,
      actualAmount: 0,
      status: '未开始',
    },
  ],
  P010: [
    {
      id: 'N1',
      side: '收款',
      name: '启动款',
      planDate: '2026-04-01',
      planAmount: 216,
      actualAmount: 216,
      actualDate: '2026-04-05',
      status: '已完成',
    },
    {
      id: 'N2',
      side: '收款',
      name: '进度款',
      planDate: '2026-09-15',
      planAmount: 288,
      actualAmount: 144,
      status: '逾期',
    },
    {
      id: 'N3',
      side: '收款',
      name: '验收款',
      planDate: '2027-01-20',
      planAmount: 216,
      actualAmount: 0,
      status: '未开始',
    },
    {
      id: 'N4',
      side: '付款',
      name: '传感器采购',
      planDate: '2026-06-01',
      planAmount: 150,
      actualAmount: 150,
      actualDate: '2026-06-03',
      status: '已付款',
    },
  ],
  P012: [
    {
      id: 'N1',
      side: '收款',
      name: '预付款',
      planDate: '2026-06-01',
      planAmount: 210,
      actualAmount: 210,
      actualDate: '2026-05-28',
      status: '已完成',
    },
    {
      id: 'N2',
      side: '收款',
      name: '验收款',
      planDate: '2026-12-15',
      planAmount: 210,
      actualAmount: 0,
      status: '未开始',
    },
  ],
}

/** 项目关联合同收付款节点 */
export const getProjectContractNodes = (projectId: string): ContractNode[] =>
  contractNodeMap[projectId] || []

const erpPurchaseMap: Record<string, ErpPurchaseRow[]> = {
  P001: [
    {
      id: 'E1',
      poNo: 'PO-2026-1008',
      material: '边缘计算网关',
      spec: 'EG-2000',
      qty: 12,
      unit: '台',
      amount: 48,
      supplier: '华智物联',
      status: '已到货',
      planDate: '2026-05-20',
      receiveDate: '2026-05-18',
    },
    {
      id: 'E2',
      poNo: 'PO-2026-1188',
      material: '工业交换机',
      spec: 'IS-24G',
      qty: 8,
      unit: '台',
      amount: 16,
      supplier: '南瑞配套',
      status: '已到货',
      planDate: '2026-06-10',
      receiveDate: '2026-06-12',
    },
    {
      id: 'E3',
      poNo: 'PO-2026-1420',
      material: '服务器',
      spec: 'R740 2U',
      qty: 4,
      unit: '台',
      amount: 36,
      supplier: '浪潮',
      status: '部分到货',
      planDate: '2026-09-30',
      receiveDate: '2026-10-08',
    },
    {
      id: 'E4',
      poNo: 'PO-2026-1555',
      material: '摄像头模组',
      spec: '4K-AI',
      qty: 60,
      unit: '套',
      amount: 22,
      supplier: '海康配套',
      status: '采购中',
      planDate: '2026-11-20',
    },
  ],
  P002: [
    {
      id: 'E1',
      poNo: 'PO-2026-0881',
      material: '巡检终端',
      spec: 'HT-900',
      qty: 30,
      unit: '台',
      amount: 45,
      supplier: '特变电工配套',
      status: '已到货',
      planDate: '2026-04-15',
      receiveDate: '2026-04-14',
    },
    {
      id: 'E2',
      poNo: 'PO-2026-0912',
      material: '通信模块',
      spec: '5G-CPE',
      qty: 30,
      unit: '套',
      amount: 18,
      supplier: '中移物联',
      status: '已到货',
      planDate: '2026-05-01',
      receiveDate: '2026-05-03',
    },
    {
      id: 'E3',
      poNo: 'PO-2026-1302',
      material: '备件包',
      spec: '标准件',
      qty: 10,
      unit: '箱',
      amount: 6,
      supplier: '本地仓配',
      status: '采购中',
      planDate: '2026-11-15',
    },
  ],
  P003: [
    {
      id: 'E1',
      poNo: 'PO-2026-1101',
      material: 'PCB 主板',
      spec: 'GW-V3',
      qty: 200,
      unit: '片',
      amount: 28,
      supplier: '嘉立创代工',
      status: '已到货',
      planDate: '2026-07-01',
      receiveDate: '2026-07-02',
    },
    {
      id: 'E2',
      poNo: 'PO-2026-1210',
      material: '外壳模具',
      spec: 'ABS-黑',
      qty: 1,
      unit: '套',
      amount: 12,
      supplier: '苏州模具',
      status: '已到货',
      planDate: '2026-08-12',
      receiveDate: '2026-08-20',
    },
  ],
  P010: [
    {
      id: 'E1',
      poNo: 'PO-2026-0770',
      material: '海洋传感器',
      spec: 'CTD-Pro',
      qty: 16,
      unit: '套',
      amount: 64,
      supplier: '海洋仪器所',
      status: '已到货',
      planDate: '2026-05-20',
      receiveDate: '2026-05-25',
    },
    {
      id: 'E2',
      poNo: 'PO-2026-0999',
      material: '浮标平台',
      spec: 'FB-3M',
      qty: 2,
      unit: '套',
      amount: 80,
      supplier: '深蓝装备',
      status: '部分到货',
      planDate: '2026-08-01',
      receiveDate: '2026-08-15',
    },
    {
      id: 'E3',
      poNo: 'PO-2026-1408',
      material: '数据传输天线',
      spec: 'SAT-L',
      qty: 4,
      unit: '套',
      amount: 20,
      supplier: '航天配套',
      status: '采购中',
      planDate: '2026-11-28',
    },
  ],
  P012: [
    {
      id: 'E1',
      poNo: 'PO-2026-1255',
      material: '工业相机',
      spec: '12MP-Global',
      qty: 6,
      unit: '台',
      amount: 18,
      supplier: 'Basler代理',
      status: '已到货',
      planDate: '2026-07-20',
      receiveDate: '2026-07-19',
    },
    {
      id: 'E2',
      poNo: 'PO-2026-1333',
      material: '光源控制器',
      spec: 'LC-8CH',
      qty: 6,
      unit: '台',
      amount: 9,
      supplier: '奥普特',
      status: '采购中',
      planDate: '2026-11-10',
    },
  ],
}

/** 项目关联 ERP 物资采购（二期能力，前端模拟展示） */
export const getProjectErpPurchases = (projectId: string): ErpPurchaseRow[] =>
  erpPurchaseMap[projectId] || []

/** ERP 采购汇总 */
export const getErpSummary = (rows: ErpPurchaseRow[]): ErpSummary => {
  const total = rows.reduce((s, r) => s + r.amount, 0)
  const arrived = rows
    .filter((r) => r.status === '已到货')
    .reduce((s, r) => s + r.amount, 0)
  const inPurchase = rows.filter(
    (r) => r.status === '采购中' || r.status === '部分到货'
  ).length
  return { total, arrived, inPurchase, count: rows.length }
}

const planNodeMap: Record<string, ProjectPlanNode[]> = {
  P001: [
    {
      id: 'PN1',
      name: '需求基线确认',
      planDate: '2026-03-01',
      actualDate: '2026-02-28',
      owner: '李明',
      status: '已完成',
      progress: 100,
    },
    {
      id: 'PN2',
      name: '详细设计评审',
      planDate: '2026-05-15',
      actualDate: '2026-05-18',
      owner: '李明',
      status: '已完成',
      progress: 100,
    },
    {
      id: 'PN3',
      name: '系统联调',
      planDate: '2026-09-30',
      owner: '赵强',
      status: '进行中',
      progress: 65,
      remark: '边缘侧联调中',
    },
    {
      id: 'PN4',
      name: '验收交付',
      planDate: '2026-12-20',
      owner: '李明',
      status: '未开始',
      progress: 0,
    },
  ],
  P002: [
    {
      id: 'PN1',
      name: '现场调研',
      planDate: '2026-02-20',
      actualDate: '2026-02-18',
      owner: '王芳',
      status: '已完成',
      progress: 100,
    },
    {
      id: 'PN2',
      name: '试点上线',
      planDate: '2026-08-01',
      actualDate: '2026-08-10',
      owner: '王芳',
      status: '已完成',
      progress: 100,
    },
    {
      id: 'PN3',
      name: '全站推广',
      planDate: '2026-10-15',
      owner: '王芳',
      status: '逾期',
      progress: 40,
      remark: '部分场站网络未就绪',
    },
    {
      id: 'PN4',
      name: '结项评审',
      planDate: '2026-12-10',
      owner: '王芳',
      status: '未开始',
      progress: 0,
    },
  ],
  P003: [
    {
      id: 'PN1',
      name: '样机试制',
      planDate: '2026-06-30',
      actualDate: '2026-06-28',
      owner: '赵强',
      status: '已完成',
      progress: 100,
    },
    {
      id: 'PN2',
      name: '小批量验证',
      planDate: '2026-10-31',
      owner: '赵强',
      status: '进行中',
      progress: 55,
    },
    {
      id: 'PN3',
      name: '批量交付',
      planDate: '2026-12-31',
      owner: '赵强',
      status: '未开始',
      progress: 0,
    },
  ],
  P010: [
    {
      id: 'PN1',
      name: '传感器部署',
      planDate: '2026-06-01',
      actualDate: '2026-06-05',
      owner: '郑薇',
      status: '已完成',
      progress: 100,
    },
    {
      id: 'PN2',
      name: '数据链路打通',
      planDate: '2026-09-01',
      owner: '郑薇',
      status: '逾期',
      progress: 70,
    },
    {
      id: 'PN3',
      name: '平台验收',
      planDate: '2027-01-15',
      owner: '郑薇',
      status: '未开始',
      progress: 0,
    },
  ],
  P012: [
    {
      id: 'PN1',
      name: '视觉方案锁定',
      planDate: '2026-07-10',
      actualDate: '2026-07-08',
      owner: '赵强',
      status: '已完成',
      progress: 100,
    },
    {
      id: 'PN2',
      name: '产线集成',
      planDate: '2026-11-20',
      owner: '赵强',
      status: '进行中',
      progress: 35,
    },
    {
      id: 'PN3',
      name: '产线验收',
      planDate: '2026-12-25',
      owner: '赵强',
      status: '未开始',
      progress: 0,
    },
  ],
}

/** 立项项目计划节点执行 */
export const getProjectPlanNodes = (projectId: string): ProjectPlanNode[] =>
  planNodeMap[projectId] || [
    {
      id: 'PN1',
      name: '启动',
      planDate: '2026-06-01',
      owner: '项目负责人',
      status: '进行中',
      progress: 30,
    },
    {
      id: 'PN2',
      name: '执行',
      planDate: '2026-10-01',
      owner: '项目负责人',
      status: '未开始',
      progress: 0,
    },
    {
      id: 'PN3',
      name: '验收',
      planDate: '2026-12-31',
      owner: '项目负责人',
      status: '未开始',
      progress: 0,
    },
  ]

const progressReports: ProgressReportItem[] = [
  {
    id: 'PR1',
    projectId: 'P006',
    projectName: '某集团数据中台预研',
    projectCode: 'KT-2026-003',
    reportType: '周进展',
    content:
      '完成客户侧数据资产盘点访谈，输出初稿清单 128 项；梳理主数据责任部门 6 个。',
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
    content:
      '完成权限模型初稿，与信息化部对齐组织同步方案；补充数据分级分类建议。',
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
    content:
      '客户临时召开技术方案沟通会，确认采用湖仓一体路线，要求 2 周内提交建设范围建议书。',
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
    content:
      '空管办口头反馈：试点航线可按“临时飞行活动”报批，需补充安全评估报告。',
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
    content:
      '完成监测平台功能清单初稿，明确黑飞告警、航迹回放、统计报表三类核心能力。',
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
]

/** 项目进展上报（按上报时间倒序） */
export const getProjectProgressReports = (
  projectId: string
): ProgressReportItem[] =>
  progressReports
    .filter((r) => r.projectId === projectId)
    .slice()
    .sort((a, b) => (a.reportTime < b.reportTime ? 1 : -1))

/** 项目费用支出构成（开拓项目预支出的实际费用按科目拆分） */
const costBreakdownWeights: Array<{ name: string; weight: number }> = [
  { name: '人力工时', weight: 0.42 },
  { name: '物资设备', weight: 0.18 },
  { name: '差旅调研', weight: 0.16 },
  { name: '外部服务', weight: 0.16 },
  { name: '其他费用', weight: 0.08 },
]

/** 项目费用支出总额口径（期初 + 本期，无则按项目代号派生） */
const projectCostTotal = (projectId: string): number => {
  const p = projects.find((x) => x.id === projectId)
  const seed = projectId.split('').reduce((s, c) => s + c.charCodeAt(0), 0)
  return (p?.financeOpening ?? 0) + (p?.financePeriod ?? 0) || 30 + (seed % 25)
}

export const getProjectCostBreakdown = (
  projectId: string
): ProjectCostItem[] => {
  const total = projectCostTotal(projectId)
  const seed = projectId.split('').reduce((s, c) => s + c.charCodeAt(0), 0)
  return costBreakdownWeights.map((w, i) => ({
    name: w.name,
    value:
      Math.round(total * w.weight * (0.88 + ((seed + i * 7) % 6) / 30) * 10) /
      10,
  }))
}

const costTrendMonths = [
  '2025-11',
  '2025-12',
  '2026-01',
  '2026-02',
  '2026-03',
  '2026-04',
  '2026-05',
  '2026-06',
  '2026-07',
  '2026-08',
  '2026-09',
  '2026-10',
]

/** 项目费用支出趋势（近 12 个月当月支出、累计支出与累计计划） */
export const getProjectCostTrend = (
  projectId: string
): ProjectCostTrendPoint[] => {
  const target = projectCostTotal(projectId)
  const seed = projectId.split('').reduce((s, c) => s + c.charCodeAt(0), 0)
  const planWeights = costTrendMonths.map((_, i) => 0.6 + i * 0.06)
  const actualWeights = planWeights.map((w, i) =>
    Math.max(0.2, w * (1 + Math.sin((i + seed) / 1.7) * 0.26))
  )
  const planTotal = planWeights.reduce((s, w) => s + w, 0)
  const actualTotal = actualWeights.reduce((s, w) => s + w, 0)
  let cumCost = 0
  let cumPlan = 0
  return costTrendMonths.map((month, i) => {
    const cost =
      Math.round(((target * actualWeights[i]) / actualTotal) * 10) / 10
    const plan = Math.round(((target * planWeights[i]) / planTotal) * 10) / 10
    cumCost = Math.round((cumCost + cost) * 10) / 10
    cumPlan = Math.round((cumPlan + plan) * 10) / 10
    return { month, cost, cumCost, cumPlan }
  })
}
