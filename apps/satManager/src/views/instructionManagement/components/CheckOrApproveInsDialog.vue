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
      <div ref="tableContainerRef" class="table-container">
        <vxe-grid
          ref="outerTableRef"
          v-loading="loading"
          :data="tableData"
          :columns="outerColumns"
          :height="tableHeight"
          border
          align="center"
          :scroll-y="{ enabled: true, gt: 0 }"
          :row-config="{ useKey: true, isHover: true }"
          :row-class-name="rowClassName"
          :checkbox-config="isReceived ? checkboxConfig : undefined"
          @checkbox-change="handleSelectionChange"
          @checkbox-all="handleSelectionChange"
        >
          <!-- 校对审批 -->
          <template #status="{ row }">
            <el-tag
              v-if="getCheckOrApproveDesc(row.status)"
              :type="row.status === 1 ? 'success' : ''"
              size="small"
            >
              {{ getCheckOrApproveDesc(row.status) }}
            </el-tag>
          </template>

          <!-- 操作类型 -->
          <template #operateType="{ row }">
            <el-tag
              v-if="getOperateTypeName(row.operateType)"
              :type="getOperateTypeTag(row.operateType)"
              size="small"
            >
              {{ getOperateTypeName(row.operateType) }}
            </el-tag>
          </template>

          <!-- 发起人 -->
          <template #commitUser="{ row }">
            <span class="font-color-green">
              {{ getUserName(row.commitUserId) }}
            </span>
          </template>

          <!-- 指令代号 -->
          <template #code="{ row }">
            <div class="font-color-green">
              <div>{{ row.code }}</div>
              <div v-if="row.fileCode">{{ `(${row.fileCode})` }}</div>
            </div>
          </template>

          <!-- 指令类型 -->
          <template #insType="{ row }">
            <span class="font-color-green">{{ getInsTypeName(row.type) }}</span>
          </template>

          <!-- 校审状态 -->
          <template #insStatus="{ row }">
            <el-tag
              v-if="getInsStatusDesc(row.insStatus)"
              :type="getInsStatusTagType(row.insStatus)"
              size="small"
            >
              {{ getInsStatusDesc(row.insStatus) }}
            </el-tag>
          </template>

          <!-- 校对人-我收到的 -->
          <template #verifyInfo="{ row }">
            <div class="duty-user">
              <el-popover
                placement="top-start"
                v-for="item in parseUserList(row.verifyInfoList)"
                :key="item.userId"
                :width="200"
                trigger="hover"
              >
                <template #reference>
                  <el-tag
                    :type="getVerifyTagType(item.status)"
                    size="small"
                    style="margin: 0 3px 3px 0px"
                  >
                    <span>{{ item.nickname }}</span>
                  </el-tag>
                </template>
                <div>
                  <div style="margin-bottom: 4px">
                    校对时间：{{ item?.applyTime }}
                  </div>
                  <div>校对描述：{{ item?.desc }}</div>
                </div>
              </el-popover>
            </div>
          </template>

          <!-- 校对人-我发起的 -->
          <template #verifyList="{ row }">
            <div class="duty-user">
              <el-popover
                placement="top-start"
                v-for="item in getUser(row.applyInfoList)"
                :key="item.userId"
                :width="200"
                trigger="hover"
              >
                <template #reference>
                  <el-tag
                    :type="getVerifyTagType(item.status)"
                    size="small"
                    style="margin: 0 3px 3px 0px"
                  >
                    <span>{{ item.nickname }}</span>
                  </el-tag>
                </template>
                <div>
                  <div style="margin-bottom: 4px">
                    校对时间：{{ item?.applyTime }}
                  </div>
                  <div>校对描述：{{ item?.desc }}</div>
                </div>
              </el-popover>
            </div>
          </template>

          <!-- 审批人-我收到的 -->
          <template #applyInfo="{ row }">
            <div class="duty-user">
              <el-popover
                v-for="item in parseUserList(row.applyInfo)"
                :key="item.userId"
                placement="top-start"
                :width="200"
                trigger="hover"
              >
                <template #reference>
                  <el-tag
                    :type="getApplyTagType(item.status)"
                    size="small"
                    style="margin: 0 3px 3px 0px"
                  >
                    <span>{{ item.nickname }}</span>
                  </el-tag>
                </template>
                <div>
                  <div style="margin-bottom: 4px">
                    审批时间：{{ item?.applyTime }}
                  </div>
                  <div>审批描述：{{ item?.desc }}</div>
                </div>
              </el-popover>
            </div>
          </template>

          <!-- 审批人-我发起的 -->
          <template #applyList="{ row }">
            <div class="duty-user">
              <el-popover
                v-for="item in getUser(row.applyList)"
                :key="item.userId"
                placement="top-start"
                :width="200"
                trigger="hover"
              >
                <template #reference>
                  <el-tag
                    :type="getApplyTagType(item.status)"
                    size="small"
                    style="margin: 0 3px 3px 0px"
                  >
                    <span>{{ item.nickname }}</span>
                  </el-tag>
                </template>
                <div>
                  <div style="margin-bottom: 4px">
                    审批时间：{{ item?.applyTime }}
                  </div>
                  <div>审批描述：{{ item?.desc }}</div>
                </div>
              </el-popover>
            </div>
          </template>
        </vxe-grid>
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
        <vxe-grid
          ref="innerTableRef"
          :data="selectedRows"
          :columns="innerColumns"
          :height="400"
          border
          align="center"
          :scroll-y="{ enabled: true, gt: 0 }"
          :row-config="{ useKey: true, isHover: true }"
          :row-class-name="rowClassName"
        >
          <!-- 校对审批 -->
          <template #status="{ row }">
            <el-tag
              v-if="getCheckOrApproveDesc(row.status)"
              :type="row.status === 1 ? 'success' : ''"
              size="small"
            >
              {{ getCheckOrApproveDesc(row.status) }}
            </el-tag>
          </template>

          <!-- 操作类型 -->
          <template #operateType="{ row }">
            <el-tag
              v-if="getOperateTypeName(row.operateType)"
              :type="getOperateTypeTag(row.operateType)"
              size="small"
            >
              {{ getOperateTypeName(row.operateType) }}
            </el-tag>
          </template>

          <!-- 发起人 -->
          <template #commitUser="{ row }">
            <span>{{ getUserName(row.commitUserId) }}</span>
          </template>

          <!-- 指令代号 -->
          <template #code="{ row }">
            <div>
              <div>{{ row.code }}</div>
              <div v-if="row.fileCode">({{ row.fileCode }})</div>
            </div>
          </template>

          <!-- 指令类型 -->
          <template #insType="{ row }">
            <span class="font-color-green">{{ getInsTypeName(row.type) }}</span>
          </template>

          <!-- 校对人 -->
          <template #verifyInfo="{ row }">
            <div class="duty-user">
              <el-popover
                placement="top-start"
                v-for="item in parseUserList(row.verifyInfoList)"
                :key="item.userId"
                :width="200"
                trigger="hover"
              >
                <template #reference>
                  <el-tag
                    :type="getVerifyTagType(item.status)"
                    size="small"
                    style="margin: 0 3px 3px 0px"
                  >
                    <span>{{ item.nickname }}</span>
                  </el-tag>
                </template>
                <div>
                  <div style="margin-bottom: 4px">
                    校对时间：{{ item?.applyTime }}
                  </div>
                  <div>校对描述：{{ item?.desc }}</div>
                </div>
              </el-popover>
            </div>
          </template>

          <!-- 审批人 -->
          <template #applyInfo="{ row }">
            <div class="duty-user">
              <el-popover
                v-for="item in parseUserList(row.applyInfoList)"
                :key="item.userId"
                placement="top-start"
                :width="200"
                trigger="hover"
              >
                <template #reference>
                  <el-tag
                    :type="getApplyTagType(item.status)"
                    size="small"
                    style="margin: 0 3px 3px 0px"
                  >
                    <span>{{ item.nickname }}</span>
                  </el-tag>
                </template>
                <div>
                  <div style="margin-bottom: 4px">
                    审批时间：{{ item?.applyTime }}
                  </div>
                  <div>审批描述：{{ item?.desc }}</div>
                </div>
              </el-popover>
            </div>
          </template>
        </vxe-grid>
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
import { useElementSize } from '@vueuse/core'
import type { VxeGridInstance } from 'vxe-table'

