<template>
  <div class="table-container" ref="tableContainer">
    <vxe-table
      stripe
      border="inner"
      show-overflow
      show-header-overflow
      ref="xTable"
      height="100%"
      :data="tableData"
      :row-config="{ isCurrent: true, isHover: true, useKey: true, height: 60 }"
      :column-config="{ resizable: true }"
      :expand-config="{ expandAll: true }"
      :loading="tableLoading"
      :sort-config="{ trigger: 'cell' }"
      align="center"
    >
      <vxe-column type="expand" width="60">
        <template #content="{ row }">
          <div class="expand-content">
            <div class="expand-header">
              <h4>报表详情</h4>
            </div>
            <div class="nodes-table-container">
              <vxe-grid
                v-if="row.reportData && row.reportData.length > 0"
                :columns="getReportColumns(row.reportData)"
                :data="getReportData(row.reportData)"
                border="inner"
                stripe
                align="center"
                :show-header="false"
              />
              <div v-else class="no-nodes">
                <span>暂无报表信息</span>
              </div>
            </div>
          </div>
        </template>
      </vxe-column>
      <vxe-column type="seq" width="70" fixed="left" title="序号" />
      <vxe-column field="schemeName" title="方案名称" min-width="150" />
      <vxe-column field="processStatus" title="流程状态" min-width="100">
        <template #default="{ row }">
          <Tag :type="getStatusType(row.processStatus)">
            {{ getStatus(row.processStatus) }}
          </Tag>
        </template>
      </vxe-column>
      <vxe-column field="createdBy" title="创建人" min-width="120">
        <template #default="{ row }">
          <Tag type="primary" effect="plain" size="small">
            {{ getLeaderName(row.createdBy) }}
          </Tag>
        </template>
      </vxe-column>
      <vxe-column field="versionId" title="版本号" min-width="180" />
      <vxe-column field="createdAt" title="创建时间" min-width="180" />
    </vxe-table>
  </div>
  <div class="pagination-container">
    <Pagination
      v-model:current-page="current"
      v-model:page-size="pageSize"
      :total="total"
      :page-sizes="[10, 20, 30]"
      @change="updateTable"
    />
  </div>
</template>

<script lang="ts" setup>
import {
  getReceivableSchemeListApi,
  getReceivableSchemeReportApi,
  SchemeQueryVO,
} from '@bizOps/api/receivableScheme'
import { ProcessStatus, ProcessStatusMap } from '@oa/views/H5/enum'
import { VxeTableInstance } from 'vxe-table'

import { nextTick, onMounted, onUnmounted, ref } from 'vue'

import { Pagination, Tag } from '@monorepo/ui'

import { useUserStore } from '@/store'
import eventbus from '@/utils/eventbus'

const userStore = useUserStore()
const xTable = ref<VxeTableInstance>()
const tableContainer = ref<HTMLElement>()

const current = ref(1)
const pageSize = ref(10)
const total = ref(0)
const searchParams = ref<any>({})

onMounted(async () => {
  eventbus.$on('searchReceivableReportScheme', async (params: any) => {
    searchParams.value = params
    current.value = 1
    await updateTable()
  })
  await updateTable()
})

onUnmounted(() => {
  eventbus.$off('searchReceivableReportScheme')
})

/**
 * 更新表格数据
 */
const tableLoading = ref(false)
const tableData = ref<SchemeQueryVO[]>([])
const updateTable = async () => {
  tableLoading.value = true
  try {
    const { status, info } = await getReceivableSchemeListApi({
      current: current.value,
      size: pageSize.value,
      ...searchParams.value,
    } as any)
    if (status) {
      tableData.value = info?.records || []
      // 等待所有 reportData 加载完成
      await Promise.all(
        tableData.value.map(async (item) => {
          const { status, info } = await getReceivableSchemeReportApi(item.id!)
          if (status) {
            item.reportData = info?.dataList || []
          }
        })
      )
      console.log(tableData.value)
      total.value = info?.total || 0
      // 等待 DOM 更新后展开所有行
      await nextTick()
      xTable.value?.setAllRowExpand(true)
    }
  } catch (error) {
    console.error('获取收款方案列表失败:', error)
  } finally {
    tableLoading.value = false
  }
}

