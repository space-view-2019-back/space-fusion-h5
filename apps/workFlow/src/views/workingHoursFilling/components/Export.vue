<template>
  <div class="export">
    <div class="search-bar">
      <div class="left">
        <FormLabel
          label="工时类型"
          pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        >
          <Cascader
            v-model="query.type"
            :options="typeOptions"
            :show-all-levels="false"
            class="search-type"
            placeholder="请选择工时类型"
            @change="restGridOptions"
          />
        </FormLabel>

        <FormLabel
          v-if="isShowModel"
          label="型号"
          pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        >
          <Cascader
            v-model="query.model"
            :options="modelOptions"
            :show-all-levels="false"
            class="search-model"
            filterable
            placeholder="请选择型号"
          />
        </FormLabel>

        <FormLabel
          v-if="query.type == '4'"
          label="用户"
          pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        >
          <div class="max-[180px] overflow-hidden">
            <UserSelectSearch
              v-model="query.userList"
              :options="props.deptList"
              user-dialog-title="用户"
              :Base="workingHoursStore"
              :left-border-radius="false"
              class="mr-[32px]"
            />
          </div>
        </FormLabel>

        <div class="search-time">
          <DatePickerWithFloatingLabel v-model="query.time" type="daterange" />
        </div>

        <el-button link type="primary" class="ml-5" @click="getList">
          查询
        </el-button>
      </div>
      <div class="right">
        <el-button type="primary" @click="exportVisible = true" size="small">
          导出
        </el-button>
        <el-button
          type="primary"
          class="!px-[10px]"
          @click="backWorkingHours"
          size="small"
        >
          <svg-icon icon-class="返回" size="16px" color="var(--text-white)" />
        </el-button>
      </div>
    </div>

    <div
      class="table-content"
      v-if="query.type != '4'"
      :class="{ 'use-vxe-loading': tableLoading }"
    >
      <vxe-toolbar ref="xToolbar" class="xToolbar" />
      <vxe-grid v-bind="gridOptions" ref="TableRef" :height="tableHeight" />
    </div>

    <!-- 单人工时统计 -->
    <div
      class="table-content"
      v-if="query.type == '4'"
      ref="singleDataRef"
      :class="{ 'use-vxe-loading': tableLoading }"
    >
      <el-tabs
        tab-position="left"
        style="height: 100%"
        class="demo-tabs"
        v-model="activeName"
        @tab-click="tabHandleClick"
      >
        <el-tab-pane
          :label="item?.username"
          :name="item?.username"
          :disabled="tableLoading"
          v-for="(item, index) in singleData"
          :key="item?.username + index"
        />
        <vxe-toolbar ref="xToolbar" class="xToolbar" />
        <vxe-grid v-bind="gridOptions" ref="TableRef" :height="height" />
      </el-tabs>
    </div>

    <!-- 导出Excel -->
    <el-dialog v-model="exportVisible" width="480" class="del-dialog">
      导出Excel

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="exportVisible = false" text class="clone">
            取消
          </el-button>
          <el-button
            color="#0c419a"
            :loading="exportLoading"
            @click="exportEvent"
          >
            确认
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { useElementSize } from '@vueuse/core'
import { cloneDeep } from 'lodash-es'
import { VxeTableInstance, VxeToolbarInstance } from 'vxe-table'

