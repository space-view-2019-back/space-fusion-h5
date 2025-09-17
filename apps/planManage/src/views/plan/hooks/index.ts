import { deletePlanApi, getProcessNodeApi } from '@planManage/api/contract'
import { Record } from '@planManage/api/contract/types'
import { PlanTypeNode } from '@planManage/enums'
import { useAppStore } from '@planManage/store'
import { useBaseStore } from '@planManage/store'

import { ref } from 'vue'

import { ElMessage } from 'element-plus'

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
