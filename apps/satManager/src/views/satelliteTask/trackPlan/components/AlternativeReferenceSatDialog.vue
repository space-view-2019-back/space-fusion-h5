<template>
  <Dialog
    title="备选基准星"
    v-model:visible="dialogVisible"
    width="800px"
    :before-close="handleClose"
    destroy-on-close
    class="alternative-reference-sat-dialog"
  >
    <div class="alternative-reference-sat-config">
      <!-- 搜索栏 -->
      <div class="search-bar">
        <Input
          v-model="searchKeyword"
          class="w-[200px]!"
          placeholder="请输入卫星名搜索"
          clearable
        />
      </div>

      <!-- 表格容器 -->
      <div class="table-wrapper" ref="tableContainer">
        <vxe-table
          ref="tableRef"
          :data="tableData"
          :row-config="{ isHover: true, useKey: true, keyField: 'satelliteId' }"
          :scroll-y="{ enabled: true, gt: 20 }"
          align="center"
          border="full"
          :loading="tableLoading"
          :height="containerHeight"
        >
          <vxe-column type="seq" title="序号" width="60" />
          <vxe-column field="satelliteName" title="卫星名" min-width="150" />
          <vxe-column field="catalogNumber" title="两行编号" min-width="120" />
          <vxe-column title="操作" width="100" fixed="right">
            <template #default="{ row }">
              <el-switch
                v-model="row.isSelected"
                @change="handleSwitchChange(row)"
              />
            </template>
          </vxe-column>
        </vxe-table>
      </div>
    </div>

    <!-- 底部按钮 -->
    <template #footer>
      <span class="dialog-footer">
        <Button @click="handleClose">关 闭</Button>
      </span>
    </template>
  </Dialog>
</template>

<script lang="ts" setup>
import { useAppStore } from '@common/store'
import { useElementSize } from '@vueuse/core'

import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

import { ElMessage } from 'element-plus'

import { Button, Dialog, Input } from '@monorepo/ui'

import { ShowSatelliteVo } from '@/api/generated/sat-basic'
import type { SaveSatelliteFormationParamDTO } from '@/api/generated/sat-space-dynamics'
import { SaveSatelliteFormationParamDTOTypeEnum } from '@/api/generated/sat-space-dynamics'
import eventbus from '@/utils/eventbus'
import {
  satelliteApi,
  satelliteFormationParamApi,
} from '@/utils/generatedRequest'

// 表格行数据类型
interface TableRowData {
  satelliteId: string
  satelliteName: string
  isSelected: boolean
  recordId?: string // 已选中记录的ID（用于删除）
}

const dialogVisible = ref(false)
const tableLoading = ref(false)
const searchKeyword = ref('')
const tableContainer = ref<HTMLElement | null>(null)

// 使用 vueuse 计算容器高度
const { height: containerHeight } = useElementSize(tableContainer)

// 已选中的卫星列表（从接口获取）
const selectedSatellites = ref<TableRowData[]>([])

// 全星座卫星列表
const fullSatelliteList = ref<TableRowData[]>([])

// 合并后的表格数据
const tableData = computed(() => {
  // 已选中的卫星放在前面，按卫星名排序
  const selected = selectedSatellites.value
    .map((item) => ({
      ...item,
      isSelected: true,
    }))
    .sort((a, b) => a.satelliteName.localeCompare(b.satelliteName))
  // 获取已选中的卫星ID集合
  const selectedIds = new Set(
    selectedSatellites.value.map((s) => s.satelliteId)
  )
  // 未选中的卫星放在后面（排除已选中的），按卫星名排序
  const unselected = fullSatelliteList.value
    .filter((item) => !selectedIds.has(item.satelliteId))
    .map((item) => ({
      ...item,
      isSelected: false,
    }))
    .sort((a, b) => a.satelliteName.localeCompare(b.satelliteName))
  const allData = [...selected, ...unselected]

  // 根据搜索关键词过滤
  if (!searchKeyword.value.trim()) {
    return allData
  }
  const keyword = searchKeyword.value.trim().toLowerCase()
  return allData.filter((item) =>
    item.satelliteName.toLowerCase().includes(keyword)
  )
})

