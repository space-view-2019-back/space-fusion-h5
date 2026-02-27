import { computed, ref } from 'vue'

import { defineStore } from 'pinia'

import { getUUID } from '@monorepo/utils'

import {
  HolidayEnum,
  ProcessInfo,
  QueryParams,
  SaveOrUpdateResult,
} from '@/api/process/types'
import { Record as FlowRecord } from '@/api/processExamine/types'
import { store } from '@/store'
import EventBus from '@/utils/eventbus'
import { Card } from '@/views/flow/hooks'

type UserMap = Record<
  string,
  {
    label: string
    value: string
    techGroup: string
    ids: string[]
  }
>

export const useWorkFlowStore = defineStore('workflow', () => {
  // State
  const randomKey = ref('')
  const statusInfo = ref<string>('')
  const perspectiveMode = ref(true)
  const defaultConfig = ref<SaveOrUpdateResult | null>(null)
  const defaultChildConfig = ref<SaveOrUpdateResult | null>(null)
  const currentFlow = ref<'flowMainData' | 'flowChildData' | 'FlowNodeData'>(
    'flowMainData'
  )
  const gotoFlowInfo = ref<FlowRecord>()
  const currentNode = ref<Card | null>(null)
  const currentJoinNodeId = ref('')
  const currentJoinNodeIds = ref<Array<string>>([])
  const flowMainData = ref<any>([])
  const flowChildData = ref<any>([])
  const endTime = ref('')
  const endTimeChild = ref('')
  const processInfo = ref<ProcessInfo | null>(null)
  const childProcessInfo = ref<ProcessInfo | null>(null)
  const unWageMaps = ref<null | Record<
    string,
    HolidayEnum.Holiday | HolidayEnum.Weekend
  >>(null)
  const positionList = ref<OptionType[]>([])
  const userGroupList = ref<OptionType[]>([])
  const systemGroupList = ref<OptionType[]>([])
  const styleList = ref<OptionType[]>([])
  const roleList = ref<OptionType[]>([])
  const nodeDelayList = ref<OptionType[]>([])
  const userList = ref<OptionType[]>([])
  const isDrawerOpen = ref(false)
  const currentDrawerDataId = ref('')
  const userIdInfoMaps = ref<UserMap>({})
  const searchParams = ref<QueryParams>({
    style: null,
    techGroup: null,
    name: null,
    status: null,
  })

  // Getters
  const isJoinNodeWatchOnly = computed(() => {
    return currentFlow.value === 'FlowNodeData' && !defaultChildConfig.value
  })

  const getFlowData = computed(() => {
    if (currentFlow.value === 'flowMainData') {
      return flowMainData.value || []
    } else {
      return flowChildData.value || []
    }
  })

  const getFlowName = computed(() => {
    if (currentFlow.value === 'flowMainData') {
      return defaultConfig.value?.name || ''
    } else {
      return `${defaultConfig.value?.name || ''} / ${defaultChildConfig.value?.name}`
    }
  })

  const getConfig = computed(() => {
    if (currentFlow.value === 'flowMainData') {
      return defaultConfig.value!
    } else {
      return defaultChildConfig.value!
    }
  })

  const getProcessInfo = computed(() => {
    if (currentFlow.value === 'flowMainData') {
      return processInfo.value
    } else {
      return childProcessInfo.value
    }
  })

  // Actions
  const setRandomKey = (value?: string) => {
    randomKey.value = value || getUUID()
  }

  const setStatusInfo = (value: string) => {
    statusInfo.value = value
  }

  const setCurrentFlow = (
    value: 'flowMainData' | 'flowChildData' | 'FlowNodeData'
  ) => {
    currentFlow.value = value
  }

  const setInitState = () => {
    if (currentFlow.value === 'flowMainData') {
      isDrawerOpen.value = false
      currentDrawerDataId.value = ''
      perspectiveMode.value = true
      defaultConfig.value = null
      flowMainData.value = []
      endTime.value = ''
    } else {
      isDrawerOpen.value = false
      currentDrawerDataId.value = ''
      defaultChildConfig.value = null
      flowChildData.value = []
      endTimeChild.value = ''
    }
  }

  const setPerspectiveMode = (value: boolean) => {
    perspectiveMode.value = value
  }

  const setDefaultConfig = (value: SaveOrUpdateResult | null) => {
    if (currentFlow.value === 'flowMainData') {
      defaultConfig.value = value
    } else {
      defaultChildConfig.value = value
    }
  }

  const setGotoFlowInfo = (value: FlowRecord) => {
    gotoFlowInfo.value = value
  }

  const setCurrentNode = (card: Card | null) => {
    currentNode.value = card
  }

  const setCurrentJoinNodeId = (value: string) => {
    currentJoinNodeId.value = value
  }

  const setCurrentJoinNodeIds = (value: string[]) => {
    currentJoinNodeIds.value = value
  }

  const setFlowMainData = (value: any, isInitSort: boolean = true) => {
    setRandomKey()
    if (currentFlow.value === 'flowMainData') {
      flowMainData.value = value
    } else {
      flowChildData.value = value
    }
    // 重新初始化拖拽事件
    isInitSort && EventBus.$emit('initSortable')
  }

  const setProcessInfo = (value: ProcessInfo) => {
    if (currentFlow.value === 'flowMainData') {
      processInfo.value = value
      // 如果流程结束时间有值，则更新默认配置的结束时间
      if (defaultConfig.value) {
        defaultConfig.value.endTime =
          value?.processEndTime || defaultConfig.value.endTime
        defaultConfig.value.updateTime =
          value?.processUpdateTime || defaultConfig.value.updateTime
      }
    } else {
      childProcessInfo.value = value
      // 如果流程结束时间有值，则更新默认配置的结束时间
      if (defaultChildConfig.value) {
        defaultChildConfig.value.endTime =
          value?.processEndTime || defaultChildConfig.value.endTime
        defaultChildConfig.value.updateTime =
          value?.processUpdateTime || defaultChildConfig.value.updateTime
      }
    }
  }

  const setEndTime = (value: string) => {
    if (currentFlow.value === 'flowMainData') {
      endTime.value = value
    } else {
      endTimeChild.value = value
    }
  }

  const setUnWageList = (
    value: null | Record<string, HolidayEnum.Holiday | HolidayEnum.Weekend>
  ) => {
    unWageMaps.value = value
  }

  const setPositionList = (value: OptionType[]) => {
    positionList.value = value
  }

  const setUserGroupList = (value: OptionType[]) => {
    userGroupList.value = value
  }

  const setSystemGroupList = (value: OptionType[]) => {
    systemGroupList.value = value
  }

  const setStyleList = (value: OptionType[]) => {
    styleList.value = value
  }

  const setRoleList = (value: OptionType[]) => {
    roleList.value = value
  }

  const setNodeDelayList = (value: OptionType[]) => {
    nodeDelayList.value = value
  }

  const setUserList = (value: OptionType[]) => {
    userList.value = value
  }

  const setDrawerOpen = (value: boolean) => {
    isDrawerOpen.value = value
    if (!value) {
      currentDrawerDataId.value = ''
    }
  }

  const setCurrentDrawerDataId = (value: string) => {
    currentDrawerDataId.value = value
  }

  const setUserIdInfoMaps = (value: UserMap) => {
    userIdInfoMaps.value = value
  }

  const setSearchParams = (value: QueryParams) => {
    searchParams.value = { ...value }
  }

  return {
    // State
    randomKey,
    statusInfo,
    perspectiveMode,
    defaultConfig,
    defaultChildConfig,
    currentFlow,
    gotoFlowInfo,
    currentNode,
    currentJoinNodeId,
    currentJoinNodeIds,
    flowMainData,
    flowChildData,
    endTime,
    endTimeChild,
    processInfo,
    childProcessInfo,
    unWageMaps,
    positionList,
    userGroupList,
    systemGroupList,
    styleList,
    roleList,
    nodeDelayList,
    userList,
    isDrawerOpen,
    currentDrawerDataId,
    userIdInfoMaps,
    searchParams,

    // Getters
    isJoinNodeWatchOnly,
    getFlowData,
    getFlowName,
    getConfig,
    getProcessInfo,

    // Actions
    setRandomKey,
    setStatusInfo,
    setCurrentFlow,
    setInitState,
    setPerspectiveMode,
    setDefaultConfig,
    setGotoFlowInfo,
    setCurrentNode,
    setCurrentJoinNodeId,
    setCurrentJoinNodeIds,
    setFlowMainData,
    setProcessInfo,
    setEndTime,
    setUnWageList,
    setPositionList,
    setUserGroupList,
    setSystemGroupList,
    setStyleList,
    setRoleList,
    setNodeDelayList,
    setUserList,
    setDrawerOpen,
    setCurrentDrawerDataId,
    setUserIdInfoMaps,
    setSearchParams,
  }
})

// Need to be used outside the setup
export function useWorkFlowStoreWithOut() {
  return useWorkFlowStore(store)
}