type TagType = 'primary' | 'success' | 'warning' | 'info' | 'danger'

/**
 * 获取流程状态文本
 */
const getStatus = (status: ProcessStatus): string => {
  return ProcessStatusMap[status] || String(status)
}

const getStatusType = (status: ProcessStatus): TagType => {
  const statusTypeMap: Record<ProcessStatus, TagType> = {
    [ProcessStatus.COMPLETED]: 'success',
    [ProcessStatus.REJECTED]: 'danger',
    [ProcessStatus.IN_PROGRESS]: 'primary',
    [ProcessStatus.UN_START]: 'info',
    [ProcessStatus.REVOKED]: 'warning',
  }
  return statusTypeMap[status] || 'warning'
}
/**
 * 获取负责人姓名
 */
const getLeaderName = (leaderId: string | number) => {
  return userStore.idNicknameMap[leaderId] || '未知'
}

/**
 * 动态生成报表列配置
 */
const getReportColumns = (reportData: string[][]) => {
  if (!reportData || reportData.length === 0) return []

  const colCount = reportData[0].length
  const columns: any[] = []

  // 第一列作为标题列
  columns.push({
    title: '序号',
    width: 80,
    fixed: 'left',
    type: 'seq',
  })

  // 根据第一行数据生成其余列
  for (let i = 0; i < colCount; i++) {
    columns.push({
      field: `col${i}`,
      title: `列${i}`,
      minWidth: 120,
    })
  }

  return columns
}

/**
 * 将reportData转换为表格数据格式
 */
const getReportData = (reportData: string[][]) => {
  if (!reportData || reportData.length === 0) return []

  // 从第二行开始作为数据行（第一行作为列标题）
  return reportData.map((row, index) => {
    const rowData: any = { _id: index }
    row.forEach((cell, cellIndex) => {
      rowData[`col${cellIndex}`] = cell
    })
    return rowData
  })
}
</script>

<style lang="scss" scoped>
.table-container {
  flex: 1;
  overflow: hidden;
  border-top-left-radius: 8px;
  border-top-right-radius: 8px;
  margin-top: 8px;
}

.pagination-container {
  display: flex;
  justify-content: center;
  align-items: center;
  border-bottom-left-radius: 8px;
  border-bottom-right-radius: 8px;
  padding: 8px;
  background-color: var(--fill-dark);
}

:deep(.amount) {
  font-weight: 600;
  color: var(--primary-color);
}

.expand-content {
  padding: 8px 16px;
  background-color: var(--fill-light);
  border-radius: 8px;
  margin: 8px 16px;

  .expand-header {
    margin-bottom: 8px;
    display: flex;
    justify-content: space-between;
    align-items: center;

    h4 {
      margin: 0;
      color: var(--text-primary);
      font-size: 14px;
      font-weight: 600;
    }
  }

  .nodes-table-container {
    :deep(.amount) {
      font-weight: 600;
      color: var(--primary-color);
    }

    .node-actions {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
    }

    // vxe-table 样式覆盖
    :deep(.vxe-table) {
      .vxe-table--body-wrapper {
        min-height: 40px !important;
      }
    }
  }

  .no-nodes {
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 32px;
    color: var(--text-placeholder);
    font-size: 14px;
    background-color: var(--fill-blank);
    border-radius: 8px;
    border: 1px solid var(--fill-light);
  }
}

.approval-info-dialog {
  :deep(.el-dialog__body) {
    height: auto;
    max-height: calc(60vh - 120px);
    min-height: 300px;
    overflow-y: auto;
    padding: 20px;
  }
}
</style>
