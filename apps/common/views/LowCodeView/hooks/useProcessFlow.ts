import { cloneDeep } from 'lodash-es'

import { computed, ref } from 'vue'

import lowCodeAPI from '../../../api/low-code'
import { useLowCode } from '../../../store/modules/lowCode'
import { FormOperationPermissionEnum } from '../../lowCodeProcess/config'
import { LogicOperatorEnum, ProcessTypeEnum } from '../config'
import { processToData } from './index'

/**
 * 流程管理 Hook
 * 负责流程数据的处理、节点权限控制等
 */
export function useProcessFlow(form: any, currentNodeId: any) {
  const lowCodeStore = useLowCode()
  const _processJson = ref<any>({})
  const userItemMap = ref<{ [key: string]: any[] }>({})

  /**
   * 设置用户节点映射
   */
  const setUserItemMap = () => {
    userItemMap.value = {}
    const deepNodeData = (data: any) => {
      if (!data) return

      if (data.userItem) {
        userItemMap.value[data.nodeId] = data.userItem
      }

      if (data.childNode) {
        deepNodeData(data.childNode)
      }
    }

    deepNodeData(_processJson.value)
  }

  /**
   * 检查路由节点条件
   */
  const checkRouteNode = (data: any[][], currentFormData: any): boolean => {
    return data.some((item: any) => {
      if (Array.isArray(item)) {
        return item.every((i: any) => {
          switch (i.logic) {
            case LogicOperatorEnum.eq:
              return currentFormData[i.key] == i.value
            case LogicOperatorEnum.ge:
              return currentFormData[i.key] >= i.value
            case LogicOperatorEnum.lt:
              return currentFormData[i.key] < i.value
            case LogicOperatorEnum.le:
              return currentFormData[i.key] <= i.value
            case LogicOperatorEnum.gt:
              return currentFormData[i.key] > i.value
            default:
              return false
          }
        })
      }
      return false
    })
  }

  /**
   * 获取用户ID列表
   */
  const getUserID = (data: any[]) => {
    if (
      !Array.isArray(data) ||
      (Array.isArray(data) &&
        !data.filter((item: any) => item?.value || item?.userId || item?.id)
          .length)
    ) {
      return []
    }
    return data
      .map((item: any) => item?.value || item?.userId || item?.id)
      .filter((i) => i)
  }

  /**
   * 数据转用户项
   */
  const dataToUserItem = (data: any) => {
    if (!userItemMap.value[data.nodeId]) {
      if (data.value) {
        return data.value.map((item: any) => lowCodeStore.userMap[item])
      }
      return []
    }

    if (userItemMap.value[data.nodeId]) {
      return userItemMap.value[data.nodeId]
    }

    return []
  }

  /**
   * 获取节点值
   */
  const getValue = (data: any) => {
    if (userItemMap.value[data.nodeId]) {
      return getUserID(userItemMap.value[data.nodeId]) || []
    }
    return data.value || []
  }

  /**
   * 更新流程JSON数据
   */
  const updateProcessJson = () => {
    if (!lowCodeStore.processDetail?.processJson) {
      return
    }

    const currentFormData = form.value

    setUserItemMap()

    const processData = cloneDeep(lowCodeStore.processDetail.processJson)

    const deepData = (data: any, newData: any): any => {
      if (!data) {
        return
      }

      // 处理非路由节点
      if (data && data.type != 'route') {
        Object.assign(newData, {
          ...data,
          userItem: dataToUserItem(data),
          value: getValue(data),
          childNode: data.childNode ? {} : null,
        })
      }

      // 处理路由节点
      if (data.type == 'route') {
        let flag = false

        data.conditionNodes.forEach((cItem: any) => {
          if (Array.isArray(cItem.properties.conditions)) {
            if (checkRouteNode(cItem.properties.conditions, currentFormData)) {
              flag = true
              Object.assign(newData, {
                ...cItem.childNode,
                route: data,
                routeNode: cItem,
                childNode: cItem.childNode.childNode ? {} : null,
              })

              if (cItem.childNode.childNode) {
                deepData(cItem.childNode.childNode, newData.childNode)
              }
            }

            if (!flag && cItem.isdefault) {
              Object.assign(newData, {
                ...cItem.childNode,
                route: data,
                routeNode: cItem,
                childNode: cItem.childNode.childNode ? {} : null,
              })

              if (cItem.childNode.childNode) {
                deepData(cItem.childNode.childNode, newData.childNode)
              }
            }
          }
        })

        return newData
      }

      // 处理子节点
      if (data.childNode && data.childNode.type) {
        if (data.childNode.type == 'route') {
          let flag = false
          let condition = ''

          data.childNode.conditionNodes.forEach((cItem: any) => {
            if (Array.isArray(cItem.properties.conditions)) {
              let __condition = cItem.properties.conditions
                .flat()
                .map((item: any) => {
                  if (item.type == 'select') {
                    return `${item.label} + ${item.logic} ${item.options.find((option: any) => option.value == item.value)?.label}(${item.value}): ${currentFormData[item.key]}`
                  }
                  return `${item.label} + ${item.logic} ${item.value}: ${currentFormData[item.key]}`
                })
                .join(' && ')

              if (__condition) {
                condition = __condition
              }

              if (
                checkRouteNode(cItem.properties.conditions, currentFormData) &&
                cItem.properties.conditions.flat().length
              ) {
                flag = true
                Object.assign(newData, {
                  ...newData,
                  userItem: dataToUserItem(data),
                  value: getValue(data),
                  childNode: {
                    ...cItem.childNode,
                    route: data.childNode,
                    routeNode: cItem,
                    condition,
                    childNode:
                      data.childNode.childNode || cItem.childNode.childNode
                        ? {}
                        : null,
                  },
                })

                let deepNode: any = null

                if (cItem.childNode.childNode) {
                  deepNode = deepData(
                    cItem.childNode.childNode,
                    newData.childNode.childNode
                  )
                }

                if (data.childNode) {
                  if (deepNode) {
                    Object.assign(deepNode, {
                      ...deepNode,
                      childNode: {},
                    })
                    deepData(data.childNode.childNode, deepNode.childNode)
                  } else {
                    deepData(
                      data.childNode.childNode,
                      newData.childNode.childNode
                    )
                  }
                }
              }

              if (!flag && cItem.isdefault) {
                Object.assign(newData, {
                  ...newData,
                  userItem: dataToUserItem(data),
                  value: getValue(data),
                  childNode: {
                    ...cItem.childNode,
                    route: data.childNode,
                    routeNode: cItem,
                    condition,
                    childNode:
                      data.childNode.childNode || cItem.childNode.childNode
                        ? {}
                        : null,
                  },
                })

                if (data.childNode) {
                  deepData(
                    data.childNode.childNode,
                    newData.childNode.childNode
                  )
                }
              }
            }
          })
        } else if (data.childNode) {
          deepData(data.childNode, newData.childNode)
        }
      }
    }

    _processJson.value = {
      childNode: {},
    }

    deepData(processData, _processJson.value.childNode)
    // 如果是嵌入表单，则需要将审批人全部设置为 配置的复核人员和批准人员
    console.log(
      lowCodeStore.embedFormDetail.targetFormId,
      '----lowCodeStore.embedFormDetail'
    )

    if (lowCodeStore.embedFormDetail?.targetFormId) {
      setApprovalUser(_processJson.value.childNode)
    }
    _processJson.value = _processJson.value.childNode

    userItemMap.value = {}
  }

  /**
   * 设置审批人
   */
  const setApprovalUser = (data: any) => {
    if (!data) return

    let cunt = 0
    const deepData = (oldData: any) => {
      if (!oldData) return
      if (oldData.type == 'approver') {
        if (Array.isArray(lowCodeStore.embedFormDetail?.reviewUserIdList)) {
          oldData.userItem = lowCodeStore.embedFormDetail?.reviewUserIdList.map(
            (item: any) => lowCodeStore.userMap[item]
          )

          oldData.value = lowCodeStore.embedFormDetail?.reviewUserIdList
        } else if (lowCodeStore.embedFormDetail?.reviewUserIdList) {
          oldData.userItem = [
            lowCodeStore.userMap[
              lowCodeStore.embedFormDetail?.reviewUserIdList
            ],
          ]

          oldData.value = lowCodeStore.embedFormDetail?.reviewUserIdList
        }

        cunt += 1
        oldData.name = cunt == 1 ? '复核人员' : '批准人员'
      }

      if (oldData.childNode) {
        deepData(oldData.childNode)
      } else if (oldData.type == 'approval') {
        if (Array.isArray(lowCodeStore.embedFormDetail?.approvalUserIdList)) {
          oldData.userItem =
            lowCodeStore.embedFormDetail?.approvalUserIdList.map(
              (item: any) => lowCodeStore.userMap[item]
            )

          oldData.value = lowCodeStore.embedFormDetail?.approvalUserIdList
        } else if (lowCodeStore.embedFormDetail?.approvalUserIdList) {
          oldData.userItem = [
            lowCodeStore.userMap[
              lowCodeStore.embedFormDetail?.approvalUserIdList
            ],
          ]

          oldData.value = lowCodeStore.embedFormDetail?.approvalUserIdList
        }
      }
    }

    deepData(data)
  }

  /**
   * 获取当前节点权限配置
   */
  const currentNode = computed(() => {
    if (currentNodeId.value) {
      const result = processToData(_processJson.value, 'permission')
      const targetNode = result.find(
        (item: any) => item.nodeId === currentNodeId.value
      )
      if (targetNode) {
        return targetNode.formEditPermPropertiesList
      }
    }

    return (
      lowCodeStore.processDetail?.processJson?.formEditPermPropertiesList || []
    )
  })

  /**
   * 判断是否只有开始节点
   */
  const isonlyStart = computed(() => {
    return (
      _processJson.value?.type == ProcessTypeEnum.START &&
      !_processJson.value?.childNode
    )
  })

  /**
   * 控制项是否显示
   */
  const isShowControl = (row: any) => {
    const currentItem = currentNode.value.find(
      (i: any) => i.fieldName === row.fieldName && i.tableName === row.tableName
    )

    if (currentItem) {
      return currentItem.type !== FormOperationPermissionEnum.HIDDEN
    }

    return true
  }

  /**
   * 判断表单项是否禁用
   */
  const FormItemIsDisable = (row: any) => {
    const currentItem = currentNode.value.find(
      (i: any) =>
        i.fieldName === (row.fieldName || row.field) &&
        i.tableName === row.tableName
    )

    if (currentItem) {
      return currentItem.type == FormOperationPermissionEnum.READONLY
    }
    return false
  }

  /**
   * 判断是否显示标题
   */
  const isShowTitle = (row: any) => {
    if (row.type == 'title') {
      return isShowControl(row)
    }
    return false
  }

  /**
   * 判断是否显示表单项
   */
  const isShowFormItem = (row: any) => {
    if (row.type == 'title') {
      return false
    }
    if (row.controlType == 'TABLE') {
      return false
    }
    return isShowControl(row)
  }

  /**
   * 判断是否显示表格
   */
  const isShowTable = (row: any) => {
    if (row.controlType == 'TABLE') {
      const result = row.tableConfig.controls.some((item: any) => {
        return isShowControl({ ...item, tableName: row.tableConfig.tableName })
      })
      return result
    }

    if (row.controlType == 'CUSTOM_TABLE') {
      const result = row.controlConfig.subTableComponents.some((item: any) => {
        return isShowControl({ ...item, tableName: row.tableConfig.tableName })
      })
      return result
    }

    return false
  }

  /**
   * 获取流程详情
   */
  const getApproval = async (currentRowId: string) => {
    const res = await lowCodeAPI.getProcessDetailByDataIdV2(currentRowId, 'row')
    if (res.status) {
      currentNodeId.value = res.info.designNodeId
    }
  }

  return {
    _processJson,
    currentNode,
    isonlyStart,
    updateProcessJson,
    isShowControl,
    FormItemIsDisable,
    isShowTitle,
    isShowFormItem,
    isShowTable,
    getApproval,
  }
}
