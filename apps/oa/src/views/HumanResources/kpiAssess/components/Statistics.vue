<template>
  <div ref="questionBankContainer">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-[10px]">
        <div class="w-[200px]">
          <UserSelectSearch
            v-model="searchForm.user"
            :options="KpiInd.userSelect"
            :Base="KpiInd"
            :userDialogTitle="`员工`"
            :inputFull="true"
            :size="`small`"
            :leftBorderRadius="true"
          />
        </div>

        <div class="w-[360px]">
          <DatePicker
            v-model="searchForm.time"
            required
            type="daterange"
            range-separator="至"
            start-placeholder="考核开始时间"
            end-placeholder="考核结束时间"
            value-format="YYYY-MM-DD"
            format="YYYY-MM-DD"
            date-format="YYYY-MM-DD"
            size="small"
            style="width: 360px"
            clearable
          />
        </div>

        <div>
          <Button size="small" @click="getList">
            <svg-icon
              icon-class="refresh"
              size="12"
              color="var(--icon-primary)"
            />
          </Button>
        </div>
      </div>

      <div class="flex items-center gap-[10px]">
        <vxe-toolbar ref="toolbarRef" size="small">
          <template #tools>
            <Button size="small" @click="handleExport">
              <svg-icon
                icon-class="导出"
                size="12"
                color="var(--icon-primary)"
              />
              <span class="ml-[6px]">导出</span>
            </Button>
          </template>
        </vxe-toolbar>
      </div>
    </div>

    <div class="mt-[8px]">
      <vxe-grid ref="gridRef" class="statistics-table" v-bind="gridOptions">
        <!-- 自定义绩效等级显示 -->
        <template #userKpiLevel="{ row }">
          <Tag :type="getLevelTagType(row.userKpiLevel)" size="small">
            {{ row.userKpiLevel || '-' }}
          </Tag>
        </template>

        <!-- 自定义分数显示 -->
        <template #userKpiScore="{ row }">
          <span :class="getScoreClass(row.userKpiLevel)">
            {{ row.userKpiScore || '-' }}
          </span>
        </template>

        <!-- 操作按钮 -->
        <template #actions="{ row }">
          <Button
            size="small"
            type="primary"
            :disabled="!row.userKpiDetailLastId"
            v-if="row.userKpiDetailLastId"
            @click="handleViewDetail(row)"
          >
            详情
          </Button>
        </template>
      </vxe-grid>
    </div>

    <ExamineAssessDialog
      v-model:visible="detailDialogVisible"
      showType="view"
    />
  </div>
</template>

<script setup lang="ts">
import { useElementSize } from '@vueuse/core'
import type { VxeTablePropTypes } from 'vxe-table'

import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import {
  Button,
  Cascader,
  ConfirmDialog,
  DatePicker,
  Input,
  Select,
  SelectOption,
  Switch,
  Tag,
  UserSelectSearch,
} from '@monorepo/ui'

import { getKpiReportApi, kpiUserDetailApi } from '@oa/api/kpiInd'
import { useKpiIndStore } from '@oa/store/modules/kpiInd'
import eventbus from '@oa/utils/eventbus'

import ExamineAssessDialog from './ExamineAssessDialog.vue'

const KpiInd = useKpiIndStore()

const searchForm = ref({
  user: [],
  time: [],
})

const questionBankContainer = ref<HTMLDivElement>()

const { height } = useElementSize(questionBankContainer)

const loading = ref(false)

const tableData = ref<any[]>([])
const titleList = ref<any[]>([])

// 动态生成列配置
const generateColumns = (titleList: any[]) => {
  const columns: any[] = []

  titleList.forEach((title: any) => {
    if (title.hidden) return // 跳过隐藏的列

    const column: any = {
      field: title.dataIndex,
      title: title.title,
      align: 'center',
      minWidth: 120,
      showOverflow: 'tooltip',
    }

    // 根据字段类型设置特殊配置
    if (title.dataIndex === 'rankNo') {
      column.width = 150
      column.sortable = true
    } else if (title.dataIndex === 'planName') {
      column.minWidth = 250
      column.showOverflow = 'title'
    } else if (title.dataIndex === 'nickname') {
      column.width = 120
    } else if (title.dataIndex === 'position') {
      column.width = 120
    } else if (title.dataIndex.includes('EVALUATION')) {
      column.width = 150
    } else if (title.dataIndex === 'userKpiScore') {
      column.sortable = true
      column.width = 100
      column.fixed = 'right'
      column.slots = { default: 'userKpiScore' }
    } else if (title.dataIndex === 'userKpiLevel') {
      column.width = 100
      column.fixed = 'right'
      column.slots = { default: 'userKpiLevel' }
    }

    columns.push(column)
  })

  // 添加操作列
  columns.push({
    field: 'actions',
    title: '操作',
    width: 80,
    align: 'center',
    fixed: 'right',
    slots: { default: 'actions' },
  })

  return columns
}

