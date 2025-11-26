import { computed } from 'vue'

import { getRandomId } from '@monorepo/utils'

import { ProcessTypeEnum } from '../../../api/code-wave-process/process'
import { useLowCode } from '../../../store'
import { FormOperationPermissionEnum } from '../config'

const lowCode = useLowCode()

export const createStartNode = () => {
  return {
    type: ProcessTypeEnum.START,
    nodeId: getRandomId(),
    name: '发起人',
    properties: {
      userList: [],
    },
  }
}

export const list = {
  type: ProcessTypeEnum.START,
  name: '发起人',
  nodeId: 'sid-startevent',
  properties: {
    userList: [],
  },
  childNode: {
    name: '审批12',
    isDefaultName: false,
    type: ProcessTypeEnum.APPROVER,
    prevId: 'sid-startevent',
    nodeId: 'a3e1_5c33',
    properties: {
      activateType: 'ONE_BY_ONE',
      agreeAll: false,
      actionerRules: [
        {
          type: 'target_originator',
          isEmpty: false,
        },
      ],
      approvalType: 'manual',
      commonApprover: 'specifiedMember',
      supervisor: 'directSupervisor',
      userList: [],
    },
    childNode: {
      type: ProcessTypeEnum.ROUTE,
      prevId: 'a3e1_5c33',
      nodeId: 'fa95_b6bc',
      conditionNodes: [
        {
          name: '条件1',
          type: ProcessTypeEnum.CONDITION,
          prevId: 'fa95_b6bc',
          nodeId: '970b_5acd',
          properties: {
            conditions: [
              {
                label: '发起人',
                key: 'launch_person',
                type: 'userSelect',
                value: [],
                show: false,
              },
              {
                label: '单选框',
                key: 'singleSelect',
                value: '',
                type: 'select',
                show: false,
                options: [
                  {
                    label: '选项1',
                    value: 'option1',
                  },
                  {
                    label: '选项2',
                    value: 'option2',
                  },
                ],
              },
            ],
          },
          childNode: {
            name: '审批人',
            isDefaultName: true,
            type: ProcessTypeEnum.APPROVER,
            prevId: '970b_5acd',
            nodeId: '6a2c_2dbd',
            properties: {
              activateType: 'ONE_BY_ONE',
              agreeAll: false,
              actionerRules: [
                {
                  type: 'target_approval',
                  approvals: [],
                  isEmpty: true,
                },
              ],
              approvalType: 'manual',
              commonApprover: 'specifiedMember',
              supervisor: 'directSupervisor',
              userList: [],
            },
          },
        },
        {
          name: '条件2',
          type: ProcessTypeEnum.CONDITION,
          prevId: 'fa95_b6bc',
          nodeId: '20dc_fcd0',
          properties: {
            userList: [],
            conditions: [
              {
                label: '发起人',
                key: 'launch_person',
                type: 'userSelect',
                value: [],
                show: false,
              },
              {
                label: '单选框',
                key: 'singleSelect',
                value: '',
                type: 'select',
                show: false,
                options: [
                  {
                    label: '选项1',
                    value: 'option1',
                  },
                  {
                    label: '选项2',
                    value: 'option2',
                  },
                ],
              },
            ],
          },
          childNode: {
            type: ProcessTypeEnum.ROUTE,
            prevId: '20dc_fcd0',
            nodeId: '6e0f_c61e',
            conditionNodes: [
              {
                name: '条件1',
                type: ProcessTypeEnum.CONDITION,
                prevId: '6e0f_c61e',
                nodeId: '8cdf_cea7',
                properties: {
                  userList: [],
                  conditions: [
                    {
                      label: '发起人',
                      key: 'launch_person',
                      type: 'userSelect',
                      value: [],
                      show: false,
                    },
                    {
                      label: '单选框',
                      key: 'singleSelect',
                      value: '',
                      type: 'select',
                      show: false,
                      options: [
                        {
                          label: '选项1',
                          value: 'option1',
                        },
                        {
                          label: '选项2',
                          value: 'option2',
                        },
                      ],
                    },
                  ],
                },
              },
              {
                name: '默认条件',
                type: ProcessTypeEnum.CONDITION,
                prevId: '6e0f_c61e',
                nodeId: '3d3d_157a',
                properties: {
                  userList: [],
                  conditions: [
                    {
                      label: '发起人',
                      key: 'launch_person',
                      type: 'userSelect',
                      value: [],
                      show: false,
                    },
                    {
                      label: '单选框',
                      key: 'singleSelect',
                      value: '',
                      type: 'select',
                      show: false,
                      options: [
                        {
                          label: '选项1',
                          value: 'option1',
                        },
                        {
                          label: '选项2',
                          value: 'option2',
                        },
                      ],
                    },
                  ],
                },
                isdefault: true,
              },
            ],
            properties: {},
            childNode: {
              name: '审批人',
              isDefaultName: true,
              type: ProcessTypeEnum.APPROVER,
              prevId: '6e0f_c61e',
              nodeId: 'ac61_33b9',
              properties: {
                activateType: 'ONE_BY_ONE',
                agreeAll: false,
                actionerRules: [
                  {
                    type: 'target_approval',
                    approvals: [],
                    isEmpty: true,
                  },
                ],
                approvalType: 'manual',
                commonApprover: 'specifiedMember',
                supervisor: 'directSupervisor',
                userList: [],
              },
            },
          },
        },
        {
          name: '默认条件',
          type: ProcessTypeEnum.CONDITION,
          prevId: 'fa95_b6bc',
          nodeId: 'c3bc_6363',
          properties: {
            userList: [],
            conditions: [
              {
                label: '发起人',
                key: 'launch_person',
                type: 'userSelect',
                value: [],
                show: false,
              },
              {
                label: '单选框',
                key: 'singleSelect',
                value: '',
                type: 'select',
                show: false,
                options: [
                  {
                    label: '选项1',
                    value: 'option1',
                  },
                  {
                    label: '选项2',
                    value: 'option2',
                  },
                ],
              },
            ],
          },
          isdefault: true,
          childNode: {
            type: ProcessTypeEnum.ROUTE,
            prevId: 'c3bc_6363',
            nodeId: 'fd19_0316',
            conditionNodes: [
              {
                name: '条件1',
                type: ProcessTypeEnum.CONDITION,
                prevId: 'fd19_0316',
                nodeId: '6420_32cd',
                properties: {
                  userList: [],
                  conditions: [
                    {
                      label: '发起人',
                      key: 'launch_person',
                      type: 'userSelect',
                      value: [],
                      show: false,
                    },
                    {
                      label: '单选框',
                      key: 'singleSelect',
                      value: '',
                      type: 'select',
                      show: false,
                      options: [
                        {
                          label: '选项1',
                          value: 'option1',
                        },
                        {
                          label: '选项2',
                          value: 'option2',
                        },
                      ],
                    },
                  ],
                },
              },
              {
                name: '默认条件',
                type: ProcessTypeEnum.CONDITION,
                prevId: 'fd19_0316',
                nodeId: '4fc7_4a97',
                properties: {
                  userList: [],
                  conditions: [
                    {
                      label: '发起人',
                      key: 'launch_person',
                      type: 'userSelect',
                      value: [],
                      show: false,
                    },
                    {
                      label: '单选框',
                      key: 'singleSelect',
                      value: '',
                      type: 'select',
                      show: false,
                      options: [
                        {
                          label: '选项1',
                          value: 'option1',
                        },
                        {
                          label: '选项2',
                          value: 'option2',
                        },
                      ],
                    },
                  ],
                },
                isdefault: true,
              },
            ],
            properties: {},
          },
        },
      ],
      properties: {},
      childNode: {
        name: '抄送人',
        isDefaultName: true,
        type: ProcessTypeEnum.NOTIFIER,
        prevId: 'fa95_b6bc',
        nodeId: '7f96_1ff8',
        properties: {
          commonNotifier: [],
          supervisor: [],
          userList: [],
          actionerRules: [
            {
              select: ['allStaff'],
              range: {
                allStaff: null,
              },
              multi: 1,
              type: 'target_select',
              key: 'manual_7f96_1ff8_c6a2_1022',
            },
          ],
        },
      },
    },
  },
}

