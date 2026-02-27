import { authQueryListRES } from '@common/api/sat-basic/authRange'

import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { queryAuthRangeList } from '@/api/data-query'
import { useAppStore, useParamQueryStore } from '@/store'
import Bus from '@/utils/eventbus'

export const useConfigList = () => {
  const app = useAppStore()
  const configData = ref([])
  const radioMap = ref<{ [key: string]: boolean }>({})
  const PQStore = useParamQueryStore()

  const searchText = ref('')

  const rowInstructClassName = ({ row }: any) => {
    if (radioMap.value[row.id]) {
      return 'selected-row'
    }
  }

  const getAuthQueryList = async () => {
    if (!app.satellite?.id) {
      return
    }
    try {
      const res = await queryAuthRangeList({
        satelliteId: app.satellite?.id,
        authType: 1,
      })
      // @ts-ignore
      PQStore.setConfigList(res.info)
    } catch (error) {
      console.log(error)
    }
  }

  const radioInstructChangeEvent = (row: authQueryListRES) => {
    radioMap.value = {}
    radioMap.value[row.id] = true
    if (!row.authDetail) {
      return
    }
    PQStore.setCurrentConfig(row)

    const config = JSON.parse(row.authDetail)

    // 如果有TableData 则设置
    if (config.tableData) {
      PQStore.setTableData(config.tableData)
    }

    Bus.$emit('configChange', config.paramTree)

    Bus.$emit('searchParamsChange', config)

    if (PQStore.showDataQueryType == 'chart') {
      nextTick(() => {
        Bus.$emit('refreshChart')
      })
    }
  }

  const instructRowClick = ({ row }: { row: authQueryListRES }) => {
    radioInstructChangeEvent(row)
  }

  watch([() => PQStore.currentConfig], () => {
    radioMap.value = {}
    if (!PQStore.currentConfig) {
      return
    }
    radioMap.value[PQStore.currentConfig.id] = true
  })

  onMounted(() => {
    getAuthQueryList()
    Bus.$on('refreshConfigList', () => {
      getAuthQueryList()
    })
  })

  onBeforeUnmount(() => {
    Bus.$off('refreshConfigList')
  })

  return {
    configData,
    rowInstructClassName,
    radioInstructChangeEvent,
    instructRowClick,
    getAuthQueryList,
    radioMap,
    searchText,
  }
}
