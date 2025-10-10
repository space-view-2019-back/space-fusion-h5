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
      :loading="tableLoading"
      :sort-config="{ trigger: 'cell' }"
      align="center"
    >
      <vxe-column type="seq" width="70" fixed="left" title="序号" />
      <vxe-column field="projectName" title="项目名称" min-width="200" />
      <vxe-column
        field="projectAbbreviation"
        title="项目简称"
        min-width="150"
      />
      <vxe-column field="projectNumber" title="项目编号" min-width="150" />
      <vxe-column field="projectCategory" title="项目类别" min-width="120" />
      <vxe-column field="customerName" title="客户名称" min-width="150" />
      <vxe-column field="fundingSource" title="资金来源" min-width="120" />
      <vxe-column field="projectLeaderId" title="项目负责人" min-width="120">
        <template #default="{ row }">
          <Tag type="primary" effect="plain">
            {{ getLeaderName(row.projectLeaderId) }}
          </Tag>
        </template>
      </vxe-column>
      <vxe-column
        field="developmentCycle"
        title="预计研制周期"
        min-width="120"
      />
      <vxe-column field="startTime" title="开始时间" min-width="150" />
      <vxe-column field="creationDate" title="创建日期" min-width="150" />
      <vxe-column field="createdAt" title="创建时间" min-width="180">
        <template #default="{ row }">
          {{ formatDateTime(row.createdAt) }}
        </template>
      </vxe-column>

      <vxe-column title="操作" min-width="190" fixed="right">
        <template #default="{ row }">
          <Button
            type="primary"
            link
            @click="handleEdit(row)"
            :loading="row.editLoading"
          >
            编辑
          </Button>
          <Button
            type="danger"
            link
            @click="handleDelete(row)"
            :loading="row.deleteLoading"
          >
            删除
          </Button>
        </template>
      </vxe-column>
    </vxe-table>
  </div>
  <div class="pagination-container">
    <Pagination
      v-model:current="current"
      v-model:page-size="pageSize"
      :total="total"
      :page-sizes="[10, 20, 30]"
      @change="updateTable"
    />
  </div>
</template>

<script lang="ts" setup>
import { VxeTableInstance } from 'vxe-table'

import { onMounted, onUnmounted, ref } from 'vue'

import { ElMessage, ElMessageBox } from 'element-plus'

import { Button, Pagination, Tag } from '@monorepo/ui'

import {
  deleteProjectApi,
  getProjectDetailApi,
  getProjectListApi,
  ProjectListItem,
  ProjectListRequest,
} from '@/api/project'
import { useUserStore } from '@/store'
import eventbus from '@/utils/eventbus'

const userStore = useUserStore()
const xTable = ref<VxeTableInstance>()
const tableContainer = ref<HTMLElement>()

const current = ref(1)
const pageSize = ref(10)
const total = ref(0)
const searchParams = ref<Partial<ProjectListRequest>>({})

onMounted(async () => {
  eventbus.$on('queryTable', async () => {
    await updateTable()
  })
  eventbus.$on('searchProject', async (params: Partial<ProjectListRequest>) => {
    searchParams.value = params
    current.value = 1
    await updateTable()
  })
  await updateTable()
})

onUnmounted(() => {
  eventbus.$off('queryTable')
  eventbus.$off('searchProject')
})

/**
 * 更新表格数据
 */
const tableLoading = ref(false)
const tableData = ref<ProjectListItem[]>([])
const updateTable = async () => {
  tableLoading.value = true
  try {
    const { status, info } = await getProjectListApi({
      pageNum: current.value,
      pageSize: pageSize.value,
      ...searchParams.value,
    } as ProjectListRequest)
    if (status) {
      tableData.value = info.records
      total.value = info.total
    }
  } catch (error) {
    console.error('获取项目列表失败:', error)
  } finally {
    tableLoading.value = false
  }
}

/**
 * 编辑项目
 */
const handleEdit = async (row: ProjectListItem) => {
  try {
    row.editLoading = true
    const info = await loadProjectDetail(row.id)
    eventbus.$emit('openCreateProjectDialog', {
      row: info,
      mode: 'edit',
    })
  } finally {
    row.editLoading = false
  }
}

/**
 * 加载项目详情
 */
const loadProjectDetail = async (id: string) => {
  try {
    const { status, info } = await getProjectDetailApi(id)
    if (status) {
      return info
    }
  } catch (error) {
    console.error('加载项目详情失败:', error)
  }
}

/**
 * 删除项目
 */
const handleDelete = async (row: ProjectListItem) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除项目【${row.projectName}】吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )

    row.deleteLoading = true
    const { status } = await deleteProjectApi(row.id)
    if (status) {
      ElMessage.success('删除成功')
      await updateTable()
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除项目失败:', error)
    }
  } finally {
    row.deleteLoading = false
  }
}

/**
 * 获取负责人姓名
 */
const getLeaderName = (leaderId: number) => {
  return userStore.idNicknameMap[leaderId]
}

/**
 * 格式化日期时间
 */
const formatDateTime = (dateTime: string) => {
  if (!dateTime) return ''
  return new Date(dateTime).toLocaleString('zh-CN')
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
</style>
