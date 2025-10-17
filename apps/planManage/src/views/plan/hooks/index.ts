import { deletePlanApi, getProcessNodeApi } from '@planManage/api/contract'
import { Record } from '@planManage/api/contract/types'
import { PlanTypeNode } from '@planManage/enums'
import {
  CompletionFormat,
  CompletionFormatTag,
  DelayReasonOptionsMap,
  ProcessTypeTag,
} from '@planManage/enums'
import { getProcessStatusTag } from '@planManage/hooks'
import { formatOverTime } from '@planManage/hooks'
import { useAppStore } from '@planManage/store'
import { useBaseStore } from '@planManage/store'
import cloneDeep from 'lodash-es/cloneDeep'

import { ref } from 'vue'

import { ElMessage } from 'element-plus'

const Base = useBaseStore()

export const useDeletePlan = (planType: PlanTypeNode, getList: () => void) => {
  // 删除弹窗
  const deleteDialogVisible = ref(false)
  // 删除的计划数据
  const deleteData = ref<Record>()
  // 删除loading
  const deleteLoading = ref(false)
  // 删除流程节点
  const templateList = ref<any[]>([])

  const appStore = useAppStore()
  const baseStore = useBaseStore()
  let _planType = planType

  // 删除计划
  const deletePlan = (row: Record, planType2?: any) => {
    deleteDialogVisible.value = true
    deleteData.value = row

    // 重置planType
    if (row.planType) {
      _planType = PlanTypeNode[row.planType as keyof typeof PlanTypeNode]
    }

    getProcessNode()
  }

  // 获取删除流程节点
  const getProcessNode = async () => {
    const res = await getProcessNodeApi({
      templateType: '3',
      systemId: appStore.systemId,
      subTemplateType: `3${_planType}4`,
    })

    // @ts-ignore
    res.info.forEach((item) => {
      if (item.nodeType === 7) {
        // @ts-ignore
        const user = baseStore.userMap[deleteData.value[item.applyKey]]
        item.handleInfos = [
          // @ts-ignore
          {
            avatar: user.key,
            id: user.value,
            nickname: user.label,
            rootDeptId: user.key1,
          },
        ]
      }
    })

    templateList.value = res.info as unknown as any[]
  }

  // 删除确认
  const deleteConfirm = async () => {
    if (!deleteData.value?.id) return

    try {
      deleteLoading.value = true
      const res = await deletePlanApi({
        dataId: deleteData.value?.id,
        nodeVos: templateList.value,
      })
      if (res.status) {
        deleteDialogVisible.value = false
        getList()
        ElMessage.success('删除成功')
      }
    } catch (error) {
      console.log(error)
    } finally {
      deleteLoading.value = false
    }
  }
  return {
    deleteDialogVisible,
    deleteData,
    deleteLoading,
    templateList,
    deletePlan,
    getProcessNode,
    deleteConfirm,
  }
}
const getOverTime = (row: Record) => {
  if (row.overdueMinute) {
    return formatOverTime(Number(row.overdueMinute) * 60)
  }
  return ''
}

// 年度节点名称
const getAnnualNodeName = (id: string) => {
  const nodeName = Base.parentNodeList.find(
    (item: any) => item.value === id
    // @ts-ignore
  )?.label
  return nodeName || '-'
}

export const exportPlanSetData = (_data: any[]) => {
  const data = cloneDeep(_data)
  data.forEach((item) => {
    if (item.modelId) {
      // 所属型号
      item.modelName = Base.modelListMap[item.modelId]
      // 责任部门
      if (item.responsibleDepartmentId) {
        item.responsibleDepartmentId =
          Base.deptListMap[item.responsibleDepartmentId]?.deptName
      }
      // 责任人
      if (item.responsiblePersonId) {
        item.responsiblePersonId =
          Base.userListAllMap[item.responsiblePersonId]?.nickname
      }
      // 创建人
      if (item.createdBy) {
        item.createdBy = Base.userListAllMap[item.createdBy]?.nickname
      }
      // 完成校对人
      if (item.completionApproveId) {
        item.applyInfoList =
          Base.userListAllMap[item.completionApproveId]?.nickname
      }
      // 计划状态
      if (item.status) {
        const overTime = getOverTime(item)
        item.status = `${CompletionFormatTag[item.status as keyof CompletionFormat].text} ${overTime}`
      }
      // 操作类型
      if (item.processType) {
        // @ts-ignore
        item.processType = ProcessTypeTag(item.processType).text
      }
      // 审批状态
      if (item.processStatus) {
        item.processStatus = getProcessStatusTag(item.processStatus).name
      }

      //  --------------------------------------- 年度计划新增的属性
      // 推迟原因分类
      if (item.delayType) {
        item.delayType = DelayReasonOptionsMap[item.delayType]
      }

      //  --------------------------------------- 月度计划新增的属性
      // 年度节点
      if (item.parentId) {
        item.parentId = getAnnualNodeName(item.parentId)
      }

      //  --------------------------------------- 宇航能力建设的属性
      // 计划标签
      if (item.planLabel) {
        item.planLabel = item.planLabel == '1' ? '考核' : '调度'
      }

      //  --------------------------------------- 部门级计划新增的属性
      // 计划标签
      if (item.planLevel) {
        item.planLevel = item.planLevel == '1' ? '公司级' : '部门级'
      }
    }
  })

  return data
}
