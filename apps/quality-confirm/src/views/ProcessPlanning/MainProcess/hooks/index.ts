import type { Connection, Node, ProcessPlan } from '../component/types'

/**
 * 模拟后端返回的流程计划数据
 *
 * 功能说明：
 * 1. 模拟从后端接口获取的流程计划完整数据结构
 * 2. 包含流程计划的基本信息（id、name、loginId）和节点列表
 * 3. 每个节点包含：id（节点ID）、sequence（序号）、code（编码）、name（名称）、processPlanNodeJoinList（绑定的表单项）
 *
 * 数据特点：
 * 1. 节点按 sequence 字段从 0 开始依次递增排序
 * 2. 节点的连接关系由 sequence 顺序自动确定（sequence 0 → 1 → 2 → 3...），形成线性流程
 * 3. processPlanNodeJoinList 字段存储的是该节点绑定的表单项目，不是节点之间的连接关系
 * 4. 第一个节点 code 为 'START'，最后一个节点 code 为 'END'
 * 5. 中间的流程节点 code 为 'Q001' 到 'Q035'，共 35 个业务流程节点
 *
 * 使用场景：
 * - 在开发和测试阶段，作为模拟数据使用
 * - 实际生产环境中，应替换为真实的后端 API 调用
 *
 * @returns {ProcessPlan} 返回符合 ProcessPlan 类型定义的流程计划数据对象
 */