import { computed, nextTick, onMounted, onUnmounted, reactive, ref } from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { useAppStore, useUserStore } from '@/store'
import eventbus from '@/utils/eventbus'
import { instructionApi } from '@/utils/generatedRequest'

import { getOperateTypeName } from '../hooks/useInstructionUtils'

const userStore = useUserStore()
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
const outerTableRef = ref<VxeGridInstance>()
const innerTableRef = ref<VxeGridInstance>()
const idUserMaps = computed(() => userStore.idNicknameMap)
const tableData = ref<any[]>([])
const selectedRows = ref<any[]>([])
const checkInsList = ref<string[]>([])
const outerColumns = ref<any[]>([])
const innerColumns = ref<any[]>([])
const tableContainerRef = ref<HTMLElement>()

// 使用 useElementSize 动态计算表格容器高度
const { height: containerHeight } = useElementSize(tableContainerRef)
const tableHeight = computed(() => {
  // 如果容器高度存在，返回高度，否则返回默认值
  return containerHeight.value > 0 ? containerHeight.value : 600
})

const tablePage = reactive({
  current: 1,
  size: 99999,
  total: 0,
})

const checkForm = reactive({
  success: true,
  description: '',
})

const getUserName = (userId: string) => {
  return idUserMaps.value[userId] || ''
}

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
    5: '',
  }
  return tagMap[type] || ''
}

