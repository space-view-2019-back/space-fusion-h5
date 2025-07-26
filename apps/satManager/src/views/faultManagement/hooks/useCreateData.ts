import { getUUID } from '@monorepo/utils'

/**
 * 创建判读管理基础数据集
 */
export const createTemplate = () => {
  return {
    type: '',
    ruleTitle: '', // 规则名称/标题必填
    ruleDesc: '', // 规则描述
    typeId: '', // 规则参数、判读关联数据id，如指令id、遥测参数id、自定义参数id、故障id
    handleConfig: {
      dingHandleConfig: {
        open: true,
        message: '',
        personList: [],
      },
      queueOperate: null, // 队列操作
      autoHandle: false, // 是否启动故障
    }, // 判读失败执行措施
    formulaResult: true, // 预期执行结果
    satelliteId: '', // 卫星ID
    validCount: 1, //持续校验次数
    unitId: '', // 关联部件
    formula: '',
    formulaInfo: {
      id: '',
      fakeId: getUUID(),
      type: 'branch',
      form: null,
      logic: '',
      isLast: true,
      children: [
        {
          id: '',
          fakeId: getUUID(),
          type: 'condition',
          form: {
            paramId: '',
            paramCode: '',
            ruleType: '',
            values: [],
          },
          logic: '',
          isLast: true,
        },
      ],
    },
    errorInfo: {
      id: '',
      code: '',
      name: '',
      description: '',
      /* 预设故障等级（1-灾难性故障 2-关键性故障 3-非主要故障 4-轻度故障） */
      presetLevel: null,
      mainSystem: '',
      relatedSystem: '',
      priority: '',
      assoComponent: '', // 新增？
      level: null,
    },
    verifyList: [],
    applyList: [],
  }
}

/**
 * 创建条件
 */
export const createCondition = () => {
  const newItem = {
    id: '',
    fakeId: getUUID(),
    type: 'condition',
    logic: '',
    isLast: true,
    form: {
      paramCode: '',
      ruleType: '',
      paramSize: 0,
      // resendCount: 1,
      values: [],
    },
  }
  return newItem
}

/**
 * 创建分支
 */
export const createBranchCondition = () => {
  const newItem: any = {
    id: '',
    fakeId: getUUID(),
    type: 'branch',
    form: null,
    logic: '',
    isLast: true,
    children: [],
  }
  newItem.children.push(createCondition())
  return newItem
}

/**
 * 创建指令
 */
export const createInstruction = () => {
  return {
    type: 'instruction',
    id: '',
    fakeId: getUUID(),
    parentId: '',
    preTimes: 1,
    postTimes: 1,
    preFormula: '',
    postFormula: '',
    preFormulaInfo: createBranchCondition(),
    postFormulaInfo: createBranchCondition(),
    errorId: '',
    sort: 1,
    instructionId: '',
    assoIns: '', //关联指令
    tempInstructionId: '',
    children: [],
  }
}

/**
 * 创建group
 */
export const createGroup = () => {
  const newIns = createInstruction()
  const newGroup: any = {
    type: 'group',
    id: '',
    fakeId: getUUID(),
    parentId: '',
    preTimes: 1,
    postTimes: 1,
    preFormula: '',
    postFormula: '',
    preFormulaInfo: createBranchCondition(),
    postFormulaInfo: createBranchCondition(),
    errorId: '',
    sort: 1,
    instructionId: '',
    assoIns: '', //关联指令
    children: [],
  }
  newIns.parentId = newGroup.fakeId
  newGroup.children.push(newIns)
  return newGroup
}

/**
 * @returns 创建分支
 */
export const createBranch = () => {
  const newBranch: any = {
    type: 'branch',
    id: '',
    fakeId: getUUID(),
    parentId: '',
    preFormula: '',
    postFormula: '',
    errorId: '',
    sort: 1,
    instructionId: '',
    assoIns: '', //关联指令
    children: [],
  }
  /* 创建两个group */
  for (let i = 0; i < 2; i++) {
    const newGroup: any = createGroup()
    newGroup.parentId = newBranch.fakeId
    newBranch.children.push(newGroup)
  }
  return newBranch
}