export function getMockProcessPlanData(): ProcessPlan {
  return {
    // 流程计划ID
    id: 1,
    // 流程计划名称
    name: '主流程计划',
    // 登录用户ID
    loginId: 10001,
    // 流程计划节点列表，包含37个节点（1个开始节点 + 35个流程节点 + 1个结束节点）
    processPlanNodeList: [
      // 开始节点
      {
        id: 1,
        sequence: 0, // 序号从0开始
        code: 'START', // 特殊标识：开始节点
        name: '开始',
        processPlanNodeJoinList: [], // 绑定的表单项列表（开始节点通常没有关联表单）
      },
      // 流程节点 1
      {
        id: 2,
        sequence: 1,
        code: 'Q001',
        name: '项目计划编辑（查看加注前区）',
        processPlanNodeJoinList: [], // 该节点绑定的表单项目列表（示例中为空）
      },
      // 流程节点 2
      {
        id: 3,
        sequence: 2,
        code: 'Q002',
        name: '运输结果检查确认',
        processPlanNodeJoinList: [],
      },
      // 流程节点 3
      {
        id: 4,
        sequence: 3,
        code: 'Q003',
        name: '发射场结果统计（加注前区）',
        processPlanNodeJoinList: [],
      },
      // 流程节点 4
      {
        id: 5,
        sequence: 4,
        code: 'Q004',
        name: '发射场实验连接性案跟进（加注前）',
        processPlanNodeJoinList: [],
      },
      // 流程节点 5
      {
        id: 6,
        sequence: 5,
        code: 'Q005',
        name: '十人次出厂光照动态案统计',
        processPlanNodeJoinList: [],
      },
      // 流程节点 6
      {
        id: 7,
        sequence: 6,
        code: 'Q006',
        name: '十人+人卫星成果单',
        processPlanNodeJoinList: [],
      },
      // 流程节点 7
      {
        id: 8,
        sequence: 7,
        code: 'Q007',
        name: '十人+人出厂光照动态案统计',
        processPlanNodeJoinList: [],
      },
      // 流程节点 8
      {
        id: 9,
        sequence: 8,
        code: 'Q008',
        name: '数据卡结果统计统动表确认',
        processPlanNodeJoinList: [],
      },
      // 流程节点 9
      {
        id: 10,
        sequence: 9,
        code: 'Q009',
        name: '生涯技术专项案统检查流程',
        processPlanNodeJoinList: [],
      },
      // 流程节点 10
      {
        id: 11,
        sequence: 10,
        code: 'Q010',
        name: '区政案集环',
        processPlanNodeJoinList: [],
      },
      // 流程节点 11
      {
        id: 12,
        sequence: 11,
        code: 'Q011',
        name: '重量问题归零快案检查（加注前）',
        processPlanNodeJoinList: [],
      },
      // 流程节点 12
      {
        id: 13,
        sequence: 12,
        code: 'Q012',
        name: '一反三简历确认（加注前）',
        processPlanNodeJoinList: [],
      },
      // 流程节点 13
      {
        id: 14,
        sequence: 13,
        code: 'Q013',
        name: '技术状态化数量表检查（加注前）',
        processPlanNodeJoinList: [],
      },
      // 流程节点 14
      {
        id: 15,
        sequence: 14,
        code: 'Q014',
        name: '向案关键项检查确认（加注前）',
        processPlanNodeJoinList: [],
      },
      // 流程节点 15
      {
        id: 16,
        sequence: 15,
        code: 'Q015',
        name: '出差关键工序检查表确认（加注前）',
        processPlanNodeJoinList: [],
      },
      // 流程节点 16
      {
        id: 17,
        sequence: 16,
        code: 'Q016',
        name: '强制技验点确认（加注前）',
        processPlanNodeJoinList: [],
      },
      // 流程节点 17
      {
        id: 18,
        sequence: 17,
        code: 'Q017',
        name: '单机顶检控单结果确认（加注前）',
        processPlanNodeJoinList: [],
      },
      // 流程节点 18
      {
        id: 19,
        sequence: 18,
        code: 'Q018',
        name: '单机顶检控单结果确认（加注）',
        processPlanNodeJoinList: [],
      },
      // 流程节点 19
      {
        id: 20,
        sequence: 19,
        code: 'Q019',
        name: '提出功能达到案情况确认',
        processPlanNodeJoinList: [],
      },
      // 流程节点 20
      {
        id: 21,
        sequence: 20,
        code: 'Q020',
        name: '提出功能达到案情况确认',
        processPlanNodeJoinList: [],
      },
      // 流程节点 21
      {
        id: 22,
        sequence: 21,
        code: 'Q021',
        name: '单机关键项检查结果确认（加注前）',
        processPlanNodeJoinList: [],
      },
      // 流程节点 22
      {
        id: 23,
        sequence: 22,
        code: 'Q022',
        name: '单机政策综合统动达确认（加注前）',
        processPlanNodeJoinList: [],
      },
      // 流程节点 23
      {
        id: 24,
        sequence: 23,
        code: 'Q023',
        name: '单机政策综合确定结案确认',
        processPlanNodeJoinList: [],
      },
      // 流程节点 24
      {
        id: 25,
        sequence: 24,
        code: 'Q024',
        name: '单机政行建到确定结案确认',
        processPlanNodeJoinList: [],
      },
      // 流程节点 25
      {
        id: 26,
        sequence: 25,
        code: 'Q025',
        name: '技术结果编码确认（定区）',
        processPlanNodeJoinList: [],
      },
      // 流程节点 26
      {
        id: 27,
        sequence: 26,
        code: 'Q026',
        name: '发射场出动检查确认（定区）',
        processPlanNodeJoinList: [],
      },
      // 流程节点 27
      {
        id: 28,
        sequence: 27,
        code: 'Q027',
        name: '发射场总统案技术交确认（加注前）',
        processPlanNodeJoinList: [],
      },
      // 流程节点 28
      {
        id: 29,
        sequence: 28,
        code: 'Q028',
        name: '提量问题归零快查案定案（加注）',
        processPlanNodeJoinList: [],
      },
      // 流程节点 29
      {
        id: 30,
        sequence: 29,
        code: 'Q029',
        name: '一反三简历确认（加注后）',
        processPlanNodeJoinList: [],
      },
      // 流程节点 30
      {
        id: 31,
        sequence: 30,
        code: 'Q030',
        name: '技术状态化试验验收（加注）',
        processPlanNodeJoinList: [],
      },
      // 流程节点 31
      {
        id: 32,
        sequence: 31,
        code: 'Q031',
        name: '阳案关键项检查表确认（加注后）',
        processPlanNodeJoinList: [],
      },
      // 流程节点 32
      {
        id: 33,
        sequence: 32,
        code: 'Q032',
        name: '阳案关键工序检查表单确认（加注后）',
        processPlanNodeJoinList: [],
      },
      // 流程节点 33
      {
        id: 34,
        sequence: 33,
        code: 'Q033',
        name: '强制技验点确认（加注后）',
        processPlanNodeJoinList: [],
      },
      // 流程节点 34
      {
        id: 35,
        sequence: 34,
        code: 'Q034',
        name: '发射场火药总单结果确认（加注后）',
        processPlanNodeJoinList: [],
      },
      // 流程节点 35
      {
        id: 36,
        sequence: 35,
        code: 'Q035',
        name: '发射场火不符合统动达确认（加注后）',
        processPlanNodeJoinList: [],
      },
      // 结束节点
      {
        id: 37,
        sequence: 36,
        code: 'END', // 特殊标识：结束节点
        name: '结束',
        processPlanNodeJoinList: [], // 结束节点没有后续连接
      },
    ],
  }
}

