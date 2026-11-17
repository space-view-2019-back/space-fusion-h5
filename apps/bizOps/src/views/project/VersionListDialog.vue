<template>
  <Dialog
    v-model:visible="visible"
    title="版本列表"
    :close-on-click-modal="false"
    destroy-on-close
    fullscreen
    body-class="project-version-list-dialog-body"
  >
    <div class="version-list-container">
      <div class="table-wrap" ref="tableContainer">
        <!-- 表格 -->
        <vxe-table
          stripe
          border="inner"
          show-overflow
          show-header-overflow
          ref="xTable"
          :height="tableHeight"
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

          <vxe-column title="项目名称" min-width="200">
            <template #default="{ row }">
              <div class="flex h-full flex-col">
                <div>{{ row.versionData.projectName }}</div>
                <div
                  class="!text-(--text-placeholder)"
                  v-if="getDiffValue(row, 'projectName')"
                >
                  {{ getDiffValue(row, 'projectName') }}
                </div>
              </div>
            </template>
          </vxe-column>
          <vxe-column title="项目编号" min-width="150">
            <template #default="{ row }">
              <div class="flex h-full flex-col">
                <div>{{ row.versionData.projectNumber }}</div>
                <div
                  class="!text-(--text-placeholder)"
                  v-if="getDiffValue(row, 'projectNumber')"
                >
                  {{ getDiffValue(row, 'projectNumber') }}
                </div>
              </div>
            </template>
          </vxe-column>
          <vxe-column title="项目类型" min-width="120">
            <template #default="{ row }">
              <div class="flex h-full flex-col">
                <div>{{ formatProjectType(row.versionData.projectType) }}</div>
                <div
                  class="!text-(--text-placeholder)"
                  v-if="getDiffValue(row, 'projectType')"
                >
                  {{ formatProjectType(getDiffValue(row, 'projectType')) }}
                </div>
              </div>
            </template>
          </vxe-column>
          <vxe-column title="业务类型" min-width="160">
            <template #default="{ row }">
              <div class="flex h-full flex-col">
                <div>
                  {{ formatBusinessType(row.versionData.businessType) }}
                </div>
                <div
                  class="!text-(--text-placeholder)"
                  v-if="getDiffValue(row, 'businessType')"
                >
                  {{ formatBusinessType(getDiffValue(row, 'businessType')) }}
                </div>
              </div>
            </template>
          </vxe-column>
          <vxe-column title="类型属性" min-width="100">
            <template #default="{ row }">
              <div class="flex h-full flex-col">
                <div>
                  {{ formatProjectTypeAttr(row.versionData.projectTypeAttr) }}
                </div>
                <div
                  class="!text-(--text-placeholder)"
                  v-if="getDiffValue(row, 'projectTypeAttr')"
                >
                  {{
                    formatProjectTypeAttr(getDiffValue(row, 'projectTypeAttr'))
                  }}
                </div>
              </div>
            </template>
          </vxe-column>
          <vxe-column title="项目类别" min-width="120">
            <template #default="{ row }">
              <div class="flex h-full flex-col">
                <div>
                  {{ formatProjectCategory(row.versionData.projectCategory) }}
                </div>
                <div
                  class="!text-(--text-placeholder)"
                  v-if="getDiffValue(row, 'projectCategory')"
                >
                  {{
                    formatProjectCategory(getDiffValue(row, 'projectCategory'))
                  }}
                </div>
              </div>
            </template>
          </vxe-column>
          <vxe-column title="项目负责人" min-width="120">
            <template #default="{ row }">
              <div class="flex h-full flex-col">
                <div>
                  <Tag type="primary" effect="plain" size="small">
                    {{ getLeaderName(row.versionData.projectLeaderId) }}
                  </Tag>
                </div>
                <div
                  class="!text-(--text-placeholder)"
                  v-if="getDiffValue(row, 'projectLeaderId')"
                >
                  <Tag type="info" effect="plain" size="small">
                    {{ getLeaderName(getDiffValue(row, 'projectLeaderId')) }}
                  </Tag>
                </div>
              </div>
            </template>
          </vxe-column>
          <vxe-column title="承研单位" min-width="150">
            <template #default="{ row }">
              <div class="flex h-full flex-col">
                <div>{{ row.versionData.undertakingUnit }}</div>
                <div
                  class="!text-(--text-placeholder)"
                  v-if="getDiffValue(row, 'undertakingUnit')"
                >
                  {{ getDiffValue(row, 'undertakingUnit') }}
                </div>
              </div>
            </template>
          </vxe-column>
          <vxe-column title="经费渠道" min-width="120">
            <template #default="{ row }">
              <div class="flex h-full flex-col">
                <div>{{ row.versionData.fundingChannel }}</div>
                <div
                  class="!text-(--text-placeholder)"
                  v-if="getDiffValue(row, 'fundingChannel')"
                >
                  {{ getDiffValue(row, 'fundingChannel') }}
                </div>
              </div>
            </template>
          </vxe-column>
          <vxe-column title="任务来源" min-width="160">
            <template #default="{ row }">
              <div class="flex h-full flex-col">
                <div>
                  {{ formatTaskSourceList(row.versionData.taskSourceList) }}
                </div>
                <div
                  class="!text-(--text-placeholder)"
                  v-if="getDiffValue(row, 'taskSourceList')"
                >
                  {{
                    formatTaskSourceList(getDiffValue(row, 'taskSourceList'))
                  }}
                </div>
              </div>
            </template>
          </vxe-column>
          <vxe-column title="经费概算" min-width="120">
            <template #default="{ row }">
              <div class="flex h-full flex-col">
                <div>{{ row.versionData.budgetEstimate }}</div>
                <div
                  class="!text-(--text-placeholder)"
                  v-if="getDiffValue(row, 'budgetEstimate')"
                >
                  {{ getDiffValue(row, 'budgetEstimate') }}
                </div>
              </div>
            </template>
          </vxe-column>
          <vxe-column title="预计总成本" min-width="120">
            <template #default="{ row }">
              <div class="flex h-full flex-col">
                <div>{{ row.versionData.estimatedTotalCost }}</div>
                <div
                  class="!text-(--text-placeholder)"
                  v-if="getDiffValue(row, 'estimatedTotalCost')"
                >
                  {{ getDiffValue(row, 'estimatedTotalCost') }}
                </div>
              </div>
            </template>
          </vxe-column>
          <vxe-column title="预留费用" min-width="120">
            <template #default="{ row }">
              <div class="flex h-full flex-col">
                <div>{{ row.versionData.reservedCost }}</div>
                <div
                  class="!text-(--text-placeholder)"
                  v-if="getDiffValue(row, 'reservedCost')"
                >
                  {{ getDiffValue(row, 'reservedCost') }}
                </div>
              </div>
            </template>
          </vxe-column>
          <vxe-column title="研制开始" min-width="120">
            <template #default="{ row }">
              <div class="flex h-full flex-col">
                <div>{{ row.versionData.devStartDate }}</div>
                <div
                  class="!text-(--text-placeholder)"
                  v-if="getDiffValue(row, 'devStartDate')"
                >
                  {{ getDiffValue(row, 'devStartDate') }}
                </div>
              </div>
            </template>
          </vxe-column>
          <vxe-column title="研制结束" min-width="120">
            <template #default="{ row }">
              <div class="flex h-full flex-col">
                <div>{{ row.versionData.devEndDate }}</div>
                <div
                  class="!text-(--text-placeholder)"
                  v-if="getDiffValue(row, 'devEndDate')"
                >
                  {{ getDiffValue(row, 'devEndDate') }}
                </div>
              </div>
            </template>
          </vxe-column>
          <vxe-column title="时长(天)" min-width="100">
            <template #default="{ row }">
              <div class="flex h-full flex-col">
                <div>{{ row.versionData.devDurationDays }}</div>
                <div
                  class="!text-(--text-placeholder)"
                  v-if="getDiffValue(row, 'devDurationDays')"
                >
                  {{ getDiffValue(row, 'devDurationDays') }}
                </div>
              </div>
            </template>
          </vxe-column>
          <vxe-column title="启动时间" min-width="120">
            <template #default="{ row }">
              <div class="flex h-full flex-col">
                <div>{{ row.versionData.startTime }}</div>
                <div
                  class="!text-(--text-placeholder)"
                  v-if="getDiffValue(row, 'startTime')"
                >
                  {{ getDiffValue(row, 'startTime') }}
                </div>
              </div>
            </template>
          </vxe-column>
          <vxe-column title="创建日期" min-width="120">
            <template #default="{ row }">
              <div class="flex h-full flex-col">
                <div>{{ row.versionData.creationDate }}</div>
                <div
                  class="!text-(--text-placeholder)"
                  v-if="getDiffValue(row, 'creationDate')"
                >
                  {{ getDiffValue(row, 'creationDate') }}
                </div>
              </div>
            </template>
          </vxe-column>
          <vxe-column title="立项依据" min-width="200">
            <template #default="{ row }">
              <div class="flex h-full flex-col">
                <div>{{ row.versionData.establishmentBasis }}</div>
                <div
                  class="!text-(--text-placeholder)"
                  v-if="getDiffValue(row, 'establishmentBasis')"
                >
                  {{ getDiffValue(row, 'establishmentBasis') }}
                </div>
              </div>
            </template>
          </vxe-column>
          <vxe-column title="交付物" min-width="200">
            <template #default="{ row }">
              <div class="flex h-full flex-col">
                <div>{{ row.versionData.deliverables }}</div>
                <div
                  class="!text-(--text-placeholder)"
                  v-if="getDiffValue(row, 'deliverables')"
                >
                  {{ getDiffValue(row, 'deliverables') }}
                </div>
              </div>
            </template>
          </vxe-column>
          <vxe-column title="进度安排" min-width="200">
            <template #default="{ row }">
              <div class="flex h-full flex-col">
                <div>{{ row.versionData.schedulePlan }}</div>
                <div
                  class="!text-(--text-placeholder)"
                  v-if="getDiffValue(row, 'schedulePlan')"
                >
                  {{ getDiffValue(row, 'schedulePlan') }}
                </div>
              </div>
            </template>
          </vxe-column>
          <vxe-column title="附件明细" min-width="180">
            <template #default="{ row }">
              <div class="flex h-full flex-col">
                <div>
                  {{ formatAttachmentList(row.versionData.attachmentList) }}
                </div>
                <div
                  class="!text-(--text-placeholder)"
                  v-if="getDiffValue(row, 'attachmentList')"
                >
                  {{
                    formatAttachmentList(getDiffValue(row, 'attachmentList'))
                  }}
                </div>
              </div>
            </template>
          </vxe-column>
          <vxe-column title="其他说明" min-width="200">
            <template #default="{ row }">
              <div class="flex h-full flex-col">
                <div>{{ row.versionData.otherNotes }}</div>
                <div
                  class="!text-(--text-placeholder)"
                  v-if="getDiffValue(row, 'otherNotes')"
                >
                  {{ getDiffValue(row, 'otherNotes') }}
                </div>
              </div>
            </template>
          </vxe-column>
          <vxe-column title="状态" width="80" fixed="right">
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
import {
  DataVersionQueryDTO,
  getDataVersionListApi,
  VersionTypeEnum,
} from '@bizOps/api/data-version'
import { useElementSize } from '@vueuse/core'

