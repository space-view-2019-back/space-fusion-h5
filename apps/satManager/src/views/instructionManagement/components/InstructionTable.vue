<template>
  <div class="instruction-table">
    <vxe-table
      ref="tableRef"
      v-loading="loading"
      :data="displayTableList"
      :height="getTableHeight"
      :scroll-y="{ enabled: true, gt: 0 }"
      :column-config="{ resizable: true }"
      :auto-resize="false"
      :checkbox-config="{ checkMethod: checkSelectable }"
      stripe
      border
      align="center"
    >
      <vxe-column type="checkbox" width="80" fixed="left" />
      <vxe-column type="seq" width="80" title="序号" fixed="left" />
      <vxe-column
        field="code"
        title="指令代号"
        width="120"
        sortable
        show-overflow
      />
      <vxe-column
        field="fileCode"
        title="星上代号"
        width="120"
        sortable
        show-overflow
      />
      <vxe-column field="type" title="指令类型" width="100" show-overflow>
        <template #default="{ row }">
          <span>{{ getInsType(row.type) }}</span>
        </template>
      </vxe-column>
      <vxe-column field="name" title="指令名称" min-width="120" show-overflow />
      <vxe-column
        field="content"
        title="指令数据"
        min-width="200"
        show-overflow
      />
      <vxe-column field="status" title="指令状态" width="120" show-overflow>
        <template #default="{ row }">
          <el-tag :type="getTagType(row.status)" size="small">
            {{ getInsStatus(row.status) }}
          </el-tag>
        </template>
      </vxe-column>
      <vxe-column
        field="updateTime"
        title="更新时间"
        width="160"
        sortable
        show-overflow
      >
        <template #default="{ row }">
          <span>{{ row.updateInfoDTO?.updateTime || '-' }}</span>
        </template>
      </vxe-column>
      <vxe-column title="操作" width="180" fixed="right">
        <template #default="{ row }">
          <Button
            size="small"
            type="primary"
            link
            :loading="row.editLoading"
            @click="editInstruction(row)"
            v-auth="['新增或编辑指令', route, satelliteId]"
          >
            编辑
          </Button>
          <el-popconfirm
            v-if="[2, 4, 5].includes(row.status)"
            :title="`确认${row.isDisable ? '启用' : '禁用'}吗？`"
            @confirm="changeStatus(row)"
          >
            <template #reference>
              <Button
                size="small"
                :type="row.isDisable ? 'success' : 'danger'"
                link
                class="confirm-button"
                :loading="row.statusLoading"
                v-auth="['禁用/启用指令', route, satelliteId]"
              >
                {{ row.isDisable ? '启用' : '禁用' }}
              </Button>
            </template>
          </el-popconfirm>
          <span v-else class="text-disable">
            {{ row.isDisable ? '启用' : '禁用' }}
          </span>
          <Button
            size="small"
            link
            type="primary"
            :loading="row.loading"
            @click="getInsDetails(row)"
          >
            详情
          </Button>
        </template>
      </vxe-column>
    </vxe-table>
  </div>
</template>

<script setup lang="ts">
import { debounce } from 'lodash-es'
import type { VxeTableInstance } from 'vxe-table'

import { computed, onMounted, onUnmounted, ref, shallowRef, watch } from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { Button } from '@monorepo/ui'

import {
  BInstruction,
  BInstructionTypeEnum,
  GetOperateUserOperateTypeEnum,
  QueryInsDTO,
} from '@/api/generated/sat-basic'
import { useAppStore, useInstructionManagementStore } from '@/store'
import eventbus from '@/utils/eventbus'
import { instructionApi } from '@/utils/generatedRequest'

import { useInstructionCommon } from '../hooks/useInstructionCommon'
import type { Instruction, SearchCondition } from '../types'

const appStore = useAppStore()
const satelliteId = computed(() => appStore.satellite?.id)
const instructionManagementStore = useInstructionManagementStore()
const route = useRoute()
const { getInsType, getInsStatus, getTagType } = useInstructionCommon()

const tableRef = ref<VxeTableInstance>()
const loading = ref(false)
const tableList = shallowRef<BInstruction[]>([])
const displayTableList = shallowRef<BInstruction[]>([])
const options = ref<Partial<SearchCondition>>({})
const activeGroupId = computed(() => instructionManagementStore.activeGroupId)

// 计算表格高度
const getTableHeight = computed(() => {
  return appStore.containerSize.height - 55 - 8
})

/**
 * 检查行是否可选
 */
const checkSelectable = ({ row }: { row: Instruction }) => {
  return [2, 4, 5].includes(row.status) && !row.isDisable
}

/**
 * 获取指令详情
 */
const getInsDetails = async (row: Instruction) => {
  eventbus.$emit('showInstructionDetails', row, [])

  // row.loading = true
  // try {
  //   const response = await instructionApi.getInsLogList(row.id)
  //   if (response.data.code === 200 && response.data.info) {
  //     const logList = response.data.info || []
  //     eventbus.$emit('showInstructionDetails', row, logList)
  //   }
  // } catch (error) {
  //   console.error('获取指令日志失败:', error)
  // } finally {
  //   row.loading = false
  // }
}

/**
 * 编辑指令
 */
const editInstruction = async (row: Instruction) => {
  row.editLoading = true
  try {
    const response = await instructionApi.instructionControllerGetOperateUser({
      dataId: row.id,
      satelliteId: satelliteId.value!,
      operateType: GetOperateUserOperateTypeEnum.UPDATE, // 修改
    })
    if (response.data.status && response.data.info) {
      eventbus.$emit('editInstruction', row, response.data.info)
    }
  } catch (error) {
    console.error('获取操作用户失败:', error)
  } finally {
    row.editLoading = false
  }
}

