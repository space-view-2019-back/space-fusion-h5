// import {
//   getUserList,
//   getUserGroupListApi,
//   getUserDeptMappingApi,
//   getDeptGroupListApi,
// } from "@/api/user/index"
import {
  getModelNameSelectApi,
  getNodeMappingYearApi,
  getSelectOptionsApi,
} from '@/api/model/index'
import { ApplyInfoList } from '@/api/model/types'
import {
  getNodeNameSelectAllApi,
  getYearNameSelectAllApi,
  getYearNodeSelectAllApi,
} from '@/api/year/index'
import { useBaseData } from '@/store/modules/base'
import { useBaseStore } from '@/store/modules/baseManage'

const Base = useBaseStore()

// 通过用户IDs 获取Tag组件参数
export const getTagUserList = (ownerIds: any) => {
  if (Array.isArray(ownerIds)) {
    return ownerIds.map((id: string) => {
      if (Base.userNicknameMap[id]) {
        return {
          name: Base.userNicknameMap[id],
          type: 'primary',
          isOnLine: '1',
          id,
        }
      }

      if (Base.userListAllMap[id]) {
        return {
          name: Base.userListAllMap[id].nickname,
          type: 'warning',
          isOnLine: '2',
          id,
        }
      }
      return {
        name: '--',
        type: 'info',
        isOnLine: '0',
        id,
      }
    })
  }
  if (typeof ownerIds === 'string' && ownerIds.includes(']')) {
    return JSON.parse(ownerIds).map((id: string) => {
      if (Base.userNicknameMap[id]) {
        return {
          name: Base.userNicknameMap[id],
          type: 'primary',
          isOnLine: '1',
          id,
        }
      }

      if (Base.userListAllMap[id]) {
        return {
          name: Base.userListAllMap[id].nickname,
          type: 'warning',
          isOnLine: '2',
          id,
        }
      }
      return {
        name: '-',
        type: 'info',
        isOnLine: '0',
        id,
      }
    })
  }

  return []
}

export const init = () => {
  // getUserInfo()
  getUserGroupList()
  getUserDeptMapping()
  useGetUserList()
  useGetSelectOptions()
  getNodeNameSelectAll()
}

let options: any = null
const getOptions = () => {
  if (!options) {
    options = useBaseData()
    return options
  }
  return options
}

/**
 * 获取用户分组
 */
export const getUserGroupList = async () => {
  // const { addOptions } = getOptions()
  // const res = await getUserGroupListApi()
  // addOptions("userGroupList", res.info)
}

/**
 * 获取用户部门映射
 */
export const getUserDeptMapping = async () => {
  // const { addOptions } = getOptions()
  // const res = await getUserDeptMappingApi()
  // addOptions("userDeptMapping", res.info)
}

/**
 * 获取所有手机号码
 */
export const useGetUserList = async () => {
  //   const { addOptions } = getOptions()
  //   const res = await getUserList()
  //   if (res.success) {
  //     const userList = Object.keys(res.info).map((key) => {
  //       return { label: res.info[key], value: key }
  //     })
  //     addOptions("userList", userList)
  //   }
}

/**
 * select获取校审数据
 */
// export const getApplyInfoList = (data: { [key: string]: string[] }) => {
//   const applyInfoList: ApplyInfoList[] = []
//   if (!Object.keys(data).length) {
//     return applyInfoList
//   }
//   try {
//     Object.keys(data).map((key) => {
//       data[key].map((item: string) => {
//         applyInfoList.push({
//           applyStatus: Number(key.split("_")[0]),
//           operateType: Number(key.split("_")[1]),
//           userId: item,
//         })
//       })
//     })
//   } catch (error) {
//     console.log(error)
//     return []
//   }

//   return applyInfoList
// }

/**
 * 级联选择器获取校审数据
 */
