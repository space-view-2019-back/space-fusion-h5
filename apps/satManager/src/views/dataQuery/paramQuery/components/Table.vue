<template>
  <div
    class="data-query-table mt-[8px] h-full overflow-hidden"
    ref="tableContent"
  >
    <div class="body h-full w-full overflow-scroll bg-(--fill-dark)">
      <div class="options flex items-center">
        <div class="label mr-3">显示选项 :</div>
        <div
          v-for="queryType of tableOptions"
          :key="queryType.key"
          class="query-type mr-1 flex items-center"
        >
          <Checkbox
            v-model="searchQuery.showTypes"
            :inputId="queryType.key"
            name="queryType"
            class="!mr-1"
            :value="queryType.key"
            :label="queryType.label"
            :disabled="getDisable(queryType.key)"
            @change="onChangeShowTypes(queryType.key)"
          />
        </div>

        <div class="flex-1 text-right" v-if="query && query.paramLength">
          当前查询{{ query.paramLength }}个参数
        </div>
      </div>
      <vxe-grid
        ref="Table"
        align="center"
        :height="height - 70"
        v-bind="gridOptions"
        border="none"
        class="table-top-scrollbar"
        :class="{ 'vxe-loading': tableLoading }"
        element-loading-text="参数查询中..."
      />

      <!-- 分页 -->

      <div class="mt-[5px] flex items-center justify-center">
        <div>共 {{ tablePage.totalResult }} 条</div>
        <div class="mx-[10px]">
          <Select v-model="pageSize" size="small" style="width: 100px">
            <SelectOption
              v-for="size in tablePage.pageSizes"
              :key="size.value"
              :label="size.label"
              :value="size.value"
            >
              {{ size.value }}
            </SelectOption>
          </Select>
        </div>
        <el-pagination
          v-model:current-page="current"
          :page-sizes="tablePage.pageSizes"
          size="small"
          :background="true"
          layout="prev, pager, next, jumper"
          :total="0"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        ></el-pagination>
      </div>
    </div>
    <canvas v-show="false"></canvas>
  </div>
</template>

<script setup lang="tsx">
// @ts-nocheck
import { useElementSize } from '@vueuse/core'
import dayjs from 'dayjs'
import type { VxeGridProps } from 'vxe-table'

import {
  computed,
  h,
  nextTick,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  watch,
} from 'vue'

import { ElMessage } from 'element-plus'

import {
  Button,
  Cascader,
  Checkbox,
  ConfirmDialog,
  CustomFormItem,
  DatePicker,
  FormLabel,
  Input,
  Pagination,
  Select,
  SelectOption,
  SelectV2,
  Switch,
  Tag,
  TreeSelect,
  UserSelect,
} from '@monorepo/ui'

import CustomTag from '@/components/CustomTag.vue'

import {
  QueryHistoryTelemetryTable,
  queryHistoryTelemetryTableApi,
} from '@/api/sat-telemetry/TelemetryFrameModel'
import { useAppStore } from '@/store/modules/app'
import { useDataQueryStore } from '@/store/modules/dataQuery'
import { duration } from '@/utils/dateUtils'
import Bus from '@/utils/eventbus'
import { intervalFun } from '@/utils/globalFunction'

import { useTableOptions, useTablePage } from '../hooks/table'

const DQStore = useDataQueryStore()
const AppStore = useAppStore()

const { computePageCount, tablePage, computeTimeRangeByPage } = useTablePage()

// 表格高度
const tableContent = ref()
const { height } = useElementSize(tableContent)

const { searchQuery, getParaValue, tableOptions, getParaValueStyle } =
  useTableOptions()

const gridOptions = reactive<VxeGridProps<any>>({
  border: true,
  scrollY: {
    enabled: true,
    gt: 0,
  },
  scrollX: { enabled: true, gt: 0 },
  columns: [],
  data: [],
})