/**
 * 修改状态
 */
const changeStatus = async (row: Instruction) => {
  row.statusLoading = true
  try {
    const response = await instructionApi.instructionControllerChangeStatus({
      dataId: row.id!,
      enable: !row.isDisable,
    })
    if (response.data.status) {
      ElMessage.success(`${row.isDisable ? '启用' : '禁用'}成功`)
      await getInsListByGroupId(activeGroupId.value, options.value)
      eventbus.$emit('updateCheckOrApproveCount')
    }
  } catch (error) {
    console.error('修改状态失败:', error)
  } finally {
    row.statusLoading = false
  }
}

/**
 * 根据分组获取指令列表
 */
const getInsListByGroupId = async (
  id: string,
  opts?: Partial<SearchCondition>
) => {
  loading.value = true
  try {
    let params: any
    if (opts?.isCrossGroup) {
      // 后端查询
      params = {
        type: opts.type,
        insData: opts.insData,
        satelliteId: satelliteId.value!,
      }
    } else {
      params = {
        type: opts?.type,
        groupIdList: id ? [id] : [],
        satelliteId: satelliteId.value!,
      }
    }
    const response = await instructionApi.instructionControllerGetList(
      params as QueryInsDTO
    )
    if (response.data.status && response.data.info) {
      tableList.value = response.data.info
      if (opts?.isCrossGroup) {
        displayTableList.value = tableList.value
      } else {
        filterTableList()
      }
    }
  } catch (error) {
    console.error('获取指令列表失败:', error)
  } finally {
    loading.value = false
  }
}

/**
 * 过滤表格
 */
const filterTableList = () => {
  const { insData, type } = options.value
  let filterTableList = []

  if (insData && insData.trim()) {
    const keys: (keyof Instruction)[] = ['code', 'fileCode', 'name', 'content']
    filterTableList = tableList.value.filter((e) => {
      return keys.some((k) => {
        const value = e[k as keyof BInstruction]
        if (typeof value === 'string' && value.includes(insData)) {
          return true
        }
        return false
      })
    })
  } else {
    filterTableList = tableList.value
  }

  if (type) {
    displayTableList.value = filterTableList.filter(
      (e) => e.type === (type as unknown as BInstructionTypeEnum)
    )
  } else {
    displayTableList.value = filterTableList
  }
}

/**
 * 批量删除指令
 */
const handleBatchDelete = async () => {
  const selectedRows: Instruction[] = tableRef.value?.getCheckboxRecords() || []
  if (selectedRows.length === 0) {
    ElMessage.error('请选择要删除的指令')
    return
  }
  const dataList = selectedRows.map((e) => e.id)
  if (!satelliteId.value) return

  eventbus.$emit('setLoading', 'delInsLoading', true)
  try {
    const response = await instructionApi.instructionControllerRemove({
      satelliteId: satelliteId.value!,
      dataList,
    })
    if (response.data.status) {
      ElMessage.success('删除成功')
      await getInsListByGroupId(activeGroupId.value, options.value)
      eventbus.$emit('updateCheckOrApproveCount')
    }
  } catch (error) {
    console.error('删除指令失败:', error)
  } finally {
    eventbus.$emit('setLoading', 'delInsLoading', false)
  }
}

/**
 * 更新指令表格
 */
const handleUpdateInsTable = async (
  id?: string | null,
  opts?: Partial<SearchCondition>
) => {
  // 跨组查询
  if (opts?.isCrossGroup) {
    await getInsListByGroupId(id || '', opts)
    options.value = opts
    return
  }

  if (!activeGroupId.value) {
    displayTableList.value = []
    return
  }

  if (opts) {
    options.value = opts
  }
  await getInsListByGroupId(id || activeGroupId.value, options.value)
}

/**
 * 前端过滤表格
 */
const handleFilterInsTable = (opts?: Partial<SearchCondition>) => {
  if (opts) {
    options.value = opts
  }
  if (!tableList.value.length) return
  filterTableList()
}

const handleExportInstruction = () => {
  const fileName = `指令导出_${new Date().toISOString().replace(/[-:]/g, '').replace('T', '_').split('.')[0]}`
  tableRef.value?.exportData({
    filename: fileName,
    data: tableList.value,
    columnFilterMethod: ({ column }) => {
      // 排除复选框列
      return column.type !== 'checkbox' && column.title !== '操作'
    },
  })
}

watch(
  [() => appStore.containerSize.width],
  debounce(() => {
    tableRef.value?.recalculate(true)
  }, 100)
)

onMounted(() => {
  eventbus.$on('batchDeleteInstruction', handleBatchDelete)
  eventbus.$on('updateInsTable', handleUpdateInsTable)
  eventbus.$on('filterInsTable', handleFilterInsTable)
  eventbus.$on('exportInstruction', handleExportInstruction)
})

onUnmounted(() => {
  eventbus.$off('batchDeleteInstruction')
  eventbus.$off('updateInsTable')
  eventbus.$off('filterInsTable')
  eventbus.$off('exportInstruction')
})
</script>

<style scoped lang="scss">
.instruction-table {
  flex: 1;
  overflow: hidden;
  margin-top: 8px;
  :deep(.vxe-table--body-wrapper) {
    scrollbar-width: thin !important;
  }
}
</style>