import { nextTick, onMounted, reactive, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import { Cascader, FormLabel, UserSelectSearch } from '@monorepo/ui'

import DatePickerWithFloatingLabel from '@/components/DatePickerWithFloatingLabel.vue'

import {
  userWorkTimeReport,
  wbsProgressReport,
  wbsReportTotal,
  workTimeReportTotal,
  workTypeModelList,
} from '@/api/workingHoursFilling/index'
import {
  UserWorkTimeReportRES,
  WbsReportTotalRES,
  WorkTimeReportTotalRES,
  WorkTypeModelList,
} from '@/api/workingHoursFilling/types'
import { useWorkingHours } from '@/store'

const props = withDefaults(defineProps<{ deptList: [] }>(), {
  deptList: () => [],
})

const singleDataRef = ref<HTMLElement>()

const { height } = useElementSize(singleDataRef)

const workingHoursStore = useWorkingHours()

const query = ref({
  type: '',
  time: '',
  model: '',
  userList: [],
})

const typeOptions = [
  { label: 'WBS工时统计', value: 1 },
  { label: 'WBS工期及进展统计表', value: 3 },
  { label: '分类工时', value: 2 },
  { label: '单人工时统计', value: 4 },
]

const activeName = ref('User')

const isShowModel = ref<boolean>(false)
watch([() => query.value.type], () => {
  if (query.value.type) {
    if (query.value.type[0] == '1' || query.value.type[0] == '3') {
      return (isShowModel.value = true)
    }
    isShowModel.value = false
  } else {
    isShowModel.value = false
  }
})

const modelOptions = ref<WorkTypeModelList[]>([])
const getModelList = async () => {
  const res = await workTypeModelList()
  modelOptions.value = res.info
}

const tableHeight = ref<number>(0)
const getHeight = () => {
  const parentNode = document.querySelector('.CalendarView-main')

  if (!parentNode) {
    return setTimeout(() => {
      getHeight()
    }, 100)
  }
  tableHeight.value = parentNode.clientHeight - 36 - 40 - 22
}
onMounted(() => {
  getModelList()
  getHeight()
})

/**
 * 获取列表
 */
const tableLoading = ref<boolean>(false)
const getList = async () => {
  let params: any = {
    styleId: null,
  }

  if (!query.value.type) {
    return ElMessage.warning('请选择类型')
  }
  if (query.value.type) {
    if (query.value.type[0] == '1' || query.value.type[0] == '3') {
      if (!query.value.model || !Array.isArray(query.value.model)) {
        return ElMessage.warning('请选择型号')
      } else {
        params.styleId = query.value.model[query.value.model.length - 1]
      }
    }
  }
  if (!query.value.time || !Array.isArray(query.value.time)) {
    return ElMessage.warning('请选择日期')
  }

  params = {
    endDate: query.value.time[1],
    startDate: query.value.time[0],
    styleId: params.styleId,
    userList: query.value.userList,
  }

  let res: any = null
  tableLoading.value = true
  // WBS 表格
  if (query.value.type[0] == '1') {
    res = await wbsReportTotal(params)
    if (res.info?.length) {
      setWBSTable(res.info)
    }
  }

  // 设置分类公式表格
  if (query.value.type[0] == '2') {
    res = await workTimeReportTotal(params.endDate, params.startDate)
    if (res.info?.length) {
      setWorkTimeReportTotal(res.info)
    }
  }

  // WBS 工期及进展统计表
  if (query.value.type[0] == '3') {
    res = await wbsProgressReport(params)
    if (res.info?.length) {
      setWBSDurationStatistics(res.info)
    }
  }

  // 单人工时统计
  if (query.value.type[0] == '4') {
    if (!params.userList.length) {
      tableLoading.value = false
      return ElMessage.warning('请选择用户')
    }

    res = await userWorkTimeReport(
      params.userList,
      params.endDate,
      params.startDate
    )
    if (res.status) {
      singleData.value = res.info
      setSingleTable(res.info)
    }
  }

  if (!res.info) {
    tableLoading.value = false
    return ElMessage.warning('暂无数据')
  }

  if (!res.status || !res.info.length) {
    gridOptions.data = []
    gridOptions.columns = [
      { type: 'seq', title: '序号', width: '100' },
      { field: '-', title: '任务名称' },
      { field: '-', title: '专业组' },
      { field: '-', title: '合计' },
      { field: '-', title: '-' },
    ]
  }
  tableLoading.value = false
}

const restGridOptions = () => {
  singleDataMap.value = {}
  singleData.value = []
  query.value.userList = []
  gridOptions.border = 'none'
  gridOptions.data = []
  gridOptions.columns = [
    { type: 'seq', title: '序号', width: '100' },
    { field: '-', title: '任务名称' },
    { field: '-', title: '专业组' },
  ]
}

// 单人工时统计
const singleData = ref<UserWorkTimeReportRES[]>()
// 单人工时统计Map 数据
const singleDataMap = ref<{ [key: string]: any }>({})
const setSingleTable = (res: UserWorkTimeReportRES[]) => {
  const generateMergedHeaders = (headers: any[], username: string) => {
    const row1 = headers[0]
    const row2 = headers[1]
    const row3 = headers[2]
    // 合并行
    const setMergeCell = (data) => {
      const mergeArr: number[] = []
      let mask = ''
      data.detailDataList.forEach((item: string) => {
        if (!mask) {
          mask = item
          mergeArr.push(1)
          return
        }
        if (mask == item) {
          mergeArr.push(mergeArr[mergeArr.length - 1])
          return
        }
        if (mask != item) {
          mask = item
          mergeArr.push(mergeArr[mergeArr.length - 1] + 1)
        }
      })

      return mergeArr
    }
    const mergeConfig1 = setMergeCell(row1)
    const mergeConfig2 = setMergeCell(row2)

    const columns = [
      { width: 100, title: row1.seqNo, field: 'seqNo' },
      { width: 100, title: row1.workTime, field: 'workTime' },
      { width: 150, title: row1.factWorkTimeTotal, field: 'factWorkTimeTotal' },
      { width: 100, title: row1.workTimeTotal, field: 'workTimeTotal' },

      ...row1.detailDataList
        .map((item, index) => {
          const row1Mack = mergeConfig1[index]
          if (row1Mack != mergeConfig1[index + 1]) {
            return {
              title: item,
              minWidth: '150',
              children: row2.detailDataList
                .map((i, _index) => {
                  const row2Mack = mergeConfig2[_index]
                  if (
                    mergeConfig1[_index] == row1Mack &&
                    row2Mack != mergeConfig2[_index + 1]
                  ) {
                    return {
                      title: i,
                      minWidth: '150',
                      children: row3.detailDataList
                        .map((n, _nIndex) => {
                          if (row2Mack == mergeConfig2[_nIndex]) {
                            return {
                              title: n,
                              minWidth: '150',
                              field: [`field${_nIndex}`],
                            }
                          }
                        })
                        .filter((i) => i),
                    }
                  }
                })
                .filter((i) => i),
            }
          }
        })
        .filter((i) => i),
    ]

    const tableData: any[] = []
    for (let i = 0; i < headers.length; i++) {
      if (i > 2) {
        const item = headers[i]
        if (item.workTimeTotal == '0') {
          item.workTimeTotal = '--'
        }
        const data = { ...item, username }

        item.detailDataList.forEach((value, index) => {
          data[`field${index}`] = value
        })
        tableData?.push(data)
      }
    }

    return {
      columns,
      data: tableData,
    }
  }

  singleDataMap.value = {}
  res.forEach((item) => {
    const data = generateMergedHeaders(item.reportVos, item.username)
    singleDataMap.value[item.username] = data
  })

  gridOptions.border = true

  if (res[0] && res[0].username) {
    // 设置默认选中
    nextTick(() => {
      activeName.value = res[0].username
      gridOptions.data = singleDataMap.value[res[0].username].data
      gridOptions.columns = singleDataMap.value[res[0].username].columns
    })
  }
}

const tabHandleClick = (tab: { paneName: string }, type?: string) => {
  console.log('🚀 ~ tabHandleClick ~ type:', type)
  tableLoading.value = true

  setTimeout(() => {
    const userName = tab.paneName
    if (singleDataMap.value[userName]) {
      gridOptions.data = singleDataMap.value[userName].data
      gridOptions.columns = singleDataMap.value[userName].columns
    }
  }, 10)
  if (type != 'auto') {
    setTimeout(() => {
      tableLoading.value = false
    }, 500)
  }
}

function transformWorkTimeTotal(
  data: WbsReportTotalRES[]
): WbsReportTotalRES[] {
  const transformItem = (item) => {
    // Transform workTimeTotal
    const transformed = {
      ...item,
      workTimeTotal: item.workTimeTotal == '0' ? '--' : item.workTimeTotal,
    }

    // Recursively transform children if they exist
    if (transformed.children && transformed.children.length > 0) {
      transformed.children = transformed.children.map((child) =>
        transformItem(child)
      )
    }

    return transformed
  }

  return data.map((item) => transformItem(item))
}

// WBS 表格
const setWBSTable = (data: WbsReportTotalRES[]) => {
  const info = transformWorkTimeTotal(data)
  const title = info[0]
  gridOptions.data = []
  gridOptions.border = 'none'
  gridOptions.cellClassName = ({ row, column }: any) => {
    if (
      column.field === 'workTimeDeviationPercent' &&
      row.workTimeDeviationWarning
    ) {
      return 'cell-warning-purple'
    }
  }
  gridOptions.columns = [
    {
      width: '150',
      title: '序号',
      treeNode: true,
      field: 'seqNo',
    },
    {
      title: title.taskName,
      field: 'taskName',
      minWidth: 100,
    },
    {
      title: title.techGroupList[0],
      field: 'techGroupList',
      minWidth: 150,
    },
    {
      title: '类型',
      field: 'workTypeName',
      minWidth: 150,
    },
    {
      title: '通用工时',
      field: 'generalEstimateWorkDuration',
      minWidth: 150,
    },
    {
      title: '估计工时',
      field: 'estimatedWorkDuration',
      minWidth: 150,
    },
    {
      title: title.workTimeTotal,
      field: 'workTimeTotal',
      minWidth: 150,
    },
    {
      title: '工时偏差百分比',
      field: 'workTimeDeviationPercent',
      minWidth: 150,
    },
    ...title.detailDataList.map((item, index) => ({
      title: item,
      field: `field${index}`,
      minWidth: 100,
    })),
  ]

  for (let i = 0; i < info.length; i++) {
    if (i) {
      const item = info[i]
      const data = { ...item }
      const deep = (children: any) => {
        children.forEach((n) => {
          n.detailDataList.forEach((item, _i) => {
            n[`field${_i}`] = item
          })
          if (n.children && n.children.length) {
            deep(n.children)
          }
        })
      }

      item.detailDataList.forEach((n, _i) => {
        data[`field${_i}`] = n
        console.log('🚀 ~ item.detailDataList.forEach ~ n:', n)
      })
      if (item.children && item.children.length) {
        deep(item.children)
      }
      gridOptions.data.push(data)
    }
  }
}

// 设置分类公式表格
const setWorkTimeReportTotal = (res: WorkTimeReportTotalRES[]) => {
  const row1 = res[0]
  const row2 = res[1]
  const row3 = res[2]
  // 合并行
  const setMergeCell = (data) => {
    const mergeArr: number[] = []
    let mask = ''
    data.detailDataList.forEach((item: string) => {
      if (!mask) {
        mask = item
        mergeArr.push(1)
        return
      }
      if (mask == item) {
        mergeArr.push(mergeArr[mergeArr.length - 1])
        return
      }
      if (mask != item) {
        mask = item
        mergeArr.push(mergeArr[mergeArr.length - 1] + 1)
      }
    })

    return mergeArr
  }
  const mergeConfig1 = setMergeCell(row1)
  const mergeConfig2 = setMergeCell(row2)

  gridOptions.border = true
  gridOptions.columns = [
    { width: 100, title: row1.seqNo, field: 'seqNo' },
    { width: 110, title: row1.mainDept, field: 'mainDept' },
    { width: 110, title: row1.subDept, field: 'subDept' },
    {
      width: 110,
      title: row1.techGroup,
      field: 'techGroup',
    },
    { width: 110, title: row1.userName, field: 'userName' },
    {
      width: 150,
      title: row1.workTimeTotal,
      field: 'workTimeTotal',
    },

    ...row1.detailDataList
      .map((item, index) => {
        const row1Mack = mergeConfig1[index]
        if (row1Mack != mergeConfig1[index + 1]) {
          return {
            title: item,
            minWidth: '150',
            children: row2.detailDataList
              .map((i, _index) => {
                const row2Mack = mergeConfig2[_index]
                if (
                  mergeConfig1[_index] == row1Mack &&
                  row2Mack != mergeConfig2[_index + 1]
                ) {
                  return {
                    title: i,
                    minWidth: '150',
                    children: row3.detailDataList
                      .map((n, _nIndex) => {
                        if (row2Mack == mergeConfig2[_nIndex]) {
                          return {
                            title: n,
                            minWidth: '150',
                            field: [`field${_nIndex}`],
                          }
                        }
                      })
                      .filter((i) => i),
                  }
                }
              })
              .filter((i) => i),
          }
        }
      })
      .filter((i) => i),
  ]

  gridOptions.data = []

  for (let i = 0; i < res.length; i++) {
    if (i > 2) {
      const item = res[i]
      if (item.workTimeTotal == '0') {
        item.workTimeTotal = '--'
      }
      const data = { ...item }

      item.detailDataList.forEach((value, index) => {
        data[`field${index}`] = value
      })
      gridOptions.data?.push(data)
    }
  }
}

function transformWorkTime(
  data: WorkTimeReportTotalRES[]
): WorkTimeReportTotalRES[] {
  const transformItem = (item) => {
    const transformed = {
      ...item,
      workTime: item.workTime == 0 ? '--' : item.workTime,
      workTimeOffset: item.workTimeOffset == 0 ? '--' : item.workTimeOffset,
      workDurationDeviationPercent: '12%',
    }

    if (transformed.children && transformed.children.length > 0) {
      transformed.children = transformed.children.map((child) =>
        transformItem(child)
      )
    }

    return transformed
  }

  return data.map((item) => transformItem(item))
}

// WBS 工期及进展统计表
const setWBSDurationStatistics = (data: WorkTimeReportTotalRES[]) => {
  const res = transformWorkTime(data)
  gridOptions.cellClassName = ({ row, column }: any) => {
    if (
      column.field === 'workDurationDeviationPercent' &&
      row.workDurationDeviationWarning
    ) {
      return 'cell-warning-purple'
    }
  }
  gridOptions.columns = [
    {
      type: 'seq',
      title: '序号',
      width: '100',
      field: 'seqNo',
    },
    { field: 'taskName', title: '任务名称', treeNode: true },
    { field: 'techGroupList', title: '专业/类型' },
    { field: 'firstStartTime', title: '最早开始时间' },
    { field: 'firstEndTime', title: '最早完成时间' },
    { field: 'lastStartTime', title: '最晚开始时间' },
    { field: 'lastEndTime', title: '最晚完成时间' },
    { field: 'startTime', title: '实际开始时间' },
    { field: 'endTime', title: '实际完成时间' },
    { field: 'plannedWorkDuration', title: '计划工期' },
    { field: 'workTime', title: '实际工期' },
    {
      field: 'workDurationDeviationPercent',
      title: '实际工期与计划工期偏差百分比',
    },
    { field: 'workTimeOffset', title: '完成时间偏差' },
    { field: 'handeUserList', title: '参与人员名单' },
  ]
  gridOptions.treeConfig = {
    childrenField: 'children',
    showLine: true,
  }

  gridOptions.data = res
}

const gridOptions = reactive<any>({
  height: 610,
  align: 'center',
  border: 'none',
  stripe: true,
  exportConfig: {
    sheetMethod(params: any) {
      const { worksheet, $table } = params
      const columns = $table?.getColumns() || []

      // 找到目标列的索引
      const findColumnIndex = (field: string) => {
        return columns.findIndex((col: any) => col.field === field)
      }

      const workDurationColIndex = findColumnIndex(
        'workDurationDeviationPercent'
      )
      const workTimeColIndex = findColumnIndex('workTimeDeviationPercent')

      // 如果没有目标列，直接返回
      if (workDurationColIndex < 0 && workTimeColIndex < 0) return

      // 扁平化表格数据（处理树形结构）
      const flatData: any[] = []
      const flattenData = (data: any[]) => {
        data.forEach((item) => {
          flatData.push(item)
          if (item.children?.length) {
            flattenData(item.children)
          }
        })
      }
      const tableData = $table?.getTableData().fullData || []
      flattenData(tableData)

      // 遍历 Excel 行（rowIndex 从 1 开始，第 1 行是表头）
      const headerRowCount = 1 // 表头行数
      worksheet.eachRow((excelRow: any, rowIndex: number) => {
        // 跳过表头
        if (rowIndex <= headerRowCount) return

        // 计算数据索引
        const dataIndex = rowIndex - headerRowCount - 1
        const rowData = flatData[dataIndex]

        if (!rowData) return

        // 检查 workDurationDeviationPercent 列
        if (workDurationColIndex >= 0 && rowData.workDurationDeviationWarning) {
          const cell = excelRow.getCell(workDurationColIndex + 1)
          cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFE6C8F0' },
          }
          cell.font = {
            color: { argb: 'FF7B1FA2' },
          }
        }

        // 检查 workTimeDeviationPercent 列
        if (workTimeColIndex >= 0 && rowData.workTimeDeviationWarning) {
          const cell = excelRow.getCell(workTimeColIndex + 1)
          cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFE6C8F0' },
          }
          cell.font = {
            color: { argb: 'FF7B1FA2' },
          }
        }
      })
    },
  },
  scrollY: { enabled: true },
  scrollX: { enabled: true },
  rowConfig: {
    isHover: true,
  },
  treeConfig: {
    childrenField: 'children',
    showLine: true,
  },
  columns: [
    { type: 'seq', title: '序号', width: '100' },
    { field: '-', title: '任务名称' },
    { field: '-', title: '专业组' },
    { field: '-', title: '合计' },
    { field: '-', title: '-' },
  ],
  data: [],
})