// @ts-ignore
const query = ref<QueryHistoryTelemetryTable & { paramLength: number }>({
  timeType: '1',
  paramLength: 0,
})
const tableLoading = ref(false)
const getList = async () => {
  if (tableLoading.value) {
    return
  }
  tableLoading.value = true
  try {
    if (!query.value) {
      return
    }
    produceColumns()

    // @ts-ignore
    const timeRange = computeTimeRangeByPage(query.value.time)
    console.log(timeRange, 'timeRange')

    const _query = {
      ...query.value,
      // @ts-ignore
      paramIds: query.value.params
        .map((item: any) => item.v)
        .filter((i) => i > 0),
      searchTimeRange: timeRange,
    }
    if (!_query.paramTypes) {
      _query.paramTypes = []
    }

    // @ts-ignore
    delete _query.params
    // @ts-ignore
    delete _query.time
    const res = await queryHistoryTelemetryTableApi(_query)

    if (res.status) {
      tableData.value = res.info
      Table.value?.reloadData(tableData.value)
    }
  } catch (error) {
  } finally {
    tableLoading.value = false
  }
}

const handleSizeChange = (val: number) => {
  console.log(`${val} items per page`)
}
const handleCurrentChange = (val: number) => {
  console.log(`current page: ${val}`)
}

// @ts-nocheck
/* eslint-disable no-unused-vars */
const produceColumns = () => {
  if (!query.value) return
  const columns = []
  columns.push({
    title: '序号',
    type: 'seq',
    align: 'center',
    width: '100',
  })
  columns.push({
    title: '所属星',
    align: 'center',
    width: '200',

    slots: {
      default: ({ row }: { row: ParamDataJoiInstructionInfo }) => {
        if (!query.value.satelliteId) {
          return ' - '
        }

        return (
          <div class="flex items-center justify-center">
            <CustomTag severity="success">
              {
                AppStore.satelliteIdNameMap[query.value.satelliteId]
                  ?.constellation
              }
            </CustomTag>
            <div class="ml-2">
              {AppStore.satelliteIdNameMap[query.value.satelliteId]?.cnName}
            </div>
          </div>
        )
      },
    },
  })
  /* 根据搜索条件决定第二列是显示星上时间还是插入时间 */
  const timeType = query.value.timeType
  if (timeType == '0') {
    columns.push({
      title: '星上时间',
      field: 'satelliteTime',
      align: 'center',
      minWidth: '150',
    })
  } else if (timeType == '1') {
    columns.push({
      title: '入库时间',
      field: 'insertTime',
      align: 'center',
      minWidth: '150',
    })
  }
  const { showTypes } = searchQuery
  console.log(searchQuery, 'searchQuery=----')
  if (!query.value.params) {
    return
  }
  // @ts-ignore
  query.value.params.forEach((item: any) => {
    columns.push({
      title: item.l,
      field: item.v,
      align: 'center',
      minWidth: getColumnWidth(item.l),
      slots: {
        default: ({ row, column }: any) => {
          return h('div', {
            style: getParaValueStyle(row, item),
            innerHTML: getParaValue(row, item),
          })
        },
      },
    })

    /* 参数或指令插入时间 */
    if (
      item.l !== '指令上注信息' &&
      timeType == '0' &&
      showTypes.includes('入库时间')
    ) {
      const title = `${item.l}_入库时间`
      columns.push({
        align: 'center',
        minWidth: getColumnWidth(title),

        title: title,
        slots: {
          default: ({ row }: any) => {
            return (row[item.v] && row[item.v].insertTime) || '-'
          },
        },
      })
    }

    /* 参数或指令星上时间 */
    if (
      item.l !== '指令上注信息' &&
      timeType == '1' &&
      showTypes.includes('星上时间')
    ) {
      const title = `${item.l}_星上时间`
      columns.push({
        align: 'center',
        minWidth: getColumnWidth(title),

        title: title,
        slots: {
          default: ({ row, column }: any) => {
            return (row[row.v] && row[row.v].satelliteTime) || '-'
          },
        },
      })
    }
  })

  Table.value?.reloadColumn(columns)
  nextTick(() => {
    Table.value?.recalculate()
  })
}
/* eslint-enable no-unused-vars */

