<template>
  <div class="weight-table" ref="tableContainer">
    <vxe-table
      ref="xTable"
      :data="tableData"
      :height="tableHeight"
      align="center"
      stripe
      border="inner"
      show-overflow
      show-header-overflow
      :scroll-y="{ enabled: true, gt: 0 }"
      :row-config="{ height: 60, useKey: true }"
      :virtual-y-config="{ enabled: true, gt: 0 }"
      :checkbox-config="{ trigger: 'row', highlight: true }"
      @checkbox-change="onSelectionChange"
      @checkbox-all="onSelectionChange"
    >
      <vxe-column type="checkbox" width="50" fixed="left" />
      <vxe-column type="seq" width="70" title="序号" />
      <vxe-column field="styleId" title="型号" min-width="150">
        <template #default="{ row }">
          {{ getStyleName(row.styleId) }}
        </template>
      </vxe-column>
      <vxe-column field="workType" title="工作类型" min-width="150">
        <template #default="{ row }">
          {{ getWorkTypeLabel(row.workType) }}
        </template>
      </vxe-column>
      <vxe-column field="techGroupId" title="专业组" min-width="150">
        <template #default="{ row }">
          {{ row.techGroupName || getTechGroupName(row.techGroupId) }}
        </template>
      </vxe-column>
      <vxe-column field="weight" title="权重" min-width="100" />
      <vxe-column field="createTime" title="创建时间" min-width="180" />
      <vxe-column field="updateTime" title="更新时间" min-width="180" />
      <vxe-column field="createUserId" title="创建人" min-width="150">
        <template #default="{ row }">
          {{ getUserName(row.createUserId) }}
        </template>
      </vxe-column>
      <vxe-column field="updateUserId" title="更新人" min-width="150">
        <template #default="{ row }">
          {{ getUserName(row.updateUserId) }}
        </template>
      </vxe-column>
      <vxe-column title="操作" width="160" fixed="right">
        <template #default="{ row }">
          <Button
            link
            type="primary"
            @click.stop="handleEdit(row)"
            v-auth="['新增或编辑', route]"
          >
            编辑
          </Button>
          <Popconfirm title="确认删除该配置？" @confirm="handleDelete(row)">
            <template #reference>
              <Button link type="danger" v-auth="['删除', route]" @click.stop>
                删除
              </Button>
            </template>
          </Popconfirm>
        </template>
      </vxe-column>
    </vxe-table>

    <el-pagination
      layout="total, sizes, prev, pager, next"
      :total="total"
      :current-page="queryParams.current"
      :page-size="queryParams.size"
      :page-sizes="[10, 20, 50, 100]"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />

    <SaveDialog ref="saveDialogRef" @refresh="getList" />
  </div>
</template>

<script lang="ts" setup>
import { useElementSize } from '@vueuse/core'
import { debounce } from 'lodash-es'

import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage, ElMessageBox } from 'element-plus'

import { Button, Popconfirm } from '@monorepo/ui'

import {
  batchRemoveEstimateWorkDurationWeightApi,
  getEstimateWorkDurationWeightListPageApi,
  removeEstimateWorkDurationWeightApi,
} from '@/api/estimateWorkDurationWeight'
import {
  EstimateWorkDurationWeightVo,
  WORK_TYPE_OPTIONS,
  WorkTypeEnum,
} from '@/api/estimateWorkDurationWeight/types'
import { getAllTechGroupListApi } from '@/api/techGroup'
import { modeListApi } from '@/api/work'
import { useUserStore } from '@/store'
import eventbus from '@/utils/eventbus'

import SaveDialog from './SaveDialog.vue'

const route = useRoute()

const userStore = useUserStore()
const tableContainer = ref<HTMLElement>()
const xTable = ref()
const saveDialogRef = ref()

const { height } = useElementSize(tableContainer)
const tableHeight = computed(() => height.value - 44)

const tableData = ref<EstimateWorkDurationWeightVo[]>([])
const total = ref(0)
const loading = ref(false)
const selectedRows = ref<EstimateWorkDurationWeightVo[]>([])

// 用于显示名称的映射
const styleOptions = ref<OptionType[]>([])
const techGroupMap = ref<Map<number, string>>(new Map())

const queryParams = ref({
  current: 1,
  size: 10,
  styleId: undefined as number | undefined,
  workType: undefined as undefined | WorkTypeEnum,
  techGroupId: undefined as number | undefined,
})

