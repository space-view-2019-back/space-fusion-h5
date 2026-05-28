<template>
  <div class="table-container" ref="tableContainer">
    <vxe-table
      stripe
      border="inner"
      ref="xTable"
      :auto-resize="false"
      :height="height"
      :data="tableData"
      :row-config="{ isCurrent: true, isHover: true, useKey: true, height: 60 }"
      :scrollY="{ enabled: true, gt: 20 }"
      :column-config="{ resizable: true }"
      :loading="tableLoading"
      align="center"
    >
      <vxe-column type="seq" title="序号" width="70" />
      <vxe-column
        field="constellationName"
        title="所属星座"
        min-width="120"
        sortable
      />
      <vxe-column field="cnName" title="卫星名称" width="120" sortable />
      <vxe-column field="enName" title="卫星代号" min-width="100" sortable />
      <vxe-column
        field="onOrbitDuration"
        title="在轨时长(年)"
        min-width="130"
        sortable
      />
      <vxe-column field="orbitHeight" title="轨道高度(千米)" min-width="130" />
      <vxe-column field="orbitDip" title="轨道倾角(度)" min-width="110" />
      <vxe-column field="catalogNumber" title="两行数编号" min-width="100" />
      <vxe-column title="钉钉机器人" min-width="100">
        <template #default="{ row }">
          <span>{{ row.robotCount > 0 ? '已配置' : '未配置' }}</span>
        </template>
      </vxe-column>
      <vxe-column
        field="stationCount"
        title="可用站点数"
        width="120"
        sortable
      />
      <vxe-column
        field="launchTime"
        title="发射时间"
        min-width="180"
        sortable
      />
      <vxe-column title="操作" width="460">
        <template #default="{ row }">
          <el-button
            type="warning"
            plain
            size="small"
            @click="handleViewEclipseReport(row)"
          >
            地影报告
          </el-button>

          <el-button
            type=""
            plain
            size="small"
            @click="handleViewIntervalChart(row)"
          >
            轨道根数图
          </el-button>

          <el-button
            type="primary"
            plain
            size="small"
            @click="handleViewTLE(row)"
          >
            查看TLE
          </el-button>
          <el-button
            type="success"
            plain
            size="small"
            @click="handleViewOrbitChart(row)"
          >
            平根轨道图
          </el-button>
          <el-button
            type="primary"
            link
            size="small"
            @click="handleEdit(row)"
            v-auth="['编辑卫星', route]"
          >
            编辑
          </el-button>
          <el-popconfirm
            :title="`确认${row.status ? '禁用' : '禁用'}吗？`"
            @confirm="handleDisable(row)"
          >
            <template #reference>
              <el-button
                :type="row.status ? 'danger' : 'success'"
                link
                size="small"
                v-auth="['禁用/启用卫星', route]"
              >
                {{ row.status ? '禁用' : '启用' }}
              </el-button>
            </template>
          </el-popconfirm>
        </template>
      </vxe-column>
    </vxe-table>
  </div>
</template>

<script lang="ts" setup>
import { useElementSize } from '@vueuse/core'
import { debounce } from 'lodash-es'
import { VxeTableInstance } from 'vxe-table'

import { onMounted, onUnmounted, ref, shallowRef } from 'vue'
import { computed } from 'vue'
import { watch } from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { ShowSatelliteVo } from '@/api/generated/sat-basic'
import { useAppStore } from '@/store'
import eventbus from '@/utils/eventbus'
import { satelliteApi } from '@/utils/generatedRequest'

const tableContainer = ref<HTMLElement>()
const app = useAppStore()
const { height } = useElementSize(tableContainer)
const route = useRoute()
/**
 * 更新表格数据
 */

const constellationId = ref('')
const cnName = ref('')
const manage = ref(true)

eventbus.$on('searchSatellite', (data?: any) => {
  if (data) {
    constellationId.value = data.constellationId
    cnName.value = data.cnName
    manage.value = data.manage ?? true
  }
  updateTable()
})

