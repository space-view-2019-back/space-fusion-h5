<template>
  <Dialog
    v-model:visible="visible"
    width="1500"
    title="版本列表"
    :close-on-click-modal="false"
    destroy-on-close
  >
    <div class="version-list-container">
      <div class="flex-1">
        <!-- 表格 -->
        <vxe-table
          stripe
          border="inner"
          show-overflow
          show-header-overflow
          ref="xTable"
          max-height="100%"
          :data="tableData"
          :row-config="{ isCurrent: true, isHover: true }"
          :column-config="{ resizable: true }"
          :loading="tableLoading"
          align="center"
        >
          <vxe-column type="seq" width="70" fixed="left" title="序号" />
          <vxe-column field="versionData.id" title="版本号" width="170" />
          <vxe-column field="createdAt" title="版本时间" min-width="150" />
          <vxe-column title="类型" width="120">
            <template #default="{ row }">
              <Tag :type="row.handleType === 1 ? 'primary' : 'warning'">
                {{ row.handleType === 1 ? '数据更新' : '审批回退' }}
              </Tag>
            </template>
          </vxe-column>

          <template v-if="versionType === VersionTypeEnum.RECEIVABLE_PLAN_MAIN">
            <vxe-column title="计划名称" min-width="200">
              <template #default="{ row }">
                <div class="flex h-full flex-col">
                  <div>{{ row.versionData.schemeName }}</div>
                  <div
                    class="!text-(--text-placeholder)"
                    v-if="getDiffValue(row, 'schemeName')"
                  >
                    {{ getDiffValue(row, 'schemeName') }}
                  </div>
                </div>
              </template>
            </vxe-column>
            <vxe-column
              field="versionData.schemeStartDate"
              title="计划开始时间"
              width="130"
            >
              <template #default="{ row }">
                <div class="flex h-full flex-col">
                  <div>{{ row.versionData.schemeStartDate }}</div>
                  <div
                    class="!text-(--text-placeholder)"
                    v-if="getDiffValue(row, 'schemeStartDate')"
                  >
                    {{ getDiffValue(row, 'schemeStartDate') }}
                  </div>
                </div>
              </template>
            </vxe-column>
            <vxe-column
              field="versionData.schemeEndDate"
              title="计划结束时间"
              width="130"
            >
              <template #default="{ row }">
                <div class="flex h-full flex-col">
                  <div>{{ row.versionData.schemeEndDate }}</div>
                  <div
                    class="!text-(--text-placeholder)"
                    v-if="getDiffValue(row, 'schemeEndDate')"
                  >
                    {{ getDiffValue(row, 'schemeEndDate') }}
                  </div>
                </div>
              </template>
            </vxe-column>
          </template>
          <template
            v-else-if="versionType === VersionTypeEnum.RECEIVABLE_PLAN_NODE"
          >
            <vxe-column
              field="versionData.planContent"
              title="节点名称"
              min-width="200"
            >
              <template #default="{ row }">
                <div class="flex h-full flex-col">
                  <div>{{ row.versionData.planContent }}</div>
                  <div
                    class="!text-(--text-placeholder)"
                    v-if="getDiffValue(row, 'planContent')"
                  >
                    {{ getDiffValue(row, 'planContent') }}
                  </div>
                </div>
              </template>
            </vxe-column>
            <vxe-column
              field="versionData.endDate"
              title="计划时间"
              width="120"
            >
              <template #default="{ row }">
                <div class="flex h-full flex-col">
                  <div>{{ row.versionData.endDate }}</div>
                  <div
                    class="!text-(--text-placeholder)"
                    v-if="getDiffValue(row, 'endDate')"
                  >
                    {{ getDiffValue(row, 'endDate') }}
                  </div>
                </div>
              </template>
            </vxe-column>
            <vxe-column
              field="versionData.completeEndDate"
              title="完成时间"
              width="120"
            >
              <template #default="{ row }">
                <div class="flex h-full flex-col">
                  <div>{{ row.versionData.completeEndDate }}</div>
                  <div
                    class="!text-(--text-placeholder)"
                    v-if="getDiffValue(row, 'completeEndDate')"
                  >
                    {{ getDiffValue(row, 'completeEndDate') }}
                  </div>
                </div>
              </template>
            </vxe-column>
            <vxe-column
              field="nodeAmount"
              title="节点金额(万元)"
              min-width="120"
            >
              <template #default="{ row }">
                <div class="flex h-full flex-col">
                  <div>{{ row.versionData.nodeAmount }}</div>
                  <div
                    class="!text-(--text-placeholder)"
                    v-if="getDiffValue(row, 'nodeAmount')"
                  >
                    {{ getDiffValue(row, 'nodeAmount') }}
                  </div>
                </div>
              </template>
            </vxe-column>

            <vxe-column
              field="versionData.responsiblePersonUser"
              title="责任人"
              min-width="120"
            >
              <template #default="{ row }">
                <div class="flex h-full flex-col">
                  <div>{{ row.versionData.responsiblePersonUser || '-' }}</div>
                  <div
                    class="!text-(--text-placeholder)"
                    v-if="getDiffValue(row, 'responsiblePersonUser')"
                  >
                    {{ getDiffValue(row, 'responsiblePersonUser') }}
                  </div>
                </div>
              </template>
            </vxe-column>
          </template>
          <vxe-column title="状态" width="80">
            <template #default="{ row }">
              <Tag
                v-if="row.changeData.operationType"
                :type="getOperationType(row.changeData.operationType).type"
                size="small"
              >
                {{ getOperationType(row.changeData.operationType).text }}
              </Tag>
            </template>
          </vxe-column>
        </vxe-table>
      </div>

      <!-- 分页 -->
      <div class="pagination-container">
        <Pagination
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.size"
          :page-sizes="[10, 20, 30]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @change="handleChange"
        />
      </div>
    </div>
  </Dialog>