export const getApplyInfoList = (data: { [key: string]: [string[]] }) => {
  const applyInfoList: ApplyInfoList[] = []
  if (!Object.keys(data).length) {
    return applyInfoList
  }
  try {
    Object.keys(data).map((key) => {
      data[key].map((item: string[]) => {
        if (Array.isArray(item)) {
          const userId = item.pop()
          if (userId?.length === 19) {
            applyInfoList.push({
              applyStatus: Number(key.split('_')[0]),
              operateType: Number(key.split('_')[1]),
              userId,
            })
          }
        }
      })
    })
  } catch (error) {
    console.log(error)
    return []
  }

  return applyInfoList
}

export const getAsyncApplyInfoList = (data: { [key: string]: string[] }) => {
  const { options } = getOptions()

  const applyInfoList: { [key: string]: [string[]] } = {}
  Object.keys(data).forEach((key: string) => {
    data[key].forEach((userId: string) => {
      //@ts-ignore
      if (!applyInfoList[key]) {
        //@ts-ignore
        applyInfoList[key] = [[...options.userDeptMapping[userId], userId]]
      } else {
        //@ts-ignore
        applyInfoList[key].push([...options.userDeptMapping[userId], userId])
      }
    })
  })
  return applyInfoList
}

/**
 * 获取选择框数据
 */
export const useGetSelectOptions = async () => {
  const { addOptions } = getOptions()

  const getData = async () => {
    const query = {
      typeList: [2, 1, 7, 8, 6, 5, 10, 3, 9, 12, 13, 14, 15, 16, 17, 4],
    }
    const res = await getSelectOptionsApi(query)
    if (res.success) {
      const {
        1: examineStatus,
        2: areaOptions,
        3: doneMethods,
        4: devTypes,
        5: devStages,
        6: modalFlagStatus,
        7: modalStatus,
        8: modalTypes,
        9: operateTypes,
        10: logicalTypes,
        12: departmentAll,
        13: storageInfos,
        14: proTypes,
        15: inheritSources,
        16: systemGroups,
        17: delayOptions,
      } = res.info
      addOptions('areaOptions', areaOptions) // 领域
      addOptions('modalStatus', modalStatus) // 型号状态
      addOptions('modalTypes', modalTypes) // 型号状态
      addOptions('modalFlagStatus', modalFlagStatus) // 型号立项状态
      addOptions('devStages', devStages) // 研制阶段
      addOptions('devTypes', devTypes) //  研制类型
      addOptions('logicalTypes', logicalTypes) // 逻辑类型
      addOptions('examineStatus', examineStatus) // 审核状态
      addOptions('doneMethods', doneMethods) // 完成方式
      addOptions('operateTypes', operateTypes) // 操作类型
      // addOptions("departmentAll", departmentAll) // 部门
      addOptions('storageInfos', storageInfos) // 库房类型
      addOptions('proTypes', proTypes) // 产品类型
      addOptions('inheritSources', inheritSources) // 继承类型
      addOptions('systemGroups', systemGroups) // 系统组
      addOptions('delayOptions', delayOptions) // 延迟原因类型
    }
  }

  // 获取型号下拉列表
  const getModelNameSelect = async () => {
    const res = await getModelNameSelectApi()
    if (res.success) {
      addOptions('modelNameSelect', res.info)
    }
  }

  // 获取年度计划下拉列表
  const getYearNodeSelectAll = async () => {
    const res = await getYearNodeSelectAllApi()
    if (res.success) {
      const yearNodeAll: { label: string; value: string }[] = []
      Object.keys(res.info).forEach((key: string) => {
        yearNodeAll.push({ label: key, value: res.info[key] })
      })
      addOptions('yearNodeSelectAll', yearNodeAll)
    }
  }
  //
  // 获取年度计划下拉列表
  const getYearNameSelectAll = async () => {
    const res = await getYearNameSelectAllApi()
    if (res.success) {
      const yearNodeAll: { label: string; value: string }[] = []
      Object.keys(res.info).forEach((key: string) => {
        yearNodeAll.push({ label: key, value: res.info[key] })
      })
      addOptions('yearNameSelectAll', yearNodeAll)
    }
  }

  /**
   * 年度计划映射关系
   */
  const getNodeMappingYear = async () => {
    const res = await getNodeMappingYearApi()
    if (res.success) {
      const yearNodeAll: { label: string; value: string }[] = []
      Object.keys(res.info).forEach((key: string) => {
        yearNodeAll.push({ label: res.info[key], value: key })
      })
      addOptions('NodeMappingYear', yearNodeAll)
    }
  }

  /**
   * 获取部门组
   */
  const getDeptGroupList = async () => {
    // const res = await getDeptGroupListApi()
    // if (res.success) {
    //   addOptions("departmentAll", res.info)
    // }
  }

  getData()
  getDeptGroupList()
  getModelNameSelect()
  getYearNodeSelectAll()
  getYearNameSelectAll()
  getNodeMappingYear()
}

