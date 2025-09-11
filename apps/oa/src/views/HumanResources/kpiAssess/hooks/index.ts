import { useKpiIndStore } from '@oa/store/modules/kpiInd'

const KpiInd = useKpiIndStore()

// 通过用户IDs 获取Tag组件参数
export const getTagUserList = (ownerIds: any) => {
  if (Array.isArray(ownerIds)) {
    return ownerIds.map((id: string) => {
      if (KpiInd.userNicknameMap[id]) {
        return {
          name: KpiInd.userNicknameMap[id],
          type: 'primary',
          isOnLine: '1',
        }
      }

      if (KpiInd.userListAllMap[id]) {
        return {
          name: KpiInd.userListAllMap[id].nickname,
          type: 'warning',
          isOnLine: '2',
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
      if (KpiInd.userNicknameMap[id]) {
        return {
          name: KpiInd.userNicknameMap[id],
          type: 'primary',
          isOnLine: '1',
          id,
        }
      }

      if (KpiInd.userListAllMap[id]) {
        return {
          name: KpiInd.userListAllMap[id].nickname,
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
