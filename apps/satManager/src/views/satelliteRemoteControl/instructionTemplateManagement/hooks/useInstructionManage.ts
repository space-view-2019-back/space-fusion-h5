import { useAppStore, useUserStore } from '@common/store'

import { onMounted, ref, watch } from 'vue'

import { ElMessage, ElMessageBox } from 'element-plus'

import SatelliteModel from '@/api/sat-basic/SatelliteModel'
import instructionTemplateModel from '@/api/sat-instruction/InstructionTemplateModel'
import { instructionTemplateApi } from '@/utils/generatedRequest'

const appStore = useAppStore()
const userStore = useUserStore()

export function useInstructionManage() {
  const loading = ref(false)
  const tableData = ref<any[]>([])
  const satelliteList = ref<any[]>([])

  // Search params
  const searchQuery = ref({
    satelliteId: '',
    templateType: 1, // Main category: 1=Instruction, 2=InstructionBlock, 3=DataBlock, 4=DataBlockContent
    taskType: null as number | null | string | undefined, // Sub-category for Instruction Template
  })

  // Columns definition can be dynamic based on type, but might be better handled in Table component or computed here.
  // For now, we'll expose the raw data and let Table handle display logic based on type.

  const getData = async () => {
    if (!appStore.satellite?.id) return
    loading.value = true
    tableData.value = []
    try {
      const { templateType, taskType } = searchQuery.value

      const satelliteId = appStore.satellite?.id
      let res

      switch (templateType) {
        case 1: // Instruction Template
          res = await instructionTemplateModel.getInstructionTemplateDetails(
            satelliteId,
            taskType
          ) // Default taskType to 1 if null? Old code passes form.templateType.
          break
        case 2: {
          // Instruction Block Template
          const _data =
            await instructionTemplateApi.instructionTemplateControllerGetInstructionBlockTemplateDetails(
              {
                satelliteId,
              }
            )
          res = _data.data

          // res =
          //   await instructionTemplateModel.getInstructionBlockTemplateDetails(
          //     satelliteId
          //   )
          break
        }
        case 3: // Data Block Template
          res =
            await instructionTemplateModel.getDataBlockTemplateDetails(
              satelliteId
            )
          break
        case 4: // Data Block Content Template
          res =
            await instructionTemplateModel.getDataBlockContentTemplateDetails(
              satelliteId
            )
          break
      }

      if (res?.status) {
        tableData.value = res.info as any[]
      }

      // if (res && res.data && res.data.data && res.data.data.info) {
      //   tableData.value = res.data.data.info
      // }
    } catch (error) {
      console.error('Failed to load data', error)
      ElMessage.error('获取数据失败')
    } finally {
      loading.value = false
    }
  }

  watch([() => appStore.satellite], () => {
    getData()
  })

  const deleteItem = async (row: any) => {
    try {
      await ElMessageBox.confirm('是否确认删除?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      })

      const res = await instructionTemplateModel.removeTemplate({
        type: searchQuery.value.templateType,
        id: row.id,
        satelliteId: row.satelliteId,
      })

      if (res.status) {
        ElMessage.success('删除成功')
        getData()
      }
    } catch (e) {
      // Cancelled or error
      console.error('Failed to delete item', e)
    }
  }

  const updateStatus = async (row: any) => {
    try {
      const { data } =
        await instructionTemplateApi.instructionTemplateControllerChangeOpenApiStatus(
          {
            id: row.id,
            openApi: row.openApi,
            satelliteId: row.satelliteId,
          }
        )
      if (data?.status) {
        if (row.openApi) {
          ElMessage.success(`已开放${row.name}Api`)
        } else {
          ElMessage.warning(`已关闭${row.name}Api`)
        }
        getData()
      }
    } catch (error) {
      console.error('Failed to update status', error)
    }
  }

  // Watchers for search query changes could be here, or triggered manually by component

  return {
    loading,
    tableData,
    satelliteList,
    searchQuery,
    getData,
    deleteItem,
    updateStatus,
  }
}