/**
 * 获取研制类型
 */
export const getDevType = (devType: number | string) => {
  const { options } = getOptions()
  return options.devTypes.find((item: any) => item.value == String(devType))
    ?.label
}

/**
 * 获取延迟原因
 */
export const getDelayReason = (delayReason: number | string) => {
  const { options } = getOptions()
  return options.delayOptions.find(
    (item: any) => item.value == String(delayReason)
  )?.label
}

/**
 * 获取系统组
 */
export const getSystemGroup = (systemGroup: number | string) => {
  const { options } = getOptions()
  return options.systemGroups.find(
    (item: any) => item.value == String(systemGroup)
  )?.label
}

/**
 * 继承类型
 */
export const getInheritSource = (inheritSource: number | string) => {
  const { options } = getOptions()
  return options.inheritSources.find(
    (item: any) => item.value == String(inheritSource)
  )?.label
}

/**
 * 产品类型
 */
export const getProType = (storageInfo: number | string) => {
  const { options } = getOptions()
  return options.proTypes.find((item: any) => item.value == String(storageInfo))
    ?.label
}

/**
 * 库房类型
 */
export const getStorageInfo = (storageInfo: number | string) => {
  const { options } = getOptions()
  return options.storageInfos.find(
    (item: any) => item.value == String(storageInfo)
  )?.label
}

/**
 * 获取年度计划名称
 */
export const getYearName = (yearNodeId: number | string) => {
  const { options } = getOptions()
  return options.yearNameSelectAll.find(
    (item: any) => item.value == String(yearNodeId)
  )?.label
}

/**
 * 获取年度计划名称
 */
export const getYearNodeName = (yearNodeId: number | string) => {
  const { options } = getOptions()
  return options.yearNodeSelectAll.find(
    (item: any) => item.value == String(yearNodeId)
  )?.label
}

/**
 * 获取型号名称
 */
export const getModelName = (modelId: string) => {
  const { options } = getOptions()
  return options.modelNameSelect.find(
    (item: any) => item.value == String(modelId)
  )?.label
}

/**
 * 型号状态
 */
export const getModalStatus = (status: number | string) => {
  const { options } = getOptions()
  return options.modalStatus.find((item: any) => item.value == String(status))
    ?.label
}

/**
 * 里程碑下拉列表-全部
 */
export const getNodeNameSelectAll = async () => {
  const res = await getNodeNameSelectAllApi()
  const { addOptions } = getOptions()
  if (res.success) {
    const nodeNameAll: { label: string; value: string }[] = []
    Object.keys(res.info).forEach((key: string) => {
      nodeNameAll.push({ label: key, value: res.info[key] })
    })
    addOptions('nodeNameAll', nodeNameAll) // 操作类型
  }
}

/**
 * 获取部门
 */
export const getDepartment = (department: number | string) => {
  const { options } = getOptions()
  return options.departmentAll.find(
    (item: any) => item.value == String(department)
  )?.label
}

/**
 * 获取校审状态
 */
