import { ParamGroupRes } from '@common/api/sat-basic/types/ParamTypes'
import { useAppStore } from '@common/store'
import { useStorage } from '@vueuse/core'

import { computed, ref, reactive, shallowRef } from 'vue'

import { defineStore } from 'pinia'

export const useInstructionGeneratorStore = defineStore(
  'instructionGenerator',
  () => {
    const appStore = useAppStore()
    
    // 用户相关状态
    const userSelect = shallowRef<any>([])
    const setUserSelect = (data: any) => {
      userSelect.value = data
      setDepartmentList(
        data.map((i: any) => ({
          label: i.label,
          value: i.value,
        }))
      )
      // 递归设置用户昵称
      setUserNicknameMap(data)
    }

    const userListAllMap = ref<{ [key: string]: any }>({})
    const setUserListAll = (
      data: {
        id: string
        nickname: string
        avatar: string
      }[]
    ) => {
      data.forEach((i: any) => {
        userListAllMap.value[i.id] = i
      })
    }

    const departmentList = shallowRef<any>([])
    const setDepartmentList = (data: any) => {
      departmentList.value = data
    }

    const userNicknameMap = ref<{ [key: string]: string }>({})
    const userMap = ref<{ [key: string]: any }>({})
    const setUserNicknameMap = (data: any) => {
      data.forEach((i: any) => {
        userNicknameMap.value[i.value] = i.label
        userMap.value[i.value] = i
        if (i.children) {
          setUserNicknameMap(i.children)
        }
      })
    }
    
    // 指令生成器相关状态
    const condition = reactive({
      templateId: '' as string | number | null,
      timeType: 1, // 1-duration, 2-end time
      timeDuration: null as number | null,
      startTime: '',
      endTime: '',
      applicationId: null,
    })
    
    const instructionTemplates = ref<any[]>([])
    const templateDetail = ref<any>(null)
    const isCheck = ref(false)
    const checkDataId = ref<string | null>(null)
    const templateInstruction = ref('') // The generated result
    const idMap = ref<Record<string, any>>({})
    const isReject = ref(true) // From old store, seems to track if it can be rejected/added // 是否可以拒绝/添加
    
    // 计算属性
    const satellite = computed(() => appStore.satellite)
    
    // 设置方法
    const setCondition = (newCondition: any) => {
      Object.assign(condition, newCondition)
    }
    
    const setInstructionTemplates = (templates: any[]) => {
      instructionTemplates.value = templates
    }
    
    const setTemplateDetail = (detail: any) => {
      console.log('Store setTemplateDetail called with:', detail)
      templateDetail.value = detail
      console.log('Store templateDetail after set:', templateDetail.value)
    }
    
    const setIsCheck = (check: boolean) => {
      if (!check) {
        checkDataId.value = null
        isReject.value = true
        idMap.value = {}
      }
      isCheck.value = check
    }
    
    const setCheckDataId = (dataId: string | null) => {
      checkDataId.value = dataId
    }
    
    const setIsReject = (reject: boolean) => {
      isReject.value = reject
    }
    
    const setTemplateInstruction = (instruction: string) => {
      templateInstruction.value = instruction
    }
    
    const setIdMap = (map: Record<string, any>) => {
      idMap.value = map
    }

    return {
      // 用户相关
      userSelect,
      setUserSelect,
      userListAllMap,
      setUserListAll,
      departmentList,
      setDepartmentList,
      userNicknameMap,
      userMap,
      setUserNicknameMap,
      
      // 指令生成器相关
      satellite,
      condition,
      instructionTemplates,
      templateDetail,
      isCheck,
      checkDataId,
      templateInstruction,
      idMap,
      isReject,
      
      // 设置方法
      setCondition,
      setInstructionTemplates,
      setTemplateDetail,
      setIsCheck,
      setCheckDataId,
      setIsReject,
      setTemplateInstruction,
      setIdMap,
    }
  }
)
