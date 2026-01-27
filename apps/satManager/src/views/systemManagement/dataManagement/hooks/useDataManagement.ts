import { useAppStore } from '@common/store'

import { computed, reactive, ref, watch } from 'vue'

import TaskDataModel from '@/api/sat-basic/TaskDataModel'

export function useDataManagement() {
  const appStore = useAppStore()
  const loading = ref(false)
  const tableData = ref<any[]>([])
  const dataTypeOptions = ref<any[]>([])
  const dataTypeMap = ref<Map<number, string>>(new Map())

  const page = reactive({
    current: 1,
    size: 20,
    total: 0,
  })

  const searchQuery = ref<any>({})

  const handleConfigs = ref<any[]>([])

  // Computed satellite ID
  const satelliteId = computed(() => appStore.satellite?.id)

  const getTaskDataType = async () => {
    try {
      const res = await TaskDataModel.getTaskDataType()
      if (res.status && res.info) {
        dataTypeOptions.value = res.info as any[]
        const map = new Map()
        dataTypeOptions.value.forEach((item: any) => {
          map.set(Number(item.value), item.label)
        })
        dataTypeMap.value = map
      }
    } catch (error) {
      console.error(error)
    }
  }

  const getHandleConfigs = async () => {
    if (!satelliteId.value) return
    try {
      const res = await TaskDataModel.getHandleConfig(satelliteId.value)
      if (res.status && res.info) {
        handleConfigs.value = JSON.parse(res.info)
      }
    } catch (error) {
      console.error(error)
    }
  }

  const getData = async (query: any = {}) => {
    if (!satelliteId.value) return

    loading.value = true
    searchQuery.value = query

    const condition = {
      taskDataType: query.dataType ? Number(query.dataType) : null,
      taskDataStatus: String(query.status) ? Number(query.status) : null,
      timeRange: query.timeRange,
      satelliteId: satelliteId.value,
      page: {
        current: page.current || 1,
        size: page.size,
      },
    }

    try {
      const res = await TaskDataModel.listPaging(condition)
      if (res.status && res.info) {
        // @ts-ignore
        tableData.value = res.info.records || []
        // @ts-ignore
        page.total = res.info.total || 0
      } else {
        tableData.value = []
        page.total = 0
      }
    } catch (error) {
      console.error(error)
      tableData.value = []
    } finally {
      loading.value = false
    }
  }

  const handleSearch = (query: any) => {
    page.current = 1
    getData(query)
  }

  const handlePageChange = (val: number) => {
    page.current = val
    getData(searchQuery.value)
  }

  const handleSizeChange = (val: number) => {
    page.size = val
    page.current = 1
    getData(searchQuery.value)
  }

  // Initial data load when satelliteId changes
  watch(satelliteId, (newVal) => {
    if (newVal) {
      page.current = 1
      getData(searchQuery.value)
    }
  })

  watch(
    [() => page.current, () => page.size],
    () => {
      getData(searchQuery.value)
    },
    {
      immediate: true,
    }
  )

  return {
    loading,
    tableData,
    dataTypeOptions,
    dataTypeMap,
    page,
    getTaskDataType,
    getData,
    handleSearch,
    handlePageChange,
    handleSizeChange,
    satelliteId,
    handleConfigs,
    getHandleConfigs,
  }
}
