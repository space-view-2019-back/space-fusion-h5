import { useAppStore } from '@common/store'

import { computed, reactive, ref } from 'vue'

import InstructionTemplateModel from '@/api/sat-instruction/InstructionTemplateModel'
import { instructionTemplateApi } from '@/utils/generatedRequest'

const appStore = useAppStore()

// Shared state
const state = reactive({
  satellite: computed(() => appStore.satellite),
  condition: {
    templateId: '' as string | number | null,
    timeType: 1, // 1-duration, 2-end time
    timeDuration: null as number | null,
    startTime: '',
    endTime: '',
    applicationId: null,
  },
  instructionTemplates: [] as any[],
  templateDetail: null as any,
  isCheck: false,
  checkDataId: null as string | null,
  templateInstruction: '' as string, // The generated result
  idMap: {} as Record<string, any>,
  isReject: true, // From old store, seems to track if it can be rejected/added // 是否可以拒绝/添加
})

// Local enums helper to support logic ported from TemplateDisplay.vue
const enums = {
  blockCategory: {
    INSTRUCTION_BLOCK: { value: 1, label: '指令块' },
    DATA_BLOCK: { value: 2, label: '数据块' },
  },
}

const getBlockCategoryLabel = (type: number) => {
  if (type === enums.blockCategory.INSTRUCTION_BLOCK.value)
    return enums.blockCategory.INSTRUCTION_BLOCK.label
  if (type === enums.blockCategory.DATA_BLOCK.value)
    return enums.blockCategory.DATA_BLOCK.label
  return ''
}

export function useInstructionGenerator() {
  const loading = ref(false)

  const getInstructionTemplates = async () => {
    if (!state.satellite?.id) return
    loading.value = true
    try {
      const res = await InstructionTemplateModel.getInstructionTemplateDetails(
        state.satellite.id,
        null
      )
      if (res.status) {
        state.instructionTemplates = (res.info as any[]) || []
      }
    } catch (error) {
      console.error('Failed to load instruction templates', error)
    } finally {
      loading.value = false
    }
  }

  const setTemplateDetail = (detail: any) => {
    state.templateDetail = detail
  }

  const setIsCheck = (isCheck: boolean) => {
    if (!isCheck) {
      state.checkDataId = null
      state.isReject = true
      state.idMap = {}
    }
    state.isCheck = isCheck
  }

  const setCheckDataId = (dataId: string | null) => {
    state.checkDataId = dataId
  }

  const setIsReject = (isReject: boolean) => {
    state.isReject = isReject
  }

  const generateInstruction = async (userOptions: any) => {
    if (!state.satellite?.id) return

    state.templateInstruction = '指令生成中...'

    /* 生成指令前校验内容 */
    if (!state.condition.startTime || !state.condition.endTime) {
      state.templateInstruction = '选项校验不通过: 任务时间为空！'
      return
    }

    try {
      const { data: res } =
        await instructionTemplateApi.instructionTemplateControllerGenerateCustomTemplateInstruction(
          {
            satelliteId: state.satellite.id,
            instructionTemplate: state.templateDetail,
            startTime: state.condition.startTime,
            endTime: state.condition.endTime,
            idSelectedOptionMap: userOptions,
            applicationId: state.checkDataId || '',
          }
        )

      if (res.status) {
        let instructionContent = ''
        const idMap: Record<string, any> = {}

        const infoList = (res.info as any[]) || []

        infoList.forEach((templateInstruction: string, index: number) => {
          const blockCategory = state.templateDetail.blockCategoryList[index]
          const blockName = `${getBlockCategoryLabel(blockCategory.type)}_${
            blockCategory.name
          } ${state.condition.startTime}`

          if (templateInstruction.includes('@')) {
            // 多段指令内容
            templateInstruction.split('@').forEach((code, i) => {
              const [_code, produceId] = code.split(':')
              instructionContent +=
                blockName + ` [${i + 1}]${produceId ? '*' : ''}` + '\r\n'
              instructionContent += _code + '\r\n\r\n'
              if (produceId) {
                idMap[_code] = produceId
              }
            })
          } else {
            const [_code, produceId] = templateInstruction.split(':')
            instructionContent += blockName + (produceId ? '*' : '') + '\r\n'
            instructionContent += _code + '\r\n\r\n'
            if (produceId) {
              idMap[_code] = produceId
            }
          }
        })

        state.templateInstruction = instructionContent
        state.idMap = idMap

        return res.info
      } else {
        state.templateInstruction = '生成失败: ' + (res.msg || '未知错误')
      }
    } catch (error) {
      state.templateInstruction = '生成失败'
      console.error(error)
    }
  }

  return {
    state,
    loading,
    getInstructionTemplates,
    setTemplateDetail,
    setIsCheck,
    setCheckDataId,
    setIsReject,
    generateInstruction,
  }
}