onUnmounted(() => {
  eventbus.$off('searchSatellite')
})

onMounted(() => {
  updateTable()
})

const tableLoading = ref(false)
const tableData = shallowRef<Array<ShowSatelliteVo & { [key: string]: any }>>(
  []
)
const updateTable = async () => {
  tableLoading.value = true
  try {
    const response = await satelliteApi.satelliteControllerList({
      constellationId: constellationId.value,
      cnName: cnName.value,
      manage: manage.value,
    })
    if (response.data.status && response.data.info) {
      // 优化1: 将当前时间提取到循环外，避免重复创建Date对象
      const nowTimestamp = Date.now()
      const msPerYear = 1000 * 60 * 60 * 24 * 365.25

      // 优化2: 将星座列表转换为Map，将O(n*m)的查找复杂度降为O(n)
      const constellationMap = new Map(
        app.satelliteGroupCascader.map((group) => [group.value, group.label])
      )

      // 数据处理
      response.data.info.forEach(
        (item: ShowSatelliteVo & { [key: string]: any }) => {
          // 计算在轨时长
          if (item.launchTime) {
            const launchTimestamp = new Date(item.launchTime).getTime()
            const yearsDiff = (nowTimestamp - launchTimestamp) / msPerYear
            item.onOrbitDuration = yearsDiff.toFixed(2)
          }
          // 使用Map快速查找星座名称
          item.constellationName = item.constellationId
            ? constellationMap.get(item.constellationId) || ''
            : ''
        }
      )

      // 先按星座ID排序，再按卫星名称排序
      response.data.info.sort((a, b) => {
        // 首先按星座ID排序
        if (a.constellationId !== b.constellationId) {
          return (a.constellationId || '').localeCompare(
            b.constellationId || ''
          )
        }
        // 如果星座ID相同，则按卫星名称排序
        return (a.cnName || '').localeCompare(b.cnName || '')
      })

      tableData.value = response.data.info
    }
  } finally {
    // 优化3: 使用try-finally确保loading状态总是被正确重置
    tableLoading.value = false
  }
}

const handleViewEclipseReport = (
  row: ShowSatelliteVo & { [key: string]: any }
) => {
  const satelliteId = row.id!
  const satelliteName = row.cnName ?? ''
  eventbus.$emit('openEclipseReportDialog', satelliteId, satelliteName)
}

const handleViewTLE = (row: ShowSatelliteVo & { [key: string]: any }) => {
  const satelliteId = row.id!
  eventbus.$emit('openTleDetailsDialog', satelliteId)
}

const handleViewOrbitChart = (
  row: ShowSatelliteVo & { [key: string]: any }
) => {
  const satelliteId = row.id!
  eventbus.$emit('openMeanOrbitChartDialog', satelliteId)
}

const handleViewIntervalChart = (
  row: ShowSatelliteVo & { [key: string]: any }
) => {
  const satelliteId = row.id!
  const satelliteName = row.cnName || ''
  eventbus.$emit('openIntervalChartDialog', satelliteId, satelliteName)
}

const handleEdit = (row: ShowSatelliteVo & { [key: string]: any }) => {
  console.log(row)
  eventbus.$emit('openEditSatelliteDialog', row)
}

const handleDisable = async (row: ShowSatelliteVo & { [key: string]: any }) => {
  const response = await satelliteApi.satelliteControllerToggleSatelliteStatus({
    satelliteId: row.id!,
  })
  if (response.data.status) {
    ElMessage.success('操作成功')
    await updateTable()
  }
}

const xTable = ref<VxeTableInstance>()
watch(
  [() => app.containerSize.width],
  debounce(() => {
    xTable.value?.recalculate(true)
  }, 100)
)
</script>
<style lang="scss" scoped>
.table-container {
  flex: 1;
  overflow: hidden;
  border-radius: 8px;
  :deep(.vxe-table--body-wrapper) {
    scrollbar-width: thin !important;
  }
}
.pagination-container {
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 8px;
  padding: 8px;
  background-color: var(--fill-dark);
}
</style>
