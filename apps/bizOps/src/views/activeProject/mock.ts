/**
 * 在研项目演示数据。
 * 后端项目接口目前只提供名称、用户、项目代号、责任人、责任部门等字段，
 * 合同额、履约进展、回款、成本与审批状态暂无接口，页面先用模拟数据占位。
 */

export interface ActiveProjectItem {
  id: string
  /** 项目名称 */
  projectName: string
  /** 项目分类，取值见 constants/projectEnums 的 PROJECT_CATEGORY_OPTIONS */
  projectCategory: number
  /** 用户（委托方/客户单位） */
  userName: string
  /** 项目代号 */
  projectNumber: string
  /** 责任人 */
  owner: string
  /** 责任部门 */
  dept: string
  /** 项目状态：1-推进中 2-转订单 3-关闭 */
  status: number
  /** 合同金额（万元） */
  contractAmount: number
  /** 履约进展 */
  performance: string
  /** 交付时间 */
  deliveryDate: string
  /** 年度计划回款（万元） */
  planAmount: number
  /** 已收款（万元） */
  receivedAmount: number
  /** 到期未收款（万元） */
  overdueAmount: number
  /** 直接成本支出（万元） */
  directCost: number
  /** 人工支出（万元） */
  laborCost: number
  /** 间接分摊支出（万元） */
  indirectCost: number
  /** 审批状态 */
  approvalStatus: string
}

/** 推进中 */
const STATUS_IN_PROGRESS = 1

