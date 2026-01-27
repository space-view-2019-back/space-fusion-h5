<template>
  <div class="check-instruction-container">
    <el-dialog
      v-model="outerVisible"
      title="校对审批"
      width="96%"
      destroy-on-close
      class="check-instruction-outer"
    >
      <el-button-group>
        <el-button
          :class="{ '--active-btn': isReceived }"
          :loading="receiveLoading"
          @click="listFrom(true)"
        >
          我收到的
        </el-button>
        <el-button
          :class="{ '--active-btn': !isReceived }"
          :loading="launchLoading"
          @click="listFrom(false)"
        >
          我发起的
        </el-button>
      </el-button-group>
      <div class="table-container">
        <vxe-table
          ref="outerTableRef"
          v-loading="loading"
          :data="tableData"
          border
          :scroll-y="{ enabled: true, gt: 0 }"
          @checkbox-change="handleSelectionChange"
          @checkbox-all="handleSelectionChange"
          align="center"
        >
          <vxe-column type="checkbox" width="40" />
          <vxe-column type="seq" width="80" title="序号" />
          <vxe-column
            field="satelliteName"
            title="卫星名"
            width="120"
            show-overflow
          />
          <vxe-column field="status" title="校对审批" width="120" show-overflow>
            <template #default="{ row }">
              <el-tag v-if="row.status === 1" type="success" size="small">
                校对
              </el-tag>
              <el-tag v-else-if="row.status === 3" size="small">审批</el-tag>
            </template>
          </vxe-column>
          <vxe-column
            field="operateType"
            title="操作类型"
            width="100"
            show-overflow
          >
            <template #default="{ row }">
              <el-tag :type="getOperateTypeTag(row.operateType)" size="small">
                {{ getOperateTypeName(row.operateType) }}
              </el-tag>
            </template>
          </vxe-column>
          <vxe-column field="code" title="指令代号" width="140" show-overflow />
          <vxe-column
            field="name"
            title="指令名称"
            min-width="120"
            show-overflow
          />
          <vxe-column
            field="content"
            title="指令数据"
            min-width="150"
            show-overflow
          />
          <vxe-column
            field="updateTime"
            title="更新时间"
            width="160"
            sortable
            show-overflow
          />
        </vxe-table>
        <el-pagination
          v-model:current-page="tablePage.current"
          v-model:page-size="tablePage.size"
          :total="tablePage.total"
          :page-sizes="[10, 15, 20, 50]"
          layout="prev, pager, next, jumper, sizes, total"
          @current-change="handlePageChange"
          @size-change="handlePageChange"
        />
      </div>

      <!-- 批量校对审批按钮 -->
      <el-tooltip
        v-if="isReceived"
        content="点击进行批量校对审批指令"
        placement="top"
      >
        <el-button
          type="primary"
          class="check-approve-btn"
          circle
          size="small"
          @click="openInnerDialog"
        >
          <el-icon><UserFilled /></el-icon>
        </el-button>
      </el-tooltip>

      <!-- 内层 dialog -->
      <el-dialog
        v-model="innerVisible"
        width="92%"
        append-to-body
        custom-class="check-instruction-inner"
      >
        <template #header>
          <el-icon><InfoFilled /></el-icon>
          校对审批单
        </template>
        <vxe-table
          ref="innerTableRef"
          :data="selectedRows"
          :height="400"
          border
          :scroll-y="{ enabled: true, gt: 0 }"
        >
          <vxe-column type="seq" width="60" title="序号" />
          <vxe-column field="code" title="指令代号" width="100" show-overflow />
          <vxe-column
            field="name"
            title="指令名称"
            min-width="120"
            show-overflow
          />
          <vxe-column
            field="content"
            title="指令数据"
            min-width="150"
            show-overflow
          />
        </vxe-table>
        <template #footer>
          <div class="mt-2 flex items-center gap-2">
            <span class="w-20">意见：</span>
            <el-radio-group v-model="checkForm.success">
              <el-radio :label="true">同意</el-radio>
              <el-radio :label="false">不同意</el-radio>
            </el-radio-group>
          </div>
          <div class="mt-2 flex items-center gap-2">
            <span class="w-20">评论：</span>
            <el-input
              v-model="checkForm.description"
              type="textarea"
              resize="none"
              :autosize="{ minRows: 3, maxRows: 3 }"
              placeholder="请输入内容"
            />
          </div>
          <div class="mt-4">
            <el-button size="small" @click="innerVisible = false">
              取 消
            </el-button>
            <el-button
              type="primary"
              size="small"
              :loading="checkLoading"
              @click="handleCheck"
              v-auth="['校对审批指令', route, satelliteId]"
            >
              确 定
            </el-button>
          </div>
        </template>
      </el-dialog>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { InfoFilled, UserFilled } from '@element-plus/icons-vue'
import type { VxeTableInstance } from 'vxe-table'

import { computed, onMounted, onUnmounted, reactive, ref } from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { useAppStore } from '@/store'
import eventbus from '@/utils/eventbus'
import { instructionApi } from '@/utils/generatedRequest'

import { getOperateTypeName } from '../hooks/useInstructionUtils'

const appStore = useAppStore()
const outerVisible = ref(false)
const innerVisible = ref(false)
const loading = ref(false)
const receiveLoading = ref(false)
const launchLoading = ref(false)
const checkLoading = ref(false)
const isReceived = ref(true)
const route = useRoute()
const satelliteId = computed(() => appStore.satellite?.id)
const outerTableRef = ref<VxeTableInstance>()
const innerTableRef = ref<VxeTableInstance>()

