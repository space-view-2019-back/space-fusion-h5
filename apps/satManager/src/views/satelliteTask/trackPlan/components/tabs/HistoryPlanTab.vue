<template>
  <div class="history-plan-tab" ref="tabContainer">
    <vxe-table
      border
      :height="tableHeight"
      :data="tableData"
      :row-config="{ useKey: true, keyField: 'id' }"
      :scroll-y="{ enabled: true, gt: 20 }"
      :scroll-x="{ enabled: true }"
      :loading="loading"
      align="center"
      class="history-table"
    >
      <vxe-column type="seq" title="序号" width="70" fixed="left" />
      <vxe-column field="planType" title="规划类型" min-width="120" />
      <vxe-column field="satelliteCode" title="卫星代号" min-width="100" />
      <vxe-column field="noradId" title="NORAD编号" min-width="110" />
      <vxe-column
        field="executeStartTime"
        title="规划执行开始时间（BJT）"
        min-width="160"
      />
      <vxe-column
        field="executeEndTime"
        title="规划执行结束时间（BJT）"
        min-width="160"
      />
      <vxe-column
        field="totalIgnitionCount"
        title="累计点火次数"
        min-width="120"
      />
      <vxe-column
        field="totalIgnitionDuration"
        title="累计点火时长(分钟)"
        min-width="140"
      />
      <vxe-column
        field="fuelConsumption"
        title="理论燃料消耗(kg)"
        min-width="150"
      />
      <vxe-column field="success" title="执行状态" min-width="100">
        <template #default="{ row }">
          <Tag :type="row.success ? 'success' : 'danger'">
            {{ row.success ? '成功' : '失败' }}
          </Tag>
        </template>
      </vxe-column>
      <vxe-column field="createTime" title="记录时间（BJT）" min-width="160" />
      <vxe-column title="操作" min-width="120" fixed="right">
        <template #default="{ row }">
          <Button
            type="primary"
            link
            size="small"
            @click="handleViewDetail(row)"
          >
            查看详情
          </Button>
          <Button type="danger" link size="small" @click="handleDelete(row)">
            删除
          </Button>
        </template>
      </vxe-column>
    </vxe-table>

    <!-- 分页 -->
    <div class="pagination-wrapper">
      <el-pagination
        v-model:current-page="pagination.currentPage"
        v-model:page-size="pagination.pageSize"
        :page-sizes="[10, 20, 50, 100]"
        size="small"
        :total="pagination.total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>

    <!-- 详情弹窗 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="历史规划详情"
      width="800px"
      destroy-on-close
    >
      <el-descriptions v-if="currentDetail" :column="2" border>
        <el-descriptions-item label="规划类型">
          {{ currentDetail.planType }}
        </el-descriptions-item>
        <el-descriptions-item label="执行状态">
          <Tag :type="currentDetail.success ? 'success' : 'danger'">
            {{ currentDetail.success ? '成功' : '失败' }}
          </Tag>
        </el-descriptions-item>
        <el-descriptions-item label="卫星代号">
          {{ currentDetail.satelliteCode }}
        </el-descriptions-item>
        <el-descriptions-item label="NORAD编号">
          {{ currentDetail.noradId }}
        </el-descriptions-item>
        <el-descriptions-item label="规划执行开始时间">
          {{ currentDetail.executeStartTime }}
        </el-descriptions-item>
        <el-descriptions-item label="规划执行结束时间">
          {{ currentDetail.executeEndTime }}
        </el-descriptions-item>
        <el-descriptions-item label="首次电推启动时刻">
          {{ currentDetail.firstIgnitionTime }}
        </el-descriptions-item>
        <el-descriptions-item label="累计点火次数">
          {{ currentDetail.totalIgnitionCount }}
        </el-descriptions-item>
        <el-descriptions-item label="累计点火时长">
          {{ currentDetail.totalIgnitionDuration }} 分钟
        </el-descriptions-item>
        <el-descriptions-item label="理论燃料消耗">
          {{ currentDetail.fuelConsumption }} kg
        </el-descriptions-item>
        <el-descriptions-item label="轨控指标">
          {{ currentDetail.orbitControlIndex }}
        </el-descriptions-item>
        <el-descriptions-item label="理论轨控量">
          {{ currentDetail.theoreticalControlAmount }}
        </el-descriptions-item>
        <el-descriptions-item label="推力">
          {{ currentDetail.thrust }} N
        </el-descriptions-item>
        <el-descriptions-item label="比冲">
          {{ currentDetail.specificImpulse }} s
        </el-descriptions-item>
        <el-descriptions-item label="记录时间">
          {{ currentDetail.createTime }}
        </el-descriptions-item>
        <el-descriptions-item label="备注">
          {{ currentDetail.remark || '-' }}
        </el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <span class="dialog-footer">
          <Button @click="detailDialogVisible = false">关 闭</Button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import { useElementSize } from '@vueuse/core'

import { computed, reactive, ref } from 'vue'

import { ElMessage, ElMessageBox } from 'element-plus'

import { Button, Tag } from '@monorepo/ui'