import { onBeforeUnmount, onMounted, reactive, ref } from 'vue'

import { Dialog, Pagination, Tag } from '@monorepo/ui'

import { useUserStore } from '@/store'
import eventbus from '@/utils/eventbus'

import {
  formatAttachmentList,
  formatBusinessType,
  formatProjectCategory,
  formatProjectType,
  formatProjectTypeAttr,
  formatTaskSourceList,
} from './projectFieldDisplay'

const userStore = useUserStore()

// 对话框可见性
const visible = ref(false)
const tableLoading = ref(false)
const xTable = ref()
const tableContainer = ref<HTMLDivElement>()
const { height: tableHeight } = useElementSize(tableContainer)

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
 * 获取负责人姓名
 */
const getLeaderName = (leaderId: string | number) => {
  return userStore.idNicknameMap[leaderId] || '未知'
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
:deep(.vxe-table--body-wrapper) {
  min-height: 40px !important;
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

.version-list-container {
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  flex: 1;

  .table-wrap {
    flex: 1;
    min-height: 0;
    overflow: hidden;
  }

  .pagination-container {
    margin-top: 16px;
    display: flex;
    justify-content: center;
    flex-shrink: 0;
  }
}
</style>

<style lang="scss">
/* Dialog 内容 teleport 到 body，需非 scoped 才能命中 body-class */
.project-version-list-dialog-body {
  height: calc(100vh - 84px) !important;
  overflow: hidden !important;
  display: flex !important;
  flex-direction: column !important;
  box-sizing: border-box !important;
}
</style>