/**
 * 获取指令类型名称
 */
const getInsTypeName = (type: number) => {
  const typeMap: Record<number, string> = {
    1: '直接指令',
    2: '间接指令',
    3: '程控指令块',
    4: '程控数据块',
  }
  return typeMap[type] || ''
}

/**
 * 获取校审状态描述
 */
const getInsStatusDesc = (insStatus: number) => {
  const statusMap: Record<number, string> = {
    1: '校验中',
    2: '校验失败',
    3: '审核中',
    4: '审核失败',
    5: '审核通过',
  }
  return statusMap[insStatus] || ''
}

/**
 * 获取校审状态标签类型
 */
const getInsStatusTagType = (
  insStatus: number
): '' | 'success' | 'danger' | 'warning' => {
  const tagMap: Record<number, '' | 'success' | 'danger' | 'warning'> = {
    1: '',
    2: 'danger',
    3: '',
    4: 'danger',
    5: 'success',
  }
  return tagMap[insStatus] || ''
}

/**
 * 获取校对审批描述
 */
const getCheckOrApproveDesc = (status: number) => {
  const descMap: Record<number, string> = {
    1: '校对',
    3: '审批',
  }
  return descMap[status] || ''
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
  const records = outerTableRef.value?.getCheckboxRecords() || []
  if (records.length === 0) {
    ElMessage.error('请至少选择一条指令')
    return
  }
  const list = setRowStripe(records)
  checkInsList.value = []
  list.forEach((row: any) => {
    if (row.id && !row.parentId) {
      checkInsList.value.push(row.id)
    }
  })

  selectedRows.value = list
  innerVisible.value = true
  nextTick(() => {
    produceColumns('innerTable')
  })
}

/**
 * 解析用户列表（处理JSON字符串或数组）
 */
const parseUserList = (data: any) => {
  let list: any[] = []
  if (typeof data === 'string') {
    try {
      list = JSON.parse(data)
    } catch (error) {
      console.error('解析用户列表失败:', error)
      return []
    }
  } else if (Array.isArray(data)) {
    list = data
  } else {
    return []
  }
  return getUser(list)
}

/**
 * 获取责任人列表
 */
const getUser = (list: any[]) => {
  if (!list || !Array.isArray(list)) return []
  return list.map((user) => ({
    ...user,
    nickname: idUserMaps.value[user.userId] || '',
  }))
}

/**
 * 获取校对标签类型
 */
const getVerifyTagType = (status: number) => {
  switch (status) {
    case 1:
      return 'info'
    case 2:
      return 'danger'
    case 3:
      return 'success'
    default:
      return ''
  }
}

/**
 * 获取审批标签类型
 */
const getApplyTagType = (status: number) => {
  switch (status) {
    case 3:
      return 'info'
    case 4:
      return 'danger'
    case 5:
      return 'success'
    default:
      return ''
  }
}

/**
 * 自定义行数据的斑马纹风格
 */
