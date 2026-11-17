import { NodeType, ProcessStatus } from '@oa/views/H5/enum'

/**
 * 预算编制审批模板假数据
 * 对齐合同模块 NodeChangeApplyDialog 的 demo 流程结构，
 * 用于 getTemplateConfig 未配置时的审批信息弹窗联调。
 */
export const MOCK_BUDGET_APPROVAL_TEMPLATE = [
  {
    id: 9001,
    templateId: 900,
    nodeName: '部门负责人审批',
    nodeStatus: null,
    nodeType: NodeType.APPROVER_SINGLE,
    sequence: 1,
    required: true,
    handleInfos: [] as Array<{ id: string | number; nickname?: string }>,
    leader: '',
  },
  {
    id: 9002,
    templateId: 900,
    nodeName: '财务审批',
    nodeStatus: null,
    nodeType: NodeType.APPROVER_SINGLE,
    sequence: 2,
    required: true,
    handleInfos: [] as Array<{ id: string | number; nickname?: string }>,
    leader: '',
  },
  {
    id: 9003,
    templateId: 900,
    nodeName: '分管领导审批',
    nodeStatus: null,
    nodeType: NodeType.APPROVER_MULTIPLE,
    sequence: 3,
    required: true,
    handleInfos: [] as Array<{ id: string | number; nickname?: string }>,
    leader: '',
  },
  {
    id: 9004,
    templateId: 900,
    nodeName: '抄送人',
    nodeStatus: null,
    nodeType: NodeType.CC_USER,
    sequence: 4,
    required: false,
    handleInfos: [] as Array<{ id: string | number; nickname?: string }>,
    leader: '',
  },
]

/**
 * 审批详情时间线假数据（对齐合同 demoProcessNodes）
 */
export const getMockBudgetProcessDetail = (opts?: {
  schemeName?: string
  schemeJson?: string
  projectId?: string | number
  budgetTemplateId?: string | number
  templateName?: string
  starterId?: string | number
  starterName?: string
}) => {
  const starterId = opts?.starterId ?? 'demo-user-1'
  const starterName = opts?.starterName ?? '张三'

  const processNodeList = [
    {
      id: 'demo-budget-1',
      templateId: 'demo',
      nodeName: '发起申请',
      nodeType: NodeType.SUBMITTER,
      applyType: 1,
      sequence: 1,
      required: true,
      autoApply: false,
      firstSeq: true,
      nodeStatus: ProcessStatus.COMPLETED,
      handleInfos: [
        {
          id: starterId,
          nickname: starterName,
          label: starterName,
          handleTime: '2026-11-17 09:30:00',
          nodeStatus: ProcessStatus.COMPLETED,
          description: '发起预算编制审批',
        },
      ],
    },
    {
      id: 'demo-budget-2',
      templateId: 'demo',
      nodeName: '部门负责人审批',
      nodeType: NodeType.APPROVER_SINGLE,
      applyType: 1,
      sequence: 2,
      required: true,
      autoApply: false,
      firstSeq: false,
      nodeStatus: ProcessStatus.IN_PROGRESS,
      handleInfos: [
        {
          id: 'demo-user-2',
          nickname: '李四',
          label: '李四',
          handleTime: '',
          nodeStatus: ProcessStatus.IN_PROGRESS,
        },
      ],
    },
    {
      id: 'demo-budget-3',
      templateId: 'demo',
      nodeName: '财务审批',
      nodeType: NodeType.APPROVER_SINGLE,
      applyType: 1,
      sequence: 3,
      required: true,
      autoApply: false,
      firstSeq: false,
      nodeStatus: ProcessStatus.UN_START,
      handleInfos: [
        {
          id: 'demo-user-3',
          nickname: '王五',
          label: '王五',
          handleTime: '',
          nodeStatus: ProcessStatus.UN_START,
        },
      ],
    },
    {
      id: 'demo-budget-4',
      templateId: 'demo',
      nodeName: '抄送人',
      nodeType: NodeType.CC_USER,
      applyType: 1,
      sequence: 4,
      required: false,
      autoApply: false,
      firstSeq: false,
      nodeStatus: ProcessStatus.UN_START,
      handleInfos: [
        {
          id: 'demo-user-4',
          nickname: '赵六',
          label: '赵六',
          handleTime: '',
          nodeStatus: ProcessStatus.UN_START,
        },
      ],
    },
  ]

  return {
    processStatus: ProcessStatus.IN_PROGRESS,
    processNodeList,
    obj: {
      schemeName: opts?.schemeName || '演示预算方案',
      schemeJson: opts?.schemeJson || '',
      projectId: opts?.projectId,
      budgetTemplateId: opts?.budgetTemplateId,
      templateName: opts?.templateName || '演示预算模板',
      diffJsonData: {},
    },
  }
}

/** 将模板配置转成审批信息表单行 */
export const mapTemplateConfigToFormList = (info: any[] = []) => {
  return info.map((item: any) => {
    const isMultiple =
      item.nodeType === NodeType.APPROVER_MULTIPLE ||
      item.nodeType === NodeType.CC_USER
    const newItem = {
      ...item,
      value: isMultiple ? [] : '',
    }
    if (Array.isArray(item.handleInfos) && item.handleInfos.length > 0) {
      const ids = item.handleInfos.map((e: any) => e.id)
      newItem.value =
        ids.length > 1 ? ids : isMultiple ? ids : ids[0]
    }
    return newItem
  })
}