const onChangeShowTypes = (key: string) => {
  if (['星上时间', '入库时间'].includes(key)) {
    produceColumns()
  }
}

const checkedParams = (_query: QueryHistoryTelemetryTable) => {
  if (!_query) {
    return false
  }

  if (Array.isArray(_query.params)) {
    if (!_query.params.length) {
      ElMessage.error('请选择参数')
      return false
    }
    if (_query.params.length == 1) {
      if (!_query.params.filter((i) => i.v > 0).length) {
        ElMessage.error('请选择参数')
        return false
      }
    }
  }

  // @ts-ignore
  if (!_query.time || !_query.time.length) {
    ElMessage.error('请选择时间范围')
    return false
  }

  return true
}

onMounted(() => {
  Bus.$on(
    'queryHistoryTelemetryTable',
    (_query: QueryHistoryTelemetryTable) => {
      console.log('🚀 ~ onMounted ~ _query:', _query)
      if (!checkedParams(_query)) {
        return
      }
      query.value = _query

      const timeRange = [
        // @ts-ignore
        dayjs(_query.time[0]).format('YYYY-MM-DD HH:mm:ss'),
        // @ts-ignore
        dayjs(_query.time[1]).format('YYYY-MM-DD HH:mm:ss'),
      ]

      const timeType = _query.timeType
      if (timeType == '1') {
        if (!searchQuery.showTypes.includes('入库时间')) {
          searchQuery.showTypes.push('入库时间')
          searchQuery.showTypes = searchQuery.showTypes.filter(
            (i) => i !== '星上时间'
          )
        }
      } else {
        if (!searchQuery.showTypes.includes('星上时间')) {
          searchQuery.showTypes.push('星上时间')
          searchQuery.showTypes = searchQuery.showTypes.filter(
            (i) => i !== '入库时间'
          )
        }
      }

      current.value = 1
      tablePage.value.currentPage = 1

      // @ts-ignore
      computePageCount(timeRange)
      // @ts-ignore
      getList()
    }
  )
})

onBeforeUnmount(() => {
  Bus.$off('queryHistoryTelemetryTable')
})

/**
 * 动态宽度
 */
const Table = ref()
watch(
  [
    () => AppStore.mainWidth,
    () => DQStore.contentHeight,
    () => DQStore.showDataConfigContent,
    () => AppStore.sidebarWidth,
  ],
  () => {
    requestAnimationFrame(Table.value.recalculate)
  }
)

const tableWidth = computed(() => {
  // if (DQStore.showDataConfigContent) {
  //   return AppStore.mainWidth - 547 + 'px'
  // }
  return '100%'
})

watch([() => DQStore.showDataConfigContent], () => {
  if (Table.value) {
    intervalFun(() => {
      requestAnimationFrame(Table.value.recalculate)
    }, 700)
  }
})

// 切换分组
const updateValue = (value: number) => {
  DQStore.setCurrentGroup({
    label: value,
    value,
  })
}

const tableData = ref()
onMounted(() => {
  DQStore.setTableData()
})

const paginatorRef = ref()
const changePage = (val: any) => {
  if (paginatorRef.value) {
    paginatorRef.value.changePage(val - 1)
  }
}

const getDisable = (key: string): boolean => {
  if (!query.value) {
    return false
  }
  if (key == '星上时间') {
    return query.value.timeType == '0'
  }
  if (key == '入库时间') {
    return query.value.timeType == '1'
  }
  return false
}

/**
 * 页码大小改变
 */