const setRowStripe = (tableList: any[]) => {
  const treeList: any[] = []
  for (let i = 0; i < tableList.length; i++) {
    const row = { ...tableList[i] }
    row.parentId = null
    treeList.push(row)

    if (isReceived.value) {
      if (row.updateLog?.afterInsInfo && row.updateLog.afterInsInfo !== '{}') {
        row.isHasBefore = true
        const afterInsInfo = JSON.parse(row.updateLog.afterInsInfo)
        afterInsInfo.parentId = row.id
        treeList.push(afterInsInfo)
      }
    } else {
      if (row.changeData) {
        row.isHasBefore = true
        const afterInsInfo = { ...row.changeData }
        afterInsInfo.parentId = true
        treeList.push(afterInsInfo)
      }
    }
  }

  // 斑马条纹设置
  let defRowIndex = 1
  treeList.forEach((row, index, arr) => {
    const preRow = arr[index - 1]
    if (row.parentId && preRow) {
      row.stripe = preRow.stripe
    } else {
      row.defRowIndex = defRowIndex++
      if (index === 0) {
        row.stripe = false
      } else if (preRow) {
        row.stripe = !preRow.stripe
      }
    }
  })
  return treeList
}

/**
 * 生成表格列
 * @param refName 'outerTable' | 'innerTable'
 */
const produceColumns = (refName: 'outerTable' | 'innerTable') => {
  const cols: any[] = []

  if (refName === 'outerTable') {
    // 外层表格列配置
    if (isReceived.value) {
      // 我收到的
      cols.push(
        { type: 'checkbox', width: 40 },
        { field: 'defRowIndex', width: 60, title: '序号' },
        { field: 'satelliteName', title: '卫星名', width: 110 },
        {
          field: 'status',
          title: '校对审批',
          width: 100,
          slots: { default: 'status' },
        },
        {
          field: 'operateType',
          title: '操作类型',
          width: 100,
          slots: { default: 'operateType' },
        },
        {
          title: '发起人',
          width: 120,
          slots: { default: 'commitUser' },
        },
        {
          field: 'groupInfo',
          title: '指令分组',
          width: 120,
        },
        {
          field: 'code',
          title: '指令代号',
          width: 140,
          sortable: true,
          slots: { default: 'code' },
        },
        {
          field: 'type',
          title: '指令类型',
          width: 120,
          slots: { default: 'insType' },
        },
        { field: 'name', title: '指令名称', minWidth: 120 },
        { field: 'content', title: '指令数据', minWidth: 200 },
        {
          title: '校对人',
          width: 220,
          slots: { default: 'verifyInfo' },
        },
        {
          title: '审批人',
          width: 220,
          slots: { default: 'applyInfo' },
        },
        {
          field: 'updateTime',
          title: '更新时间',
          width: 160,
          sortable: true,
        }
      )
    } else {
      // 我发起的
      cols.push(
        { field: 'defRowIndex', width: 60, title: '序号' },
        { field: 'satelliteName', title: '卫星名', width: 110 },
        {
          field: 'operateType',
          title: '操作类型',
          width: 100,
          slots: { default: 'operateType' },
        },
        {
          field: 'groupInfo',
          title: '指令分组',
          width: 120,
        },
        {
          field: 'code',
          title: '指令代号',
          width: 140,
          sortable: true,
          slots: { default: 'code' },
        },
        {
          field: 'type',
          title: '指令类型',
          width: 120,
          slots: { default: 'insType' },
        },
        { field: 'name', title: '指令名称', minWidth: 120 },
        { field: 'content', title: '指令数据', minWidth: 200 },
        {
          field: 'insStatus',
          title: '校审状态',
          width: 110,
          slots: { default: 'insStatus' },
        },
        {
          title: '校对人',
          width: 220,
          slots: { default: 'verifyList' },
        },
        {
          title: '审批人',
          width: 220,
          slots: { default: 'applyList' },
        },
        {
          field: 'createTime',
          title: '发起时间',
          width: 160,
          sortable: true,
        },
        {
          field: 'endTime',
          title: '完成时间',
          width: 160,
          sortable: true,
        }
      )
    }
    outerColumns.value = cols
  } else {
    // 内层表格列配置
    cols.push(
      { field: 'defRowIndex', width: 60, title: '序号' },
      { field: 'satelliteName', title: '卫星名', width: 110 },
      {
        field: 'status',
        title: '校对审批',
        width: 100,
        slots: { default: 'status' },
      },
      {
        field: 'operateType',
        title: '操作类型',
        width: 100,
        slots: { default: 'operateType' },
      },
      {
        title: '发起人',
        width: 120,
        slots: { default: 'commitUser' },
      },
      {
        field: 'groupInfo',
        title: '指令分组',
        width: 120,
      },
      {
        field: 'code',
        title: '指令代号',
        width: 140,
        sortable: true,
        slots: { default: 'code' },
      },
      {
        field: 'type',
        title: '指令类型',
        width: 120,
        slots: { default: 'insType' },
      },
      { field: 'name', title: '指令名称', minWidth: 120 },
      { field: 'content', title: '指令数据', minWidth: 200 },
      {
        title: '校对人',
        width: 220,
        slots: { default: 'verifyInfo' },
      },
      {
        title: '审批人',
        width: 220,
        slots: { default: 'applyInfo' },
      }
    )
    innerColumns.value = cols
  }
}