export const getApplyStatus = (
  status: number | string,
  type?: 'status' | 'operate'
) => {
  const { options } = getOptions()
  const label = options.examineStatus.find(
    (item: any) => item.value == String(status)
  )?.label
  const statusList = ['校对', '审批']
  if (label && type != 'operate') {
    return statusList.includes(label) ? label + '中' : label
  }
  return label
}

/**
 * 获取逻辑类型
 */
export const getLogicalTypes = (type: number | string | boolean) => {
  const { options } = getOptions()
  return options.logicalTypes.find((item: any) => item.value == String(type))
    ?.label
}

/**
 * 获取操作类型
 */
export const getOperateTypes = (type: number | string | boolean) => {
  const { options } = getOptions()
  return options.operateTypes.find((item: any) => item.value == String(type))
    ?.label
}

/**
 * 获取完成方式
 */
export const getCompleteType = (type: number | string | boolean) => {
  const { options } = getOptions()
  return options.doneMethods.find((item: any) => item.value == String(type))
    ?.label
}

/**
 * 获取研制阶段
 */
export const getDevStages = (type: number | string | boolean) => {
  const { options } = getOptions()
  return options.devStages.find((item: any) => item.value == String(type))
    ?.label
}

/**
 * 获取领域名称
 */
export const getAreaName = (area: number) => {
  const { options } = getOptions()
  return options.areaOptions.find((item: any) => item.value == String(area))
    ?.label
}

/**
 * 获取用户名称
 */
export const getUserName = (userId: number | string) => {
  const { options } = getOptions()
  return options.userList.find((item: any) => item.value == String(userId))
    ?.label
}

/**
 * 获取用户名称列表
 */
export const getUserNames = async (userIds: string[]) => {
  if (!Array.isArray(userIds)) {
    return []
  }
  const { options } = getOptions()
  return userIds.map((ids: string) => {
    return options.userList.find((item: any) => item.value == String(ids))
      ?.label
  })
}

/**
 *根据里程碑计划 获取型号代号  : 型号-里程碑-合同
 */
export const getProjectName = (projectId: number | string) => {
  const { options } = getOptions()
  return options.nodeNameAll
    .find((item: any) => item.value == String(projectId))
    ?.label.split('@@')[0]
}

/**
 * 根据里程碑计划获取合同计划
 */
export const getPlanName = (projectId: number) => {
  const { options } = getOptions()
  return options.nodeNameAll
    .find((item: any) => item.value == String(projectId))
    ?.label.split('@@')[2]
}

/**
 * 根据年度计划获取里 型号-里程碑-合同
 */
export const getMilestoneNodeName = (projectId: number) => {
  const { options } = getOptions()
  const data = options.NodeMappingYear.find(
    (item: any) => item.value == String(projectId)
  )
  if (data) {
    return data?.label.split('@@')
  }
  return []
}

/**
 * 获取里程碑计划
 */
export const getMilestoneName = (projectId: number) => {
  const { options } = getOptions()
  return options.nodeNameAll
    .find((item: any) => item.value == String(projectId))
    ?.label.split('@@')[1]
}

/**
 * 导入模板用户信息
 */
export const getUserNameList = (str: string) => {
  if (!str) {
    return []
  }
  if (str.includes(',')) {
    return str.split(',')
  }
  return [str]
}

/**
 * 传递子计划获取父计划id
 */
export const getSelectedOptions = (value: string, data?: any[]): string[] => {
  const selectedOptions: string[] = []
  let arr: any = data

  // 默认获取用户id
  if (!arr) {
    const { options } = getOptions()
    arr = options.userGroupList
    if (!arr) {
      return []
    }
  }

  function fun(options: any[], targetValue: string): boolean {
    for (const option of options) {
      if (option.value === targetValue) {
        selectedOptions.push(option.value)
        return true
      }
      if (option.children && fun(option.children, targetValue)) {
        selectedOptions.unshift(option.value)
        return true
      }
    }
    return false
  }

  fun(arr, value)

  return selectedOptions
}