const changePageSize = (_value: { value: number }) => {
  current.value = 1
  tablePage.value.currentPage = 1
  const value = _value.value
  const pageSize = value
  if (pageSize && !isNaN(pageSize)) {
    tablePage.value.pageSize = pageSize
  } else {
    tablePage.value.pageSize = 1
  }
  getList()
}
const total = ref(100)
const current = ref(1)
const pageSize = ref(1)
const paginatorKey = ref(1)
const onPageChange = (event: any) => {
  current.value = event.first + 1
  tablePage.value.currentPage = event.page + 1
  paginatorKey.value += 1
  getList()
}

/**
 * 计算列宽
 */
const getColumnWidth = (paraName: string) => {
  if (paraName === '指令上注信息') {
    return 400
  }

  if (paraName.includes('星上时间') || paraName.includes('入库时间')) {
    return 200
  }

  const font =
    '700 13px -apple-system,BlinkMacSystemFont,Segoe UI,PingFang SC,Hiragino Sans GB,Microsoft YaHei,Helvetica Neue,Helvetica,Arial,sans-serif,Apple Color Emoji,Segoe UI Emoji,Segoe UI Symbol'
  // 计算出的长度 + table cell padding 20px + 1px余量
  return Number(Math.ceil(getTextWidth(paraName, font)) + 20 + 1)
}
/**
 * 使用Canvas计算字符宽度
 *
 * @param  text 待计算字符
 * @param  font 字体样式 (例如："bold 14px verdana").
 */
const canvasContext = ref()
const getTextWidth = (text: string, font: string) => {
  if (!canvasContext.value) {
    const canvasDom = document.getElementsByTagName('canvas')[0]
    canvasContext.value = canvasDom.getContext('2d')
    canvasContext.value.font = font
  }
  return canvasContext.value.measureText(text).width
}
</script>

<style scoped lang="scss">
#app {
  .data-query-table {
    :deep(.p-tablist-tab-list) {
      background-color: var(--bg-page) !important;
    }
    :deep(.vxe-cell) {
      max-height: unset !important;
      white-space: normal !important;
    }

    .p-tablist {
      button {
        border: 0 !important;
      }
    }
  }
}

/* 默认显示所有vxe-table的滚动条 */
:deep(.vxe-table--body-wrapper) {
  scrollbar-width: auto !important;

  &::-webkit-scrollbar {
    width: 10px !important;
    height: 10px !important;
    background-color: #29282d !important;
  }

  &::-webkit-scrollbar-thumb {
    background: #525252 !important;
    border-radius: 10px;
  }

  &::-webkit-scrollbar-track {
    border-radius: 10px;
    // -webkit-box-shadow: inset 0 0 5px #f5f5f5 !important;
  }
}

.data-query-table {
  flex: 1;
  height: calc(100% - 8px);

  .p-tablist {
    border: 1px solid var(--border-dark);
    border-top-left-radius: 12px;
    border-top-right-radius: 12px;

    button {
      border: 0 !important;
    }
  }

  .options {
    width: 100%;
    height: 32px;
    padding: 8px 12px;
    background: rgb(140 140 141 / 20%);

    .query-type {
      margin-right: 32px;

      .p-checkbox {
        margin-right: 4px;
      }

      :deep(.p-checkbox-box) {
        background: #4d4c4f;
      }

      :deep(.p-checkbox-checked) {
        .p-checkbox-box {
          background: var(--primary-color) !important;
        }
      }
    }
  }

  .body {
    overflow: hidden;
    border: 1px solid var(--border-dark);
    border-radius: 12px;
  }

  :deep(.paginator) {
    padding-top: 10px;

    .p-select-dropdown {
      justify-content: left !important;
      width: 20px;
    }

    .p-select {
      border-radius: 12px;
    }

    button {
      border: 1px solid var(--border-dark);
      border-radius: 12px;
    }

    .p-inputtext {
      width: 40px;
      height: 24px;
      padding: 0 8px;
      margin: 0 10px;
      font-size: var(--text-10);
      text-align: center;
      border: 1px solid var(--border-dark);
      border-radius: 12px;
    }
  }
}
</style>
