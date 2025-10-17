import { ProcessStatus } from '@planManage/enums'
import { useBaseStore } from '@planManage/store'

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

// 获取流程状态Tag组件参数
export const getProcessStatusTag = (
  status: number
): {
  name: string
  type: any
} => {
  switch (status) {
    case ProcessStatus.UN_START:
      return {
        name: '未开始',
        type: 'primary',
      }
    case ProcessStatus.IN_PROGRESS:
      return {
        name: '流程中',
        type: 'primary',
      }
    case ProcessStatus.REJECTED:
      return {
        name: '拒绝',
        type: 'danger',
      }
    case ProcessStatus.COMPLETED:
      return {
        name: '完成',
        type: 'success',
      }
    case ProcessStatus.REVOKED:
      return {
        name: '撤销',
        type: 'danger',
      }
    default:
      return {
        name: '--',
        type: 'info',
      }
  }
}

// 时间范围
export const shortcuts = [
  // 当前月 从一号开始
  {
    text: '当前月',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setDate(1)
      return [start, end]
    },
  },

  {
    text: '最近一个月',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 30)
      return [start, end]
    },
  },
  {
    text: '最近三个月',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 90)
      return [start, end]
    },
  },
  {
    text: '最近半年',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 180)
      return [start, end]
    },
  },
  {
    text: '最近一年',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 365)
      return [start, end]
    },
  },
]

// 获取自定义Tag类名
export const getCustomTagClass = (type: string): string => {
  switch (type) {
    case 'primary':
      return 'custom-tag-primary'

    case 'success':
      return 'custom-tag-success'

    case 'warning':
      return 'custom-tag-warning'

    case 'danger':
      return 'custom-tag-danger'

    default:
      return 'custom-tag-primary'
  }
}

// 格式化超时时间显示
export const formatOverTime = (seconds: number): string => {
  const days = Math.floor(seconds / (24 * 3600))
  const hours = Math.floor((seconds % (24 * 3600)) / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)

  // if (days > 0) {
  //   return `${days}天${hours.toString().padStart(2, '0')}时${minutes.toString().padStart(2, '0')}分`
  // } else {
  //   return `${hours.toString().padStart(2, '0')}时${minutes.toString().padStart(2, '0')}分`
  // }
  if (days > 0) {
    return `${days}天`
  } else {
    return `${hours.toString().padStart(2, '0')}时`
  }
}
