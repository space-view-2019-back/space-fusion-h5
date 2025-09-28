const data = {
  type: 'start',
  name: '发起人',
  nodeId: 'sid-startevent',
  properties: {},
  childNode: {
    name: '审批人',
    isDefaultName: true,
    type: 'approver',
    prevId: 'sid-startevent',
    nodeId: '6a72_57b9',
    properties: {
      activateType: 'ONE_BY_ONE',
      agreeAll: false,
      actionerRules: [
        {
          type: 'target_select',
          multi: 0,
          select: ['allStaff'],
          range: { approvals: [], labels: [], allStaff: null },
          isEmpty: false,
          key: 'manual_6a72_57b9_9c61_011e',
        },
      ],
      approvalType: 'MANUAL',
    },
    childNode: {
      name: '审批人',
      isDefaultName: true,
      type: 'approver',
      prevId: '6a72_57b9',
      nodeId: 'f212_e6b3',
      properties: {
        activateType: 'ONE_BY_ONE',
        agreeAll: false,
        actionerRules: [
          {
            type: 'target_approval',
            approvals: [
              {
                personalPhoto:
                  'https://static.dingtalk.com/media/lADPD26eSdhSdWfNAsrNAlg_600_714.jpg_620x10000q90.jpg',
                userName: '王欢',
                workNo: '012366631420944375',
                value: '012366631420944375',
                name: '王欢',
              },
            ],
            isEmpty: false,
          },
        ],
        approvalType: 'MANUAL',
      },
      childNode: {
        name: '审批人',
        isDefaultName: true,
        type: 'approver',
        prevId: 'f212_e6b3',
        nodeId: 'da2b_0977',
        properties: {
          activateType: 'ONE_BY_ONE',
          agreeAll: false,
          actionerRules: [
            {
              type: 'target_select',
              multi: 0,
              select: ['allStaff'],
              range: { approvals: [], labels: [], allStaff: null },
              isEmpty: false,
              key: 'manual_da2b_0977_76a6_135f',
            },
          ],
          approvalType: 'MANUAL',
        },
        childNode: {
          type: 'route',
          prevId: 'da2b_0977',
          nodeId: '0678_0468',
          conditionNodes: [
            {
              name: '条件1',
              type: 'condition',
              prevId: '0678_0468',
              nodeId: '9f0b_98c5',
              properties: {
                conditions: [
                  [
                    {
                      type: 'dingtalk_actioner_range_condition',
                      paramKey: 'NumberField_GBSF9O56AYG0',
                      paramLabel: 'xxx',
                      lowerBound: '',
                      upperBound: '',
                      isEmpty: false,
                      valid: 'valid',
                      lowerBoundNotEqual: '',
                      upperBoundEqual: '',
                      boundEqual: 123,
                      key: 'e',
                    },
                  ],
                ],
              },
              childNode: {
                name: '审批人',
                isDefaultName: true,
                type: 'approver',
                prevId: '9f0b_98c5',
                nodeId: 'af74_163b',
                properties: {
                  activateType: 'ONE_BY_ONE',
                  agreeAll: false,
                  actionerRules: [
                    {
                      type: 'target_select',
                      multi: 0,
                      select: ['approvals'],
                      range: {
                        approvals: [
                          {
                            personalPhoto:
                              'https://static.dingtalk.com/media/lADPD26eSdhSdWfNAsrNAlg_600_714.jpg_620x10000q90.jpg',
                            userName: '王欢',
                            workNo: '012366631420944375',
                            value: '012366631420944375',
                            name: '王欢',
                          },
                          {
                            personalPhoto:
                              'https://static.dingtalk.com/media/lADPD4PvXJOL6ZjNAZDNAZA_400_400.jpg_620x10000q90.jpg',
                            userName: '王森',
                            workNo: '1345655251943811',
                            value: '1345655251943811',
                            name: '王森',
                          },
                          {
                            personalPhoto:
                              'https://static.dingtalk.com/media/lQDPD3ZUnytKwQHNA03NAsWwgJFlXhPgqtsIPHQc3Q_ZAA_709_845.jpg_620x10000q90.jpg',
                            userName: '陈沛华',
                            workNo: '192345431937854811',
                            value: '192345431937854811',
                            name: '陈沛华',
                          },
                        ],
                      },
                      isEmpty: false,
                      key: 'manual_af74_163b_3b7e_79c0',
                      memberCount: 0,
                    },
                  ],
                  approvalType: 'MANUAL',
                },
                childNode: {
                  name: '审批人',
                  isDefaultName: true,
                  type: 'approver',
                  prevId: 'af74_163b',
                  nodeId: '1481_2ffe',
                  properties: {
                    activateType: 'ONE_BY_ONE',
                    agreeAll: false,
                    actionerRules: [
                      {
                        type: 'target_select',
                        multi: 0,
                        select: ['allStaff'],
                        range: { approvals: [], labels: [], allStaff: null },
                        isEmpty: false,
                        key: 'manual_1481_2ffe_1d94_9273',
                      },
                    ],
                    approvalType: 'MANUAL',
                  },
                  childNode: {
                    name: '运管人员',
                    isDefaultName: true,
                    type: 'approver',
                    prevId: '1481_2ffe',
                    nodeId: '3f66_9d98',
                    properties: {
                      activateType: 'ALL',
                      agreeAll: true,
                      actionerRules: [
                        {
                          type: 'target_label',
                          labelNames: '运管人员',
                          labels: '2160961384',
                          isEmpty: false,
                          actType: 'and',
                        },
                      ],
                      noneActionerAction: 'auto',
                      approvalType: 'MANUAL',
                    },
                    childNode: {
                      name: '抄送人',
                      isDefaultName: true,
                      type: 'notifier',
                      prevId: '3f66_9d98',
                      nodeId: '615f_ac9a',
                      properties: {
                        actionerRules: [
                          {
                            type: 'target_approval',
                            approvals: [
                              {
                                personalPhoto:
                                  'https://static.dingtalk.com/media/lQDPD3ZUnytKwQHNA03NAsWwgJFlXhPgqtsIPHQc3Q_ZAA_709_845.jpg_620x10000q90.jpg',
                                userName: '陈沛华',
                                workNo: '192345431937854811',
                                value: '192345431937854811',
                                name: '陈沛华',
                              },
                            ],
                          },
                          {
                            select: ['allStaff'],
                            range: { allStaff: null },
                            multi: 1,
                            type: 'target_select',
                            key: 'manual_615f_ac9a_906c_e3aa',
                          },
                        ],
                      },
                    },
                  },
                },
              },
            },
            {
              name: '默认条件',
              type: 'condition',
              prevId: '0678_0468',
              nodeId: '0335_0ba8',
              properties: { conditions: [[]] },
              isdefault: true,
            },
          ],
          properties: {},
        },
      },
    },
  },
}
