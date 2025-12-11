import { ref, shallowRef } from 'vue'

import { defineStore } from 'pinia'

interface Group {
  id?: string
  [key: string]: any
}

export const useInstructionManagementStore = defineStore(
  'instructionManagement',
  () => {
    // 状态
    const activeGroupId = ref('') // 当前选中的指令分组id
    const groupList = shallowRef<Group[]>([]) // 指令分组列表
    const idGroupMaps = shallowRef<Record<string, Group>>({}) // 指令分组映射表

    // 方法
    const setActiveGroupId = (value: string) => {
      activeGroupId.value = value
    }

    const setGroupList = (value: Group[]) => {
      groupList.value = value
      setIdGroupMaps(value)
    }

    const setIdGroupMaps = (value: Group[]) => {
      if (Array.isArray(value)) {
        const maps: Record<string, Group> = {}
        value.forEach((group) => {
          if (group.id) {
            maps[group.id] = group
          }
        })
        idGroupMaps.value = maps
      }
    }

    return {
      // 状态
      activeGroupId,
      groupList,
      idGroupMaps,
      // 方法
      setActiveGroupId,
      setGroupList,
      setIdGroupMaps,
    }
  }
)