export const activeProjects: ActiveProjectItem[] = [
  {
    id: 'AP001',
    projectName: '智慧园区综合管控平台建设',
    projectCategory: 1,
    userName: '航天科工集团',
    projectNumber: 'XM-2026-0137',
    owner: '李明',
    dept: '市场经营部',
    status: STATUS_IN_PROGRESS,
    contractAmount: 1200,
    performance: '验收款节点已完成 2026-01-20',
    deliveryDate: '2026-03-21',
    planAmount: 480,
    receivedAmount: 516,
    overdueAmount: 0,
    directCost: 43.9,
    laborCost: 48.6,
    indirectCost: 12.3,
    approvalStatus: '审批中',
  },
  {
    id: 'AP002',
    projectName: '新能源场站运维数字化',
    projectCategory: 3,
    userName: '华源新能源',
    projectNumber: 'XM-2026-0142',
    owner: '王芳',
    dept: '市场经营部',
    status: STATUS_IN_PROGRESS,
    contractAmount: 860,
    performance: '预付款节点已完成 2026-03-02',
    deliveryDate: '2026-05-01',
    planAmount: 344,
    receivedAmount: 258,
    overdueAmount: 86,
    directCost: 16.8,
    laborCost: 32.4,
    indirectCost: 8.6,
    approvalStatus: '已通过',
  },
  {
    id: 'AP003',
    projectName: '海洋观测数据服务平台',
    projectCategory: 1,
    userName: '自然资源监测中心',
    projectNumber: 'XM-2026-0151',
    owner: '郑薇',
    dept: '市场经营部',
    status: STATUS_IN_PROGRESS,
    contractAmount: 620,
    performance: '里程碑款节点已完成 2026-02-18',
    deliveryDate: '2026-04-19',
    planAmount: 248,
    receivedAmount: 155,
    overdueAmount: 0,
    directCost: 13.8,
    laborCost: 26.8,
    indirectCost: 6.9,
    approvalStatus: '已通过',
  },
  {
    id: 'AP004',
    projectName: '工业视觉质检产线改造',
    projectCategory: 3,
    userName: '长风制造',
    projectNumber: 'XM-2026-0158',
    owner: '赵强',
    dept: '市场经营部',
    status: STATUS_IN_PROGRESS,
    contractAmount: 980,
    performance: '合同已签署，暂无已达成节点',
    deliveryDate: '2026-06-30',
    planAmount: 392,
    receivedAmount: 0,
    overdueAmount: 120,
    directCost: 37,
    laborCost: 41.5,
    indirectCost: 10.2,
    approvalStatus: '审批中',
  },
  {
    id: 'AP005',
    projectName: '轨道交通信号仿真系统',
    projectCategory: 2,
    userName: '城市轨道交通研究院',
    projectNumber: 'XM-2026-0163',
    owner: '陈静',
    dept: '市场经营部',
    status: STATUS_IN_PROGRESS,
    contractAmount: 1500,
    performance: '进展款节点已完成 2026-01-28',
    deliveryDate: '2026-03-29',
    planAmount: 600,
    receivedAmount: 450,
    overdueAmount: 0,
    directCost: 34.3,
    laborCost: 52.3,
    indirectCost: 13.1,
    approvalStatus: '已通过',
  },
  {
    id: 'AP006',
    projectName: '应急指挥可视化平台',
    projectCategory: 1,
    userName: '某市应急管理局',
    projectNumber: 'XM-2026-0170',
    owner: '周婷',
    dept: '市场经营部',
    status: STATUS_IN_PROGRESS,
    contractAmount: 760,
    performance: '合同已签署，暂无已达成节点',
    deliveryDate: '2026-06-30',
    planAmount: 304,
    receivedAmount: 0,
    overdueAmount: 86,
    directCost: 20,
    laborCost: 29.7,
    indirectCost: 7.6,
    approvalStatus: '待审批',
  },
  {
    id: 'AP007',
    projectName: '低空经济监测方案',
    projectCategory: 3,
    userName: '航天测试有限公司',
    projectNumber: 'XM-2026-0176',
    owner: '孙磊',
    dept: '数字孪生研究所',
    status: STATUS_IN_PROGRESS,
    contractAmount: 540,
    performance: '方案评审节点已完成 2026-02-11',
    deliveryDate: '2026-04-12',
    planAmount: 216,
    receivedAmount: 180,
    overdueAmount: 0,
    directCost: 6.7,
    laborCost: 18.4,
    indirectCost: 4.8,
    approvalStatus: '已通过',
  },
  {
    id: 'AP008',
    projectName: '装备健康状态预测',
    projectCategory: 2,
    userName: '是是是装备公司',
    projectNumber: 'XM-2026-0183',
    owner: '刘洋',
    dept: '智能装备事业部',
    status: STATUS_IN_PROGRESS,
    contractAmount: 430,
    performance: '合同已签署，暂无已达成节点',
    deliveryDate: '2026-06-30',
    planAmount: 172,
    receivedAmount: 0,
    overdueAmount: 43,
    directCost: 20.3,
    laborCost: 22.1,
    indirectCost: 5.4,
    approvalStatus: '审批中',
  },
  {
    id: 'AP009',
    projectName: '卫星遥感影像处理能力建设',
    projectCategory: 1,
    userName: '航天科技研究院',
    projectNumber: 'XM-2026-0201',
    owner: '陈静',
    dept: '数字孪生研究所',
    status: STATUS_IN_PROGRESS,
    contractAmount: 1120,
    performance: '初验节点已完成 2026-03-01',
    deliveryDate: '2026-04-30',
    planAmount: 448,
    receivedAmount: 336,
    overdueAmount: 0,
    directCost: 32.8,
    laborCost: 36.2,
    indirectCost: 9.1,
    approvalStatus: '已通过',
  },
  {
    id: 'AP010',
    projectName: '智能制造产线咨询',
    projectCategory: 3,
    userName: '黄金开发集团',
    projectNumber: 'XM-2026-0206',
    owner: '王芳',
    dept: '智能装备事业部',
    status: STATUS_IN_PROGRESS,
    contractAmount: 680,
    performance: '诊断报告节点已完成 2026-02-25',
    deliveryDate: '2026-04-26',
    planAmount: 272,
    receivedAmount: 204,
    overdueAmount: 0,
    directCost: 13.1,
    laborCost: 24.9,
    indirectCost: 6.2,
    approvalStatus: '待审批',
  },
  {
    id: 'AP011',
    projectName: '海上风电运维协同',
    projectCategory: 3,
    userName: '海源电力',
    projectNumber: 'XM-2026-0212',
    owner: '郑薇',
    dept: '海洋信息实验室',
    status: STATUS_IN_PROGRESS,
    contractAmount: 520,
    performance: '合同已签署，暂无已达成节点',
    deliveryDate: '2026-06-30',
    planAmount: 208,
    receivedAmount: 0,
    overdueAmount: 68,
    directCost: 9.2,
    laborCost: 20.8,
    indirectCost: 5.1,
    approvalStatus: '审批中',
  },
]

/** 用户下拉选项，选择后自动带出责任部门 */
export const activeProjectUserOptions = Array.from(
  new Map(
    activeProjects.map((item) => [
      item.userName,
      { label: item.userName, value: item.userName, dept: item.dept },
    ])
  ).values()
)

/** 责任部门下拉选项 */
export const activeProjectDeptOptions = Array.from(
  new Map(activeProjects.map((item) => [item.dept, item.dept])).values()
).map((dept) => ({ label: dept, value: dept }))

/** 责任人下拉选项（带所属部门，用于带出责任部门） */
export const activeProjectOwnerOptions = Array.from(
  new Map(
    activeProjects.map((item) => [
      item.owner,
      { owner: item.owner, dept: item.dept },
    ])
  ).values()
).map((item) => ({ label: item.owner, value: item.owner, dept: item.dept }))