const tableData = ref<any[]>([])
const selectedRows = ref<any[]>([])
const checkInsList = ref<string[]>([])

const tablePage = reactive({
  current: 1,
  size: 10,
  total: 0,
})

const checkForm = reactive({
  success: true,
  description: '',
})

/**
 * 获取操作类型标签
 */
const getOperateTypeTag = (
  type: number
): '' | 'success' | 'danger' | 'warning' => {
  const tagMap: Record<number, '' | 'success' | 'danger' | 'warning'> = {
    1: 'success',
    2: '',
    3: 'danger',
    4: 'warning',
  }
  return tagMap[type] || ''
}

/**
 * 选择变化处理
 */
const handleSelectionChange = () => {
  selectedRows.value = outerTableRef.value?.getCheckboxRecords() || []
}

/**
 * 打开内层对话框
 */
const openInnerDialog = () => {
  if (selectedRows.value.length === 0) {
    ElMessage.error('请至少选择一条指令')
    return
  }
  checkInsList.value = selectedRows.value.map((row) => row.id)
  innerVisible.value = true
}

/**
 * 校对指令
 */
const handleCheck = async () => {
  const { success, description } = checkForm
  checkLoading.value = true
  try {
    const response = await instructionApi.instructionControllerOperateIns({
      insList: checkInsList.value,
      success,
      description,
    })
    if (response.data.status) {
      ElMessage.success('操作成功')
      innerVisible.value = false
      outerVisible.value = false
      // 操作完成之后，刷新表格
      eventbus.$emit('updateGroupByAddIns', null)
      // 操作完成之后，刷新校对审批消息数目
      eventbus.$emit('updateCheckOrApproveCount')
      // 重置表单
      checkForm.success = true
      checkForm.description = ''
    }
  } catch (error) {
    console.error('校对操作失败:', error)
  } finally {
    checkLoading.value = false
  }
}

/**
 * 切换列表类型
 */
const listFrom = async (received: boolean) => {
  isReceived.value = received
  loading.value = true
  if (received) {
    // 我收到的
    await getManageList()
  } else {
    // 我发起的
    await getMyApplyList()
  }
  loading.value = false
}

/**
 * 我收到的
 */
const getManageList = async (currentPage = 1, pageSize = 10) => {
  receiveLoading.value = true
  try {
    const response = await instructionApi.instructionControllerGetManageList({
      current: currentPage.toString(),
      size: pageSize.toString(),
    })
    if (response.data.status && response.data.info) {
      // const { current, size, total, records } = response.data.info
      // tablePage.current = current
      // tablePage.size = size
      // tablePage.total = total
      // tableData.value = records || []
    }
  } catch (error) {
    console.error('获取我收到的列表失败:', error)
  } finally {
    receiveLoading.value = false
  }
}

/**
 * 我发起的
 */
const getMyApplyList = async (currentPage = 1, pageSize = 10) => {
  launchLoading.value = true
  try {
    const response = await instructionApi.instructionControllerMyApplyList({
      current: currentPage.toString(),
      size: pageSize.toString(),
    })
    if (response.data.status && response.data.info) {
      // const { current, size, total, records } = response.data.info
      // tablePage.current = current
      // tablePage.size = size
      // tablePage.total = total
      // tableData.value = records || []
    }
  } catch (error) {
    console.error('获取我发起的列表失败:', error)
  } finally {
    launchLoading.value = false
  }
}

/**
 * 分页变化处理
 */
const handlePageChange = async () => {
  if (isReceived.value) {
    await getManageList(tablePage.current, tablePage.size)
  } else {
    await getMyApplyList(tablePage.current, tablePage.size)
  }
}

/**
 * 打开校对审批对话框
 */
const handleCheckOrApproveInstruction = async (info: any) => {
  outerVisible.value = true
  isReceived.value = true
  if (info && info.records) {
    tablePage.total = info.total
    tablePage.current = info.current
    tablePage.size = info.size
    tableData.value = info.records || []
  }
}

onMounted(() => {
  eventbus.$on('checkOrApproveInstruction', handleCheckOrApproveInstruction)
})

onUnmounted(() => {
  eventbus.$off('checkOrApproveInstruction')
})
</script>

<style scoped lang="scss">
:deep(.check-instruction-outer) {
  margin-top: 8vh !important;

  .el-dialog__body {
    padding: 10px;
    height: calc(84vh - 56px);

    .el-button-group {
      margin: {
        left: 10px;
        bottom: 10px;
      }

      .--active-btn {
        color: var(--primary-color);
      }
    }

    .table-container {
      padding: 0 10px;
      height: calc(100% - 48px);
      display: flex;
      flex-direction: column;

      .vxe-table {
        flex: 1;
      }

      .el-pagination {
        margin-top: 10px;
        justify-content: center;
      }
    }

    .check-approve-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      position: absolute;
      right: 60px;
      bottom: 20px;
      z-index: 99;
      transition: all 0.2s;

      .el-icon {
        margin-right: 0;
        font-size: 16px;
      }

      &:hover {
        transform: scale(1.2);
      }
    }
  }
}

:deep(.check-instruction-inner) {
  margin-top: 9vh !important;

  .el-icon-info {
    color: var(--primary-color);
  }

  .el-dialog__body {
    padding: 10px;
    height: calc(82vh - 228px);
  }

  .footer-idea,
  .footer-comment {
    display: flex;
    align-items: center;
    margin-bottom: 10px;

    & > span {
      display: block;
      width: 48px;
      margin-right: 12px;
    }

    .el-textarea {
      width: 50%;
    }
  }

  .footer-btns {
    margin-top: 12px;
    text-align: right;
  }
}
</style>
