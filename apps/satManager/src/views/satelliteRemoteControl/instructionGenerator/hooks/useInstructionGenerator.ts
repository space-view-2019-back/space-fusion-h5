import { useAppStore } from '@common/store'
import { useInstructionGeneratorStore } from '@satManager/store/modules/instructionGenerator'

import { nextTick, ref, watch } from 'vue'

import InstructionTemplateModel from '@/api/sat-instruction/InstructionTemplateModel'
import { instructionTemplateApi } from '@/utils/generatedRequest'

const appStore = useAppStore()
const instructionGeneratorStore = useInstructionGeneratorStore()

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
    if (!instructionGeneratorStore.satellite?.id) return
    loading.value = true
    try {
      const res = await InstructionTemplateModel.getInstructionTemplateDetails(
        instructionGeneratorStore.satellite.id,
        null
      )
      if (res.status) {
        instructionGeneratorStore.setInstructionTemplates(
          (res.info as any[]) || []
        )
      }
    } catch (error) {
      console.error('Failed to load instruction templates', error)
    } finally {
      loading.value = false
    }
  }

  const setTemplateDetail = (detail: any) => {
    console.log('Hook setTemplateDetail called with:', detail)
    instructionGeneratorStore.setTemplateDetail(detail)
  }

  const setIsCheck = (isCheck: boolean) => {
    instructionGeneratorStore.setIsCheck(isCheck)
  }

  const setCheckDataId = (dataId: string | null) => {
    instructionGeneratorStore.setCheckDataId(dataId)
  }

  const setIsReject = (isReject: boolean) => {
    instructionGeneratorStore.setIsReject(isReject)
  }

  const generateInstruction = async (userOptions: any) => {
    if (!instructionGeneratorStore.satellite?.id) return

    instructionGeneratorStore.setTemplateInstruction('指令生成中...')

    /* 生成指令前校验内容 */
    if (
      !instructionGeneratorStore.condition.startTime ||
      !instructionGeneratorStore.condition.endTime
    ) {
      instructionGeneratorStore.setTemplateInstruction(
        '选项校验不通过: 任务时间为空！'
      )
      return
    }

    try {
      const { data: res } =
        await instructionTemplateApi.instructionTemplateControllerGenerateCustomTemplateInstruction(
          {
            satelliteId: instructionGeneratorStore.satellite.id,
            instructionTemplate: instructionGeneratorStore.templateDetail,
            startTime: instructionGeneratorStore.condition.startTime,
            endTime: instructionGeneratorStore.condition.endTime,
            idSelectedOptionMap: userOptions,
            applicationId: instructionGeneratorStore.checkDataId || '',
          }
        )

      if (res.status) {
        let instructionContent = ''
        const idMap: Record<string, any> = {}

        const infoList = (res.info as any[]) || []

        infoList.forEach((templateInstruction: string, index: number) => {
          const blockCategory =
            instructionGeneratorStore.templateDetail.blockCategoryList[index]
          const blockName = `${getBlockCategoryLabel(blockCategory.type)}_${
            blockCategory.name
          } ${instructionGeneratorStore.condition.startTime}`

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

        instructionGeneratorStore.setTemplateInstruction(instructionContent)
        instructionGeneratorStore.setIdMap(idMap)

        return res.info
      } else {
        instructionGeneratorStore.setTemplateInstruction(
          '生成失败: ' + (res.msg || '未知错误')
        )
      }
    } catch (error) {
      instructionGeneratorStore.setTemplateInstruction('生成失败')
      console.error(error)
    }
  }

  watch(
    () => appStore.satellite,
    () => {
      instructionGeneratorStore.resetTemplateInstruction()
    }
  )

  return {
    state: instructionGeneratorStore,
    loading,
    getInstructionTemplates,
    setTemplateDetail,
    setIsCheck,
    setCheckDataId,
    setIsReject,
    generateInstruction,
  }
}