/**
 * 行样式类名
 */
const rowClassName = ({ row }: any) => {
  if (row.stripe && row.parentId) {
    return 'row--stripe has--before'
  } else if (row.stripe) {
    return 'row--stripe'
  } else if (row.parentId) {
    return 'has--parent'
  }
  return ''
}

/**
 * checkbox 配置
 */
const checkboxConfig = {
  checkMethod: ({ row }: any) => !row.parentId,
  visibleMethod: ({ row }: any) => !row.parentId,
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
  if (received) {
    await getManageList()
  } else {
    await getMyApplyList()
  }
}

/**
 * 我收到的
 */
const getManageList = async () => {
  receiveLoading.value = true
  try {
    const response: any =
      await instructionApi.instructionControllerGetManageList({
        current: '1',
        size: '99999',
      })
    if (response.data.status && response.data.info) {
      const { total, records } = response.data.info
      tablePage.total = total || 0

      nextTick(() => {
        produceColumns('outerTable')
        const list = setRowStripe(records || [])
        tableData.value = list
      })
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
const getMyApplyList = async () => {
  launchLoading.value = true
  try {
    const response: any = await instructionApi.instructionControllerMyApplyList(
      {
        current: '1',
        size: '99999',
      }
    )
    if (response.data.status) {
      const { total, records } = response.data.info || {}
      tablePage.total = total || 0

      // 合并 insData 到记录中
      const mergeRecords = (records || []).map((e: any) => {
        const mergeE = { ...e, ...e.insData }
        delete mergeE.insData
        return mergeE
      })

      nextTick(() => {
        produceColumns('outerTable')
        const list = setRowStripe(mergeRecords)
        tableData.value = list
      })
    }
  } catch (error) {
    console.error('获取我发起的列表失败:', error)
  } finally {
    launchLoading.value = false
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
    nextTick(() => {
      produceColumns('outerTable')
      const list = setRowStripe(info.records || [])
      tableData.value = list
    })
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

    .duty-user {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      height: 48px;
      overflow-y: auto;

      &::-webkit-scrollbar {
        display: none !important;
      }
    }

    .font-color-green {
      color: #1da650;
    }

    .el-tag {
      padding: 0 12px;
      color: #2a67eb;
      background-color: #dbeafe;
    }

    .el-tag--success {
      color: #16a34a;
      background-color: #dcfce7;
    }

    .el-tag--danger {
      color: #dc2626;
      background-color: #fee2e2;
    }

    .el-tag--warning {
      color: #e37318;
      background-color: #fff1e9;
    }

    .el-tag--info {
      color: #979797;
      background-color: #d8d8d8;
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

  .duty-user {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    height: 48px;
    overflow-y: auto;

    &::-webkit-scrollbar {
      display: none !important;
    }
  }

  .el-tag {
    padding: 0 12px;
    color: #2a67eb;
    background-color: #dbeafe;
  }

  .el-tag--success {
    color: #16a34a;
    background-color: #dcfce7;
  }

  .el-tag--danger {
    color: #dc2626;
    background-color: #fee2e2;
  }

  .el-tag--warning {
    color: #e37318;
    background-color: #fff1e9;
  }

  .el-tag--info {
    color: #979797;
    background-color: #d8d8d8;
  }
}

// 斑马纹样式
:deep(.vxe-table) {
  .row--stripe {
    background-color: #fafafa !important;
  }

  .has--parent,
  .has--before {
    .vxe-cell--label,
    .font-color-green {
      color: #1da650 !important;
    }
  }
}
</style>
