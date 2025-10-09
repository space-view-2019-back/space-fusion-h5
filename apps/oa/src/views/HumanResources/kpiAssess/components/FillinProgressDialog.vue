<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="false"
      :isFullScreen="true"
      destroy-on-close
      customClass="classify-dialog"
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">
            【 {{ examinePlan?.name }} 】评估进度
          </div>
        </div>
      </template>
      <!-- 替换空内容为 vxe-grid 动态表格 -->
      <div class="mt-[12px] h-[calc(100%-20px)]" ref="container">
        <div class="flex items-center justify-between"></div>

        <!-- 计划信息卡片 -->
        <div
          v-if="examinePlan"
          class="mt-[12px] rounded-[10px] bg-(--fill-base) p-[16px]"
        >
          <div class="flex flex-wrap items-center justify-between gap-[12px]">
            <div class="flex min-w-[280px] items-center">
              <div
                class="flex w-[100px] items-center text-sm font-bold text-(--text-primary)"
              >
                计划名称：
              </div>
              <div class="text-sm text-(--text-primary)">
                {{ examinePlan.name || '-' }}
              </div>
            </div>
            <div class="flex min-w-[280px] items-center">
              <div
                class="flex w-[100px] items-center text-sm font-bold text-(--text-primary)"
              >
                考核期：
              </div>
              <div class="text-sm text-(--text-primary)">
                {{ examinePlan.period || '-' }}
              </div>
            </div>
            <div class="flex min-w-[360px] items-center">
              <div
                class="flex w-[100px] items-center text-sm font-bold text-(--text-primary)"
              >
                评估日期：
              </div>
              <div class="text-sm text-(--text-primary)">
                {{ examinePlan.commentStartDate || '-' }}
                <span class="mx-[4px]">-</span>
                {{ examinePlan.commentEndDate || '-' }}
              </div>
            </div>
          </div>
        </div>

        <div class="mt-[12px]">
          <vxe-grid v-if="gridOptions" ref="gridRef" v-bind="gridOptions">
            <!-- 绩效等级展示 -->
            <template #userKpiLevel="{ row }">
              <span
                v-if="row.userKpiLevel === '已评估'"
                :class="getEvaluationStatusClass(row.userKpiLevel)"
              >
                {{ row.userKpiLevel }}
              </span>
              <Tag
                v-else
                :type="getLevelTagType(row.userKpiLevel)"
                size="small"
              >
                <span class="text-[#fff]">{{ row.userKpiLevel || '-' }}</span>
              </Tag>
            </template>
            <!-- 分数展示 -->
            <template #userKpiScore="{ row }">
              <span
                v-if="row.userKpiScore === '已评估'"
                :class="getEvaluationStatusClass(row.userKpiScore)"
              >
                {{ row.userKpiScore }}
              </span>
              <span v-else :class="getScoreClass(row.userKpiLevel)">
                {{ row.userKpiScore ?? '-' }}
              </span>
            </template>
            <!-- 已评估状态展示 -->
            <template #evaluationStatus="{ row, column }">
              <span :class="getEvaluationStatusClass(row[column.field])">
                {{ row[column.field] || '-' }}
              </span>
            </template>
          </vxe-grid>
        </div>
      </div>
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import { getKpiReportProcessProgressApi } from '@oa/api/kpiInd'
import { useElementSize } from '@vueuse/core'

import { computed, defineEmits, ref, watch } from 'vue'

import { BaseDialog, Tag } from '@monorepo/ui'

const container = ref<HTMLDivElement>()
const { height } = useElementSize(container)

const tableData = ref<any[]>([])
const titleList = ref<any[]>([])
const loading = ref(false)

const props = withDefaults(
  defineProps<{
    visible: boolean
    data: any
  }>(),
  {}
)

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
}>()

const _visible = ref(props.visible)
watch(_visible, (newVal) => {
  emit('update:visible', newVal)
  if (_visible.value) {
    getList()
  }
})

watch([() => props.visible], () => {
  _visible.value = props.visible
})

