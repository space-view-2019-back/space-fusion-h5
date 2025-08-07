// 通过用户IDs 获取Tag组件参数
import { useWorkingHours } from '@/store/modules/workingHours'

const Base = useWorkingHours()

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

  if (typeof ownerIds === 'string' && !ownerIds.includes('[')) {
    if (Base.userNicknameMap[ownerIds]) {
      return [
        {
          name: Base.userNicknameMap[ownerIds],
          type: 'primary',
          isOnLine: '1',
          id: ownerIds,
        },
      ]
    }

    if (Base.userListAllMap[ownerIds]) {
      return [
        {
          name: Base.userListAllMap[ownerIds].nickname,
          type: 'warning',
          isOnLine: '2',
          id: ownerIds,
        },
      ]
    }

    return [
      {
        name: '--',
        type: 'info',
        isOnLine: '0',
        id: ownerIds,
      },
    ]
  }

  return []
}