/**
 * 将后端数据转换为前端可用的节点和连接线数据
 *
 * 功能说明：
 * 1. 接收后端返回的 ProcessPlan 数据结构
 * 2. 将后端的节点数据转换为前端流程图所需的 Node 数组
 * 3. 根据节点的 sequence 顺序自动生成连接线 Connection 数组（按序号依次连接）
 * 4. 自动计算每个节点在画布上的位置（网格布局）
 *
 * 转换逻辑：
 * 1. 节点ID映射：后端ID（数字）转换为前端ID（字符串 "node_${id}"）
 * 2. 节点类型识别：根据 code 字段判断是开始节点、流程节点还是结束节点
 * 3. 位置计算：按网格布局自动分配节点坐标（每行8个节点）
 * 4. 连接线生成：根据 sequence 顺序自动连接（seq 0 → 1 → 2 → 3...），形成线性流程
 *
 * 布局规则：
 * - 开始节点：位于左上角 (260, 50)
 * - 流程节点：按序排列，每行8个，水平间距150px，垂直间距130px
 * - 结束节点：紧跟最后一个流程节点
 *
 * 重要说明：
 * - processPlanNodeJoinList 字段存储的是节点绑定的表单项目，不用于生成连接线
 * - 连接线完全根据 sequence 顺序自动生成，无需额外配置
 *
 * @param {ProcessPlan} processPlan - 后端流程计划数据，包含节点列表
 * @returns {Object} 返回包含三个属性的对象：
 *   - nodes: Node[] - 前端节点数组，包含节点位置、类型、状态等信息
 *   - connections: Connection[] - 连接线数组，按 sequence 顺序自动生成
 *   - nextNodeId: number - 下一个可用的节点ID（当前最大ID+1），用于新增节点
 */