// 打开对话框
const openDialog = async () => {
  dialogVisible.value = true
  await fetchAllData()
}

// 关闭对话框
const handleClose = () => {
  dialogVisible.value = false
}

const IdSatelliteMap = new Map<string, any>()

// 获取所有数据
const fetchAllData = async () => {
  tableLoading.value = true
  try {
    // 并行请求两个接口
    const [selectedRes, fullRes] = await Promise.all([
      satelliteFormationParamApi.satelliteFormationParamControllerList({
        type: SaveSatelliteFormationParamDTOTypeEnum.FORMATION_SATELLITE_CFG,
      }),
      satelliteApi.satelliteControllerList({}),
    ])

    // 处理全星座卫星列表
    if (fullRes.data?.status && fullRes.data.info) {
      fullSatelliteList.value = fullRes.data.info.map(
        (item: ShowSatelliteVo) => {
          IdSatelliteMap.set(item.id!, item)
          return {
            satelliteId: item.id!,
            satelliteName: item.cnName || '',
            catalogNumber: item.catalogNumber,
            isSelected: false,
          }
        }
      )
    }

    // 处理已选中的卫星数据
    if (selectedRes.data?.status && selectedRes.data.info) {
      selectedSatellites.value = selectedRes.data.info.map((item: any) => ({
        satelliteId: item.satelliteId,
        satelliteName:
          IdSatelliteMap.get(item.satelliteId).cnName || item.satelliteId,
        catalogNumber:
          IdSatelliteMap.get(item.satelliteId).catalogNumber ||
          item.satelliteId,
        recordId: item.id,
        isSelected: true,
      }))
    }
  } catch (error) {
    console.error('获取数据失败:', error)
    ElMessage.error('获取数据失败')
  } finally {
    tableLoading.value = false
  }
}

// Switch 切换事件
const handleSwitchChange = async (row: TableRowData) => {
  try {
    if (row.isSelected) {
      // 开启：调用保存接口
      const params: SaveSatelliteFormationParamDTO = {
        satelliteId: row.satelliteId,
        refSatelliteId: '',
        type: SaveSatelliteFormationParamDTOTypeEnum.FORMATION_SATELLITE_CFG,
      }
      const res =
        await satelliteFormationParamApi.satelliteFormationParamControllerSaveOrUpdate(
          params
        )
      if (res.data?.status) {
        ElMessage.success('添加成功')
        // 刷新列表获取最新数据（接口返回的 info 为空，无法获取 recordId）
        await fetchAllData()
        // 通知 SatelliteParamsTab 刷新数据
        eventbus.$emit('refreshFormationParams')
      } else {
        ElMessage.error('添加失败')
        row.isSelected = false // 恢复状态
      }
    } else {
      // 关闭：调用删除接口
      if (!row.recordId) {
        ElMessage.warning('未找到记录ID')
        row.isSelected = true // 恢复状态
        return
      }
      const res =
        await satelliteFormationParamApi.satelliteFormationParamControllerRemove(
          row.recordId
        )
      if (res.status) {
        ElMessage.success('删除成功')
        // 刷新列表保持数据一致
        await fetchAllData()
        // 通知 SatelliteParamsTab 刷新数据
        eventbus.$emit('refreshFormationParams')
      } else {
        ElMessage.error('删除失败')
        row.isSelected = true // 恢复状态
      }
    }
  } catch (error) {
    console.error('操作失败:', error)
    ElMessage.error('操作失败')
    row.isSelected = !row.isSelected // 恢复原状态
  }
}

// 监听打开事件
onMounted(() => {
  eventbus.$on('openAlternativeReferenceSatDialog', openDialog)
})

// 组件卸载时取消订阅
onBeforeUnmount(() => {
  eventbus.$off('openAlternativeReferenceSatDialog')
})
</script>

<style lang="scss" scoped>
.alternative-reference-sat-dialog {
  :deep(.el-dialog__body) {
    height: calc(70vh - 120px);
  }

  .alternative-reference-sat-config {
    display: flex;
    flex-direction: column;
    padding: 20px;
    height: 100%;

    .search-bar {
      margin-bottom: 16px;
    }

    .table-wrapper {
      flex: 1;
      overflow: auto;
    }
  }
}
</style>