// 将表格和工具栏进行关联
const xToolbar = ref<VxeToolbarInstance>()
const TableRef = ref<VxeTableInstance>()
nextTick(() => {
  const $table = TableRef.value
  const $toolbar = xToolbar.value
  if (!$toolbar || !$table) return
  $table.connect($toolbar)
})

const exportVisible = ref<boolean>(false)
const exportLoading = ref<boolean>(false)

const exportEvent = () => {
  if (!TableRef.value) {
    return
  }

  // 判断是否是单人工时统计
  if (query.value.type[0] == '4') {
    if (!query.value.userList || !Array.isArray(query.value.userList)) {
      return ElMessage.warning('请选择人员')
    }

    return userWorkTimeReportExport()
  }
  TableRef.value.setAllTreeExpand(true)
  setTimeout(() => {
    let label = ''
    const getModelName = (list: any[], value: any) => {
      list.forEach((i: any) => {
        if (i.value == value) {
          label = i.label
        }
        if (i.children && i.children.length) {
          getModelName(i.children, value)
        }
      })
    }
    getModelName(
      modelOptions.value,
      query.value.model[query.value.model.length - 1]
    )

    const fileName =
      typeOptions.find((i) => i.value == Number(query.value.type))?.label +
      label +
      query.value.time[0] +
      '-' +
      query.value.time[1]

    TableRef.value?.exportData({
      filename: fileName,
      sheetName: 'Sheet1',
      type: 'xlsx',
    })

    exportVisible.value = false
  }, 1)
}

