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
            {{ currentKpi.name }}
          </div>
        </div>
      </template>
      <div class="mt-[12px] h-[calc(100%-20px)]" ref="container">
        <div class="mt-[12px]">
          <vxe-grid ref="gridRef" v-bind="gridOptions">
            <template #nickname="{ row }">
              <Tag type="success" size="small" effect="plain">
                {{ row.nickname }}
              </Tag>
            </template>
            <template #deptId="{ row }">
              <Tag type="primary" size="small" effect="plain">
                {{ getDepartmentName(row.deptId) }}
              </Tag>
            </template>
            <template #userKpiLevel="{ row }">
              <Tag
                :type="getTagType(row.userKpiLevel)"
                size="small"
                effect="plain"
                v-if="row.userKpiLevel"
              >
                {{ row.userKpiLevel }}
              </Tag>
            </template>
            <template #operate="{ row }">
              <Button
                type="primary"
                size="small"
                text
                @click="handleDetail(row)"
                v-auth="['详情', route]"
              >
                查看考核明细
              </Button>
            </template>
          </vxe-grid>
        </div>
      </div>
    </BaseDialog>

    <ExamineAssessDialog
      v-model:visible="examineAssessDialogVisible"
      showType="view"
    />
  </div>
</template>

<script setup lang="ts">
import { Search } from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'

import {
  computed,
  defineEmits,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { BaseDialog, Button, Input, Tag } from '@monorepo/ui'

import { examPlanStatisticsApi, kpiUserDetailApi } from '@oa/api/kpiInd'
import { useKpiIndStore } from '@oa/store/modules/kpiInd'
import eventbus from '@oa/utils/eventbus'

import ExamineAssessDialog from './ExamineAssessDialog.vue'

const KpiIndStore = useKpiIndStore()
const examineAssessDialogVisible = ref(false)

const getDepartmentName = (id: string) => {
  return KpiIndStore.deptListMap[id]?.deptName
}

const container = ref<HTMLDivElement>()
const { height } = useElementSize(container)

const props = withDefaults(
  defineProps<{
    visible: boolean
  }>(),
  {}
)

const route = useRoute()

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
}>()

const _visible = ref(props.visible)
watch(_visible, (newVal) => {
  emit('update:visible', newVal)
})

watch([() => props.visible], () => {
  _visible.value = props.visible
})

interface RowVO {
  id: number
  name: string
  role: string
  sex: string
  age: number
  address: string
}

// 动态生成列配置
const generateColumns = (titleList: any) => {
  const columns: any[] = []
  titleList.forEach((title: any) => {
    // 普通列
    const column = {
      field: title.dataIndex,
      title: title.title,
      visible: !title.hidden,
    }

    if (title.dataIndex == 'nickname') {
      // @ts-ignore
      column.slots = { default: 'nickname' }
    }

    if (title.dataIndex == 'deptId') {
      // @ts-ignore
      column.slots = { default: 'deptId' }
    }

    if (title.dataIndex == 'userKpiLevel') {
      // @ts-ignore
      column.slots = { default: 'userKpiLevel' }
    }

    columns.push(column)
  })
  columns.push({
    field: 'operate',
    title: '操作',
    width: 200,
    slots: { default: 'operate' },
  })

  return columns
}

// 计算合并单元格
const mergeCells = computed(() => {
  const merges: any[] = []
  const data = _data.value.detailList

  if (data.length === 0) return merges

  // 改为基于 categoryName 进行合并
  let startRow = 0

  // for (let i = 1; i <= data.length; i++) {
  //   // 检查 categoryName 是否相同
  //   if (i === data.length) {
  //     const rowCount = i - startRow
  //     if (rowCount > 1) {
  //       merges.push({
  //         row: startRow,
  //         col: 0, // 合并第一列（categoryName 列）
  //         rowspan: rowCount,
  //         colspan: 1,
  //       })
  //     }

  //     if (i < data.length) {
  //       startRow = i
  //     }
  //   }
  // }

  return merges
})

const getTagType = (level: string) => {
  if (level == 'A') {
    return 'success'
  }
  if (level == 'B') {
    return 'primary'
  }
  if (level == 'C') {
    return 'info'
  }
  return 'danger'
}

// Grid 配置
const gridOptions = computed(() => {
  return {
    data: _data.value.detailList,
    columns: generateColumns(_data.value.titleList),
    border: false,
    stripe: true,
    align: 'center',
    height: height.value,
    rowConfig: {
      useKey: true,
      keyField: 'id',
      isHover: true,
    },
    columnConfig: {
      resizable: false,
    },

    scrollY: {
      enabled: true,
    },
  }
})

const _data = ref<any>({
  titleList: [],
  detailList: [],
  footList: [],
})
const getList = async () => {
  const res = await examPlanStatisticsApi({
    kpiPlanId: currentKpi.value.id,
  })
  if (res.status) {
    _data.value = res.info
  }
}

const handleDetail = async (row: any) => {
  const res = await kpiUserDetailApi({
    id: row.userKpiDetailLastId,
    queryType: '2',
  })
  if (res.status) {
    eventbus.$emit('editIndicator', { ...res.info, id: row.id })
  }
}

const currentKpi = ref<any>({})
onMounted(() => {
  eventbus.$on('statisticsDialog', (data: any) => {
    currentKpi.value = data
    getList()
    _visible.value = true
  })
})

onBeforeUnmount(() => {
  eventbus.$off('statisticsDialog')
})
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
    display: none !important;
  }
}

:deep(.classify-dialog) {
  &.custom-dialog-full-screen {
    .el-dialog {
      border-radius: 0 !important;
    }
  }
}

:deep(.vxe-table--scroll-x-handle) {
  &::-webkit-scrollbar {
    width: 10px !important;
    height: 10px !important;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--form-border) !important;
    border-radius: 10px;
  }
}

:deep(.btns) {
  button {
    margin-left: 0;
  }
}

:deep(.vxe-table) {
  background-color: transparent !important;

  .vxe-header--row {
    background-color: transparent !important;
  }

  .vxe-table--border-line {
    border-color: transparent !important;
  }

  .vxe-table--render-wrapper {
    background-color: transparent !important;
    border-color: transparent !important;

    .vxe-table--body {
      background-color: transparent !important;
      border-color: transparent !important;
    }
  }
}
</style>