export const mockConditionNode = () => {
  return {
    name: '条件2',
    type: 'condition',
    prevId: 'c3f5_8642',
    nodeId: '8039_b5ef',
    properties: {
      conditions: [
        [
          {
            paramKey: 'dingtalk_origin_dept',
            type: 'dingtalk_actioner_dept_condition',
            paramLabel: '发起人',
            isEmpty: false,
            conds: [
              {
                type: 'dept',
                value: '94069480',
                attrs: {
                  name: '办公室',
                  memberCount: 7,
                },
              },
            ],
          },
          {
            paramKey: 'formula_MFKVQOWI',
            paramLabel: '公式',
            type: 'dingtalk_formula',
            formula: "CONTAIN(${TextField_IXHSTZJ1RDS0},'王森')",
            formulaDisplay: "CONTAIN(姓名,'王森')",
          },
          {
            paramKey: 'formula_MFKVQOWJ',
            paramLabel: '公式',
            type: 'dingtalk_formula',
            formula: "CONTAIN(${DDSelectField_4TE5552EF3M0},'男')",
            formulaDisplay: "CONTAIN(性别,'男')",
          },
        ],
        [
          {
            paramKey: 'dingtalk_origin_dept',
            type: 'dingtalk_actioner_dept_condition',
            paramLabel: '发起人',
            isEmpty: false,
            conds: [
              {
                type: 'user',
                value: '1345655251943811',
                attrs: {
                  name: '王森',
                  avatar: '',
                },
              },
            ],
          },
          {
            paramKey: 'formula_MFKVQOWK',
            paramLabel: '公式',
            type: 'dingtalk_formula',
            formula: "CONTAIN(${DDSelectField_4TE5552EF3M0},'女')",
            formulaDisplay: "CONTAIN(性别,'女')",
          },
        ],
      ],
    },
  }
}