// 历史规划记录类型
interface HistoryPlanRecord {
  id: string
  planType: string // 规划类型：自动规划/制定规划
  satelliteCode: string
  noradId: string
  executeStartTime: string
  executeEndTime: string
  firstIgnitionTime: string
  totalIgnitionCount: number
  totalIgnitionDuration: number
  fuelConsumption: number
  orbitControlIndex: string
  theoreticalControlAmount: string
  thrust: number
  specificImpulse: number
  success: boolean
  remark: string
  createTime: string
}

const tabContainer = ref<HTMLElement>()
const { height } = useElementSize(tabContainer)

const tableHeight = computed(() => {
  // 减去分页高度
  return height.value ? height.value - 50 : undefined
})

const loading = ref(false)

// 分页配置
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 50,
})

// 模拟数据生成函数
const generateMockData = (
  count: number,
  startIndex: number
): HistoryPlanRecord[] => {
  const data: HistoryPlanRecord[] = []
  const planTypes = ['升轨部署自动规划', '升轨部署制定规划']
  const satellites = [
    { code: 'SAT001', noradId: '10001' },
    { code: 'SAT002', noradId: '10002' },
    { code: 'SAT003', noradId: '10003' },
  ]

  for (let i = 0; i < count; i++) {
    const index = startIndex + i
    const sat = satellites[index % satellites.length]
    const isAuto = index % 2 === 0
    const success = index % 5 !== 0 // 80%成功率
    const baseDate = new Date(2026, 2, 18 - Math.floor(index / 3))

    const pad = (n: number) => n.toString().padStart(2, '0')
    const formatTime = (d: Date) =>
      `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`

    data.push({
      id: `history-${index + 1}`,
      planType: planTypes[isAuto ? 0 : 1],
      satelliteCode: sat.code,
      noradId: sat.noradId,
      executeStartTime: formatTime(baseDate),
      executeEndTime: formatTime(new Date(baseDate.getTime() + 5 * 60 * 1000)),
      firstIgnitionTime: formatTime(
        new Date(baseDate.getTime() + 30 * 60 * 1000)
      ),
      totalIgnitionCount: Math.floor(Math.random() * 20) + 5,
      totalIgnitionDuration: Math.round((Math.random() * 50 + 20) * 10) / 10,
      fuelConsumption: Math.round((Math.random() * 5 + 1) * 100) / 100,
      orbitControlIndex: ['半长轴偏差修正', '相位调整', '轨道维持'][index % 3],
      theoreticalControlAmount: `Δa = ${Math.floor(Math.random() * 500 + 100)}m`,
      thrust: 0.5,
      specificImpulse: 3000,
      success,
      remark: success ? '' : '规划执行失败：燃料不足',
      createTime: formatTime(baseDate),
    })
  }

  return data
}

// 表格数据
const tableData = ref<HistoryPlanRecord[]>([])

// 获取数据
const fetchData = () => {
  loading.value = true

  // 模拟异步请求
  setTimeout(() => {
    const startIndex = (pagination.currentPage - 1) * pagination.pageSize
    const data = generateMockData(pagination.pageSize, startIndex)
    // 先按卫星代号排序，再按记录时间排序
    tableData.value = data.sort((a, b) => {
      if (a.satelliteCode !== b.satelliteCode) {
        return a.satelliteCode.localeCompare(b.satelliteCode)
      }
      return b.createTime.localeCompare(a.createTime) // 按时间倒序
    })
    loading.value = false
  }, 300)
}

// 初始化加载数据
fetchData()

// 分页大小变化
const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.currentPage = 1
  fetchData()
}

// 页码变化
const handleCurrentChange = (page: number) => {
  pagination.currentPage = page
  fetchData()
}

// 详情弹窗
const detailDialogVisible = ref(false)
const currentDetail = ref<HistoryPlanRecord | null>(null)

// 查看详情
const handleViewDetail = (row: HistoryPlanRecord) => {
  currentDetail.value = row
  detailDialogVisible.value = true
}

// 删除记录
const handleDelete = (row: HistoryPlanRecord) => {
  ElMessageBox.confirm('确定删除该历史规划记录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      const index = tableData.value.findIndex((item) => item.id === row.id)
      if (index > -1) {
        tableData.value.splice(index, 1)
        pagination.total -= 1
      }
      ElMessage.success('删除成功')
    })
    .catch(() => {})
}

defineExpose({
  updateHeight: () => {},
})
</script>

<style lang="scss" scoped>
.history-plan-tab {
  height: 100%;
  overflow: hidden;
  display: flex;
  flex-direction: column;

  .history-table {
    flex: 1;
    overflow: hidden;

    :deep(.vxe-table--header) {
      .vxe-header--column {
        background-color: var(--fill-light);
        font-weight: 600;
      }
    }

    :deep(.vxe-body--row) {
      background-color: var(--vxe-body-row);
    }
  }

  .pagination-wrapper {
    flex-shrink: 0;
    padding: 12px 0;
    display: flex;
    justify-content: flex-end;
    background-color: var(--fill-dark);
  }
}
</style>