</template>

<script lang="ts" setup>
import { onBeforeUnmount, onMounted, reactive, ref } from 'vue'

import { Dialog, Pagination, Tag } from '@monorepo/ui'

import {
  DataVersionQueryDTO,
  getDataVersionListApi,
  VersionTypeEnum,
} from '@/api/data-version'
import eventbus from '@/utils/eventbus'

// 对话框可见性
const visible = ref(false)
const tableLoading = ref(false)
const xTable = ref()

// 分页参数
const pagination = reactive({
  current: 1,
  size: 10,
  total: 0,
})

// 当前数据 ID
const id = ref<string>('')

// 表格数据
const tableData = ref<any[]>([])

// 版本类型
const versionType = ref<VersionTypeEnum>()

/**
 * 解析版本数据（提取公共逻辑）
 */
const parseVersionData = (item: any) => {
  try {
    const changeData = JSON.parse(item.changeData || '{}')
    const versionData = JSON.parse(item.versionData || '{}')
    return {
      ...item,
      changeData,
      versionData,
    }
  } catch (error) {
    console.error('解析版本数据失败:', error)
    return {
      ...item,
      changeData: {},
      versionData: {},
    }
  }
}

/**
 * 获取版本列表数据
 */
const getVersionList = async () => {
  if (!id.value) return

  try {
    tableLoading.value = true
    const params: DataVersionQueryDTO = {
      dataId: id.value,
      current: pagination.current,
      size: pagination.size,
    }

    const { status, info } = await getDataVersionListApi(params)
    if (status && info?.records) {
      tableData.value = info.records.map(parseVersionData)
      pagination.total = info.total || 0
    }
  } catch (error) {
    console.error('获取版本列表失败:', error)
    tableData.value = []
  } finally {
    tableLoading.value = false
  }
}

/**
 * 分页变化处理
 */
const handleChange = (current: number, size: number) => {
  pagination.current = current
  pagination.size = size
  getVersionList()
}
type TagType = 'primary' | 'success' | 'warning' | 'info' | 'danger'

// 操作类型映射
const OPERATION_TYPE_MAP: Record<number, { type: TagType; text: string }> = {
  0: { type: 'info', text: '无变化' },
  1: { type: 'success', text: '新增' },
  2: { type: 'primary', text: '编辑' },
  3: { type: 'danger', text: '删除' },
}

/**
 * 获取操作类型信息
 */
const getOperationType = (
  operationType: number
): { type: TagType; text: string } => {
  return OPERATION_TYPE_MAP[operationType] || OPERATION_TYPE_MAP[0]
}

/**
 * 打开对话框
 */
const openDialog = (data: {
  id: string
  info: DataVersionQueryDTO
  versionType: VersionTypeEnum
}) => {
  if (!data?.id || !data?.versionType) {
    console.error('打开版本列表对话框参数错误')
    return
  }

  // 初始化数据
  id.value = data.id
  versionType.value = data.versionType
  tableData.value = (data.info?.records ?? []).map(parseVersionData)
  pagination.total = data.info?.total || 0
  pagination.current = 1
  pagination.size = 10

  visible.value = true
}

/**
 * 获取差异数据的值
 */
const getDiffValue = (row: any, field: string): string => {
  return row.changeData?.jsonData?.[field] || ''
}

/**
 * 注册事件监听
 */
onMounted(() => {
  eventbus.$on('openVersionListDialog', openDialog)
})

/**
 * 清理事件监听
 */
onBeforeUnmount(() => {
  eventbus.$off('openVersionListDialog')
})
</script>

<style lang="scss" scoped>
:deep(.el-dialog) {
  margin-top: 10vh;
}

:deep(.el-dialog__body) {
  height: calc(80vh - 120px);
  overflow-y: auto;
  padding: 0 20px;
}

// vxe-table 样式覆盖
:deep(.vxe-table .vxe-table--body-wrapper) {
  min-height: 40px !important;
}

.version-list-container {
  height: 100%;
  display: flex;
  flex-direction: column;

  .pagination-container {
    margin-top: 16px;
    display: flex;
    justify-content: center;
  }
}
</style>