// 单人工时统计导出
const userWorkTimeReportExport = () => {
  Object.keys(singleDataMap.value).forEach((key, index) => {
    tableLoading.value = true
    setTimeout(() => {
      let label = ''
      const getModelName = (list: any, value: any) => {
        list.forEach((i: any) => {
          if (i.value == value) {
            label = i.label
          }
          if (i.children && i.children.length) {
            getModelName(i.children, value)
          }
        })
      }
      getModelName(
        modelOptions.value,
        query.value.model[query.value.model.length - 1]
      )
      const fileName =
        `${key} ` +
        typeOptions.find((i) => i.value == Number(query.value.type))?.label +
        label +
        query.value.time[0] +
        '-' +
        query.value.time[1]

      tabHandleClick(
        {
          paneName: key,
        },
        'auto'
      )

      setTimeout(() => {
        TableRef.value?.exportData({
          filename: fileName,
          sheetName: 'Sheet1',
          type: 'xlsx',
        })
        if (index == Object.keys(singleDataMap.value).length - 1) {
          setTimeout(() => {
            tabHandleClick(
              {
                paneName: activeName.value,
              },
              'auto'
            )
            tableLoading.value = false
          }, 3000)
        }
      }, 10)
    }, 3000 * index)
  })

  exportVisible.value = false
}