export function transformProcessPlanToFrontend(processPlan: ProcessPlan): {
  nodes: Node[]
  connections: Connection[]
  nextNodeId: number
} {
  // 初始化节点和连接线数组
  const nodes: Node[] = []
  const connections: Connection[] = []

  // 按 sequence 字段排序节点列表，确保节点按正确顺序处理
  const sortedNodes = [...processPlan.processPlanNodeList].sort(
    (a, b) => a.sequence - b.sequence
  )

  // 网格布局参数配置
  const startX = 260 // 起始X坐标（画布左侧留白）
  const startY = 50 // 起始Y坐标（画布顶部留白）
  const horizontalGap = 150 // 节点水平间距
  const verticalGap = 130 // 节点垂直间距（行间距）
  const nodesPerRow = 8 // 每行显示的节点数量

  // 创建后端ID到前端ID的映射表，用于后续建立连接关系时查找
  // 例如：1 -> "node_1", 2 -> "node_2"
  const backendIdToFrontendId = new Map<number, string>()

  // 遍历所有节点，转换为前端节点格式
  sortedNodes.forEach((backendNode, index) => {
    // 生成前端节点ID：后端数字ID转为字符串格式
    const frontendId = `node_${backendNode.sequence}`
    // 存储ID映射关系，供连接线创建时使用
    backendIdToFrontendId.set(backendNode.sequence, frontendId)

    // 根据节点的 code 字段判断节点类型
    let nodeType: 'start' | 'process' | 'end' = 'process'
    if (backendNode.code === 'START') {
      nodeType = 'start' // 开始节点
    } else if (backendNode.code === 'END') {
      nodeType = 'end' // 结束节点
    }

    // 计算节点在画布上的位置坐标（网格布局算法）
    let x: number, y: number

    if (nodeType === 'start') {
      // 开始节点固定在左上角起始位置
      x = startX
      y = startY
    } else if (nodeType === 'end') {
      // 结束节点紧跟在最后一个流程节点之后
      const processNodeCount = sortedNodes.length - 2 // 总节点数减去开始和结束节点
      const lastProcessNodeIndex = processNodeCount - 1 // 最后一个流程节点的索引
      const row = Math.floor(lastProcessNodeIndex / nodesPerRow) // 计算所在行
      const col = lastProcessNodeIndex % nodesPerRow // 计算所在列
      x = startX + (col + 1) * horizontalGap // 列位置 * 水平间距
      y = startY + row * verticalGap // 行位置 * 垂直间距
    } else {
      // 流程节点按网格布局排列
      const processIndex = index - 1 // 减1是因为索引0是开始节点
      const row = Math.floor(processIndex / nodesPerRow) // 计算当前节点所在行
      const col = processIndex % nodesPerRow // 计算当前节点所在列
      x = startX + (col + 1) * horizontalGap // +1是因为第0列留给开始节点
      y = startY + row * verticalGap
    }

    // 根据 approvalStatus 判断节点是否完成
    // approvalStatus: 0=未完成，1=已完成
    // 开始节点默认完成，流程节点根据 approvalStatus 判断，结束节点默认未完成
    let completed = false
    if (nodeType === 'start') {
      completed = true // 开始节点默认完成
    } else if (nodeType === 'process') {
      completed = backendNode.approvalStatus === 1 // 流程节点根据审批状态判断
    } else if (nodeType === 'end') {
      completed = false // 结束节点默认未完成
    }

    // 创建前端节点对象并添加到节点数组
    nodes.push({
      onlyId: frontendId, // 前端节点ID
      backendId: backendNode.id, // 保留后端ID，用于与后端交互
      type: nodeType, // 节点类型：start/process/end
      label: backendNode.name, // 节点显示名称
      subLabel:
        backendNode.code !== 'START' && backendNode.code !== 'END'
          ? backendNode.code // 流程节点显示编码（如 Q001）
          : undefined, // 开始和结束节点不显示副标题
      x, // 节点X坐标
      y, // 节点Y坐标
      completed, // 节点完成状态：根据 approvalStatus 判断
      formCount:
        nodeType === 'process' ? backendNode.processPlanNodeJoinList.length : 0, // 流程节点关联的表单数量
      sequence: backendNode.sequence, // 保留序号，用于排序和显示
      code: backendNode.code, // 保留编码，用于业务逻辑判断
      processPlanNodeJoinList: backendNode.processPlanNodeJoinList || [],
    })
  })

  // 根据 sequence 顺序自动生成节点之间的连接线
  // 逻辑：按照 sequence 排序后，每个节点连接到下一个节点（除了最后一个节点）
  for (let i = 0; i < sortedNodes.length - 1; i++) {
    const currentNode = sortedNodes[i] // 当前节点
    const nextNode = sortedNodes[i + 1] // 下一个节点

    // 获取当前节点和下一个节点的前端ID
    const fromId = backendIdToFrontendId.get(currentNode.sequence)
    const toId = backendIdToFrontendId.get(nextNode.sequence)

    // 如果两个节点的前端ID都存在，创建连接线
    if (fromId && toId) {
      connections.push({
        from: fromId, // 起始节点的前端ID
        to: toId, // 目标节点的前端ID
        active: true, // 连接线激活状态（用于高亮显示）
      })
    }
  }

  // 返回转换后的数据
  return {
    nodes, // 所有节点数组
    connections, // 所有连接线数组
    nextNodeId: Math.max(...sortedNodes.map((n) => n.sequence)) + 1, // 计算下一个可用的节点ID
  }
}

/**
 * 获取初始化的前端数据（用于页面初始化）
 *
 * 功能说明：
 * 1. 这是一个便捷函数，用于快速获取页面初始化所需的完整数据
 * 2. 组合调用了 getMockProcessPlanData 和 transformProcessPlanToFrontend 两个函数
 * 3. 简化了页面组件中的数据获取逻辑
 *
 * 工作流程：
 * 1. 调用 getMockProcessPlanData() 获取模拟的后端数据
 * 2. 将后端数据传递给 transformProcessPlanToFrontend() 进行转换
 * 3. 返回前端可直接使用的节点和连接线数据
 *
 * 使用场景：
 * - 在页面组件的 onMounted 或 setup 中调用，初始化流程图
 * - 在测试环境中快速生成测试数据
 *
 * 替换方案：
 * - 生产环境中，应该调用真实的后端API获取数据，然后使用 transformProcessPlanToFrontend 转换
 * - 例如：const backendData = await fetchProcessPlan(id); transformProcessPlanToFrontend(backendData)
 *
 * @returns {Object} 返回包含三个属性的对象：
 *   - nodes: Node[] - 前端节点数组
 *   - connections: Connection[] - 连接线数组
 *   - nextNodeId: number - 下一个可用的节点ID
 */
export function getInitialMockData(): {
  nodes: Node[]
  connections: Connection[]
  nextNodeId: number
} {
  // 步骤1：获取模拟的后端流程计划数据
  const mockProcessPlan = getMockProcessPlanData()

  // 步骤2：将后端数据转换为前端格式并返回
  return transformProcessPlanToFrontend(mockProcessPlan)
}