// Grid配置
const gridOptions = computed(() => {
  return {
    data: tableData.value,
    columns: generateColumns(titleList.value),
    border: true,
    stripe: true,
    height: height.value - 50,
    align: 'center' as const,
    loading: loading.value,
    rowConfig: {
      useKey: true,
      keyField: 'rankNo',
      isHover: true,
    },
    columnConfig: {
      resizable: true,
    },
    scrollY: {
      enabled: true,
      gt: 10,
    },
    scrollX: {
      enabled: true,
    },
    emptyRender: {
      name: 'NotData',
    },
    exportConfig: exportConfig,
  }
})

// 获取绩效等级标签类型
const getLevelTagType = (level: string) => {
  switch (level) {
    case 'A':
      return 'success'
    case 'B':
      return 'primary'
    case 'C':
      return 'warning'
    case 'D':
      return 'danger'
    default:
      return 'info'
  }
}

// 获取分数样式类
const getScoreClass = (userKpiLevel: string) => {
  switch (userKpiLevel) {
    case 'A':
      return 'text-green-600 font-bold'
    case 'B':
      return 'text-blue-600 font-semibold'
    case 'C':
      return 'text-orange-600'
    case 'D':
      return 'text-red-600'
    default:
      return ''
  }
}

const gridRef = ref()
const toolbarRef = ref()

// 导出配置
const exportConfig = reactive<VxeTablePropTypes.ExportConfig>({
  filename: `KPI统计报表_${new Date().toISOString().slice(0, 10)}`,
  sheetName: 'KPI统计数据',
})

// 处理导出
const handleExport = () => {
  const $grid = gridRef.value
  if ($grid) {
    $grid.openExport()
  }
}

// 处理详情查看
const detailDialogVisible = ref(false)

const handleViewDetail = async (row: any) => {
  if (!row.userKpiDetailLastId) {
    ElMessage.warning('该记录没有详情数据')
    return
  }

  const res = await kpiUserDetailApi({
    id: row.userKpiDetailLastId,
    queryType: '2',
  })
  if (res.status) {
    eventbus.$emit('editIndicator', { ...res.info, id: row.id })
  }
}

const getList = async () => {
  loading.value = true
  try {
    const res = await getKpiReportApi({
      userIdList: searchForm.value.user,
      examDateStart: (searchForm.value.time && searchForm.value.time[0]) || '',
      examDateEnd: (searchForm.value.time && searchForm.value.time[1]) || '',
    })

    if (res.status && res.info) {
      tableData.value = res.info.detailList || []
      titleList.value = res.info.titleList || []
    }
  } catch (error) {
    console.error('获取数据失败:', error)
  } finally {
    loading.value = false
  }
}

watch(
  [() => searchForm.value],
  () => {
    getList()
  },
  { immediate: true, deep: true }
)
</script>

<style scoped lang="scss">
.statistics-table {
  background-color: var(--fill-dark);
  :deep(.vxe-cell) {
    height: auto !important;
  }

  :deep(.vxe-table--render-wrapper) {
    color: var(--text-primary);
    background-color: var(--fill-dark);

    .vxe-header--column {
      background-color: var(--info-color);
    }

    .vxe-table--header-inner-wrapper {
      background-color: var(--fill-dark);
    }

    .vxe-table--body-inner-wrapper {
      background-color: var(--fill-dark);
    }

    .vxe-table--scroll-y-virtual {
      display: none;
    }
  }

  // 表格滚动条样式
  :deep(.vxe-table--body-wrapper) {
    &::-webkit-scrollbar {
      width: 8px !important;
      height: 8px !important;
    }

    &::-webkit-scrollbar-thumb {
      background: var(--text-placeholder) !important;
      border-radius: 4px;
    }

    &::-webkit-scrollbar-track {
      background: var(--fill-light) !important;
    }
  }
}

:deep(.btns) {
  button {
    margin-left: 5px;
  }
}
</style>