function getUserName(userId: number) {
  return userStore.idNicknameMap[userId] || userId
}

function getStyleName(styleId: number): string {
  // 递归查找型号名称（统一转为字符串比较，避免 number/string 类型不匹配）
  const targetId = String(styleId)
  function findLabel(options: OptionType[]): string {
    for (const opt of options) {
      if (String(opt.value) === targetId) {
        return opt.label
      }
      if (opt.children?.length) {
        const found = findLabel(opt.children)
        if (found) return found
      }
    }
    return ''
  }
  return findLabel(styleOptions.value) || String(styleId)
}

function getWorkTypeLabel(workType: number): string | number {
  const option = WORK_TYPE_OPTIONS.find((opt) => opt.value === workType)
  return option?.label || workType
}

function getTechGroupName(techGroupId: number): string {
  return techGroupMap.value.get(techGroupId) || String(techGroupId)
}

async function loadOptions() {
  // 加载型号选项
  const styleRes = await modeListApi()
  if (styleRes.status) {
    styleOptions.value = styleRes.info
  }
  // 加载专业组选项
  const techGroupRes = await getAllTechGroupListApi()
  if (techGroupRes.status) {
    techGroupMap.value = new Map(
      techGroupRes.info.map((item) => [item.id, item.techGroup])
    )
  }
}

function onSelectionChange() {
  const records = xTable.value?.getCheckboxRecords() || []
  selectedRows.value = records
  eventbus.$emit('selectionChange', records)
}

const debounceGetList = debounce(async () => {
  try {
    const res = await getEstimateWorkDurationWeightListPageApi({
      current: queryParams.value.current,
      size: queryParams.value.size,
      styleId: queryParams.value.styleId,
      workType: queryParams.value.workType,
      techGroupId: queryParams.value.techGroupId,
    })
    if (res.status) {
      tableData.value = res.info.records
      total.value = res.info.total
    }
  } finally {
    loading.value = false
  }
}, 200)

async function getList(hideLoading = false) {
  if (!hideLoading) loading.value = true
  debounceGetList()
}

function handleEdit(row: EstimateWorkDurationWeightVo) {
  saveDialogRef.value?.open(row)
}

async function handleDelete(row: EstimateWorkDurationWeightVo) {
  const res = await removeEstimateWorkDurationWeightApi({ id: row.id })
  if (res.status) {
    ElMessage.success('删除成功')
    getList()
  }
}

async function handleBatchDelete() {
  if (!selectedRows.value.length) {
    ElMessage.warning('请先选择要删除的记录')
    return
  }
  await ElMessageBox.confirm(
    `确认批量删除选中的 ${selectedRows.value.length} 条记录？`,
    '提示',
    { type: 'warning' }
  )
  const ids = selectedRows.value.map((r) => r.id)
  const res = await batchRemoveEstimateWorkDurationWeightApi({ ids })
  if (res.status) {
    ElMessage.success('批量删除成功')
    xTable.value?.clearCheckboxRow()
    selectedRows.value = []
    eventbus.$emit('selectionChange', [])
    getList()
  }
}

function handleSizeChange(size: number) {
  queryParams.value.size = size
  queryParams.value.current = 1
  getList()
}

function handleCurrentChange(page: number) {
  queryParams.value.current = page
  getList()
}

onMounted(() => {
  loadOptions()
  eventbus.$on('queryWeight', (params: any) => {
    queryParams.value = {
      ...queryParams.value,
      ...params,
      current: 1,
    }
    getList()
  })
  eventbus.$on('refreshWeightTable', () => {
    getList()
  })
  eventbus.$on('openSaveDialog', (row: EstimateWorkDurationWeightVo | null) => {
    saveDialogRef.value?.open(row)
  })
  eventbus.$on('triggerBatchDelete', () => {
    handleBatchDelete()
  })
  getList()
})

onBeforeUnmount(() => {
  eventbus.$off('queryWeight')
  eventbus.$off('refreshWeightTable')
  eventbus.$off('openSaveDialog')
  eventbus.$off('triggerBatchDelete')
  eventbus.$off('selectionChange')
})
</script>

<style lang="scss" scoped>
.weight-table {
  display: flex;
  flex-direction: column;
  height: 100%;

  .el-pagination {
    justify-content: flex-end;
    padding: 6px 10px;
  }
}
</style>