const examinePlan = ref<any>()
const getList = async () => {
  loading.value = true
  try {
    const res = await getKpiReportProcessProgressApi(props.data.id)
    if (res?.status && res.info) {
      tableData.value = res.info.detailList || []
      titleList.value = res.info.titleList || []
      examinePlan.value = res.info.examinePlanVo
    } else {
      tableData.value = []
      titleList.value = []
    }
  } finally {
    loading.value = false
  }
}

// 生成列配置（参考 Statistics.vue 的风格）
const generateColumns = (titles: any[]) => {
  const columns: any[] = []
  titles.forEach((title: any) => {
    if (title.hidden) return
    const column: any = {
      field: title.dataIndex,
      title: title.title,
      align: 'center',
      minWidth: 120,
      showOverflow: 'tooltip',
    }

    if (title.dataIndex === 'nickname') {
      column.minWidth = 160
      column.slots = { default: 'evaluationStatus' }
    } else if (title.dataIndex === 'position') {
      column.minWidth = 140
      column.slots = { default: 'evaluationStatus' }
    } else if (title.dataIndex?.includes('EVALUATION')) {
      column.minWidth = 160
      column.slots = { default: 'evaluationStatus' }
    } else if (title.dataIndex === 'userKpiScore') {
      column.minWidth = 100
      column.sortable = true
      column.fixed = 'right'
      column.slots = { default: 'userKpiScore' }
    } else if (title.dataIndex === 'userKpiLevel') {
      column.minWidth = 100
      column.fixed = 'right'
      column.slots = { default: 'userKpiLevel' }
    } else {
      // 为其他字段添加已评估状态显示
      column.slots = { default: 'evaluationStatus' }
    }

    columns.push(column)
  })
  return columns
}

// Grid 配置
const gridRef = ref()
const gridOptions = computed(() => {
  return {
    data: tableData.value,
    columns: generateColumns(titleList.value),
    border: true,
    stripe: true,
    height: height.value - 80,
    align: 'center' as const,
    loading: loading.value,
    rowConfig: { useKey: true, keyField: 'userKpiId', isHover: true },
    columnConfig: { resizable: true },
    scrollY: { enabled: true, gt: 10 },
    scrollX: { enabled: true },
    emptyRender: { name: 'NotData' },
  }
})

// 等级与分数样式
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

// 已评估状态样式
const getEvaluationStatusClass = (value: any) => {
  if (value === '已评估') {
    return 'text-green-600 font-semibold'
  }
  return ''
}
</script>

<style scoped lang="scss">
:deep(.custom-dialog) {
  .vxe-table--scroll-y-top-corner {
    display: none !important;
  }
  .right-footer {
    display: none !important;
  }
  .right-container {
    padding: 31px 64px;
    width: 100%;
    overflow: hidden;
    border-radius: 0 !important;
    background-color: var(--bg-page) !important;
    .vxe-table--header {
      border-bottom: 1px solid var(--border-dark) !important;
    }

    .vxe-table--body-inner-wrapper {
      background-color: var(--bg-page) !important;
    }
    .vxe-header--row {
      background-color: var(--bg-page) !important;
    }

    .vxe-cell {
      .el-tag--success {
        color: var(--success-color) !important;
        border: 1px solid var(--tag-border-success) !important;
      }
    }
  }
  .left-container {
    display: none;
  }
}

::deep(.classify-dialog) {
  &.custom-dialog-full-screen {
    .el-dialog {
      border-radius: 0 !important;
    }
  }
}

::deep(.vxe-table--scroll-x-handle) {
  &::-webkit-scrollbar {
    width: 10px !important;
    height: 10px !important;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--form-border) !important;
    border-radius: 10px;
  }
}

::deep(.btns) {
  button {
    margin-left: 0;
  }
}

::deep(.vxe-table--render-wrapper) {
  color: var(--text-primary);
  .vxe-header--column {
    background-color: var(--fill-light) !important;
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
</style>