const backWorkingHours = () => {
  workingHoursStore.setIsShowWorkingHours(true)
  workingHoursStore.setIsShowExport(false)
  workingHoursStore.setClassifySetting(false)
}
</script>

<style scoped lang="scss">
.export {
  width: 100%;
  height: 100%;
}

:deep(.xToolbar) {
  position: absolute;
  top: 8px;
  right: 15px;
  z-index: 10;
  height: 34px;
  background-color: #f8f8f9;
  transform: translateY(50%);
}

:deep(.search-bar) {
  display: flex;
  align-items: center;
  margin-bottom: 22px;

  .left {
    display: flex;
    flex: 1;
    justify-content: flex-start;
    align-items: center;
  }

  .search-type,
  .search-model {
    width: 158px;
    height: 32px;
    margin-right: 32px;

    label {
      font-size: 12px;
    }

    .label-floating {
      font-size: 11px;
    }
  }

  input {
    font-size: 12px;
  }

  .el-input,
  .el-input__wrapper {
    height: 32px;
  }

  .label-floating {
    color: var(--working) !important;
  }

  .search-time {
    width: 280px;
    height: 32px;

    label {
      font-size: 12px;
    }

    .label-floating {
      font-size: 11px;
    }
  }
}

:deep(.table-content) {
  position: relative;
  width: 100%;
  height: calc(100% - 60px);

  /* 默认显示所有vxe-table的滚动条 */
  .vxe-table--body-wrapper {
    scrollbar-width: thin !important;

    &::-webkit-scrollbar {
      display: block;
      width: 10px !important;
      height: 10px !important;
      background-color: var(--bg-page) !important;
    }

    &::-webkit-scrollbar-thumb {
      background: var(--fill-darker) !important;
      border-radius: 10px;
    }

    &::-webkit-scrollbar-track {
      border-radius: 10px;
      box-shadow: inset 0 0 5px var(--form-label) !important;
    }
  }

  .vxe-header--column {
    background-color: var(--fill-base) !important;
    background-image:
      linear-gradient(#ebeef5, #ebeef5),
      linear-gradient(var(#ebeef5), var(#ebeef5));
  }

  .vxe-body--column {
    background-image: none !important;
  }

  .vxe-body--row.row--stripe {
    background-color: var(--fill-base) !important;
  }

  .el-tabs__header {
    margin-right: 0;
    border-top: 1px solid var(--form-border);
  }

  .cell-warning-purple {
    background-color: #e6c8f0 !important;
    color: #7b1fa2;
  }
}

:deep(.del-dialog) {
  --el-dialog-margin-top: 30vh;

  .el-dialog__body {
    font-size: 15px;
    font-style: normal;
    font-weight: 600;
    line-height: normal;
    letter-spacing: 0.09px;
  }

  .dialog-footer {
    .clone {
      color: #0c419a;
    }
  }
}

:deep(.vxe-table--scroll-x-virtual),
:deep(.vxe-table--scroll-y-virtual) {
  display: none;
}
</style>