export const useAllControlConfigs = () => {
  // 所有控件配置
  const allControlConfigs = computed(() => {
    const { controlConfigs } = JSON.parse(
      (lowCode.formDesign?.formConfig as string) || '{}'
    )

    console.log(controlConfigs, '1-------------------1---------------')

    // 主表格控件
    const mainTableControlConfigs = controlConfigs
      .filter(
        (item: any) =>
          item.controlType !== 'TABLE' && item.controlType !== 'CUSTOM_TABLE'
      )
      .map((item: any) => ({
        ...item,
        tableName: lowCode.formDesign.mainTableName,
      }))

    // 子表格控件
    const subTableControlConfigs = controlConfigs
      .filter((item: any) => item.controlType === 'TABLE')
      .map((item: any) =>
        item.tableConfig.controls.map((i: any) => ({
          ...i,
          tableName: item.tableConfig.tableName,
        }))
      )
      .flat()

    // 自定义表格控件
    const customTableControlConfigs = controlConfigs
      .filter((item: any) => item.controlType === 'CUSTOM_TABLE')
      .map((item: any) => {
        return item.tableConfig.controls.map((i: any) => ({
          ...i,
          tableName: item.fieldName,
        }))
      })
      .flat()

    return [
      ...mainTableControlConfigs,
      ...subTableControlConfigs,
      ...customTableControlConfigs,
    ]
  })

  //
  const contrastData = (nodeDetails: any) => {
    const newData = nodeDetails?.formEditPermPropertiesList || []

    return allControlConfigs.value.map((item: any) => {
      const dataItem = newData.find(
        (i: any) =>
          i.fieldName === item.fieldName && i.tableName === item.tableName
      )
      if (dataItem) {
        return {
          ...item,
          ...dataItem,
        }
      }
      return {
        ...item,
        type: FormOperationPermissionEnum.EDITABLE,
      }
    })
  }

  return {
    allControlConfigs,
    contrastData,
  }
}
