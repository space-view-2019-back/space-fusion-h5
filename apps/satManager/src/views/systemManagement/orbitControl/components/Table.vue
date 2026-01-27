<template>
  <div class="orbit-control-table h-full" ref="tableRef">
    <vxe-table
      ref="xTable"
      :align="allAlign"
      :data="tableData"
      :height="height - 40"
      border="none"
      auto-resize
      :row-config="{ isHover: true }"
      show-overflow
      :scroll-y="{ enabled: true, gt: 20 }"
    >
      <vxe-column type="seq" width="50" title="序号" />
      <vxe-column field="satelliteName" title="卫星名称">
        <template #default="{ row }">
          {{ OCStore.satelliteIdToNameMap[row.satelliteId] }}
        </template>
      </vxe-column>
      <vxe-column field="type" title="类型">
        <template #default="{ row }">
          {{ row.type === 0 ? '自动规划' : '手动规划' }}
        </template>
      </vxe-column>
      <!-- 电推持续时间 -->
      <vxe-column title="电推工作时长 (s)" width="140">
        <template #default="{ row }">
          {{ getConditionValue(row.condition, 'electricThrusterDuration') }}
        </template>
      </vxe-column>
      <!-- 控制轨道数 -->
      <vxe-column title="轨控圈数 (圈)" width="120">
        <template #default="{ row }">
          {{ getConditionValue(row.condition, 'controlOrbitCount') }}
        </template>
      </vxe-column>
      <!-- 第一个控制轨道序号 -->
      <vxe-column title="首控圈号" width="160">
        <template #default="{ row }">
          {{ getConditionValue(row.condition, 'firstControlOrbitNumber') }}
        </template>
      </vxe-column>
      <vxe-column field="startTime" title="开始时间" width="160" />
      <vxe-column field="endTime" title="结束时间" width="160" />
      <vxe-column field="status" title="状态" width="100">
        <template #default="{ row }">
          <Button
            v-if="row.status === 0"
            type="warning"
            size="small"
            class="cursor-auto!"
          >
            规划中
          </Button>
          <Button
            v-else-if="row.status === 1"
            type="success"
            size="small"
            class="cursor-auto!"
          >
            规划成功
          </Button>
          <Tooltip
            v-else-if="row.status === 2"
            :content="row.description || '无详细信息'"
            placement="top"
            effect="light"
          >
            <Button type="danger" size="small" class="cursor-auto!">
              规划失败
            </Button>
          </Tooltip>
          <span v-else>-</span>
        </template>
      </vxe-column>
      <vxe-column field="createBy" title="创建人" />
      <vxe-column field="createAt" title="创建时间" width="160" />
      <vxe-column title="操作" width="150" fixed="right">
        <template #default="{ row }">
          <Button type="primary" link @click="viewDetail(row)">查看</Button>
          <Button
            type="success"
            link
            v-if="row.status === 1"
            @click="downloadFile(row.id)"
            v-auth="['轨控任务下载', route, app.satellite?.id]"
          >
            下载
          </Button>
        </template>
      </vxe-column>
    </vxe-table>

    <!-- 查看详情对话框 -->
    <DetailDialog
      v-model:visible="detailDialogVisible"
      :current-plan="currentPlan"
      @close="handleDialogClose"
    />
  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'
import OrbitCtlPlanModel from '@satManager/api/sat-space-dynamics/orbitCtlPlanModel'
import { orbitControlStore } from '@satManager/store/modules/orbitControl'
import { useElementSize } from '@vueuse/core'

import { onMounted, reactive, ref } from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { Button, Tag, Tooltip } from '@monorepo/ui'

import DetailDialog from './DetailDialog.vue'

const OCStore = orbitControlStore()

const route = useRoute()

const app = useAppStore()

// Refs & Data
const tableRef = ref<HTMLElement>()
const { height } = useElementSize(tableRef)
const xTable = ref()
const allAlign = ref<any>('center')
const tableData = ref([])
const loading = ref(false)
const detailDialogVisible = ref(false)
const currentPlan = ref<any>(null)

const pages = reactive({
  current: 1,
  total: 0,
  size: 10000000,
})

const searchParams = ref<any>({})

// Methods
const getList = async () => {
  loading.value = true
  tableData.value = [] // Clear previous data
  const query = {
    satelliteId: searchParams.value.satelliteId,
    startTime: searchParams.value.startTime,
    endTime: searchParams.value.endTime,
    status: searchParams.value.status,
    current: pages.current,
    size: pages.size,
  }

  try {
    const res = await OrbitCtlPlanModel.getOrbitCtlPlanList(query)
    if (res.status) {
      tableData.value = res.info.records
      pages.total = res.info.total
    }
  } catch (error) {
    console.error('获取轨道控制计划列表失败', error)
    ElMessage.error('获取轨道控制计划列表失败')
  } finally {
    loading.value = false
  }
}

// Exposed method for parent to call
const handleSearch = (params: any) => {
  searchParams.value = params
  pages.current = 1
  getList()
}

const handleSizeChange = (val: number) => {
  pages.size = val
  getList()
}

const handleCurrentChange = (val: number) => {
  pages.current = val
  getList()
}

const viewDetail = (row: any) => {
  currentPlan.value = row
  detailDialogVisible.value = true
}

const handleDialogClose = () => {
  detailDialogVisible.value = false
  currentPlan.value = null
}

const downloadFile = async (id: string, key?: string) => {
  try {
    const data = {
      dataId: id,
    }

    const res = await OrbitCtlPlanModel.downloadOrbitCtlPlanFile(data)
    // 获取文件名
    // @ts-ignore
    const fileName = res.headers['file-name'] || '轨道控制计划.txt'
    const decodedFileName = decodeURIComponent(fileName)

    // 创建下载链接
    const blob = new Blob([res.data])
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', decodedFileName)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)

    ElMessage.success('文件下载成功')
  } catch (error) {
    console.error('下载文件失败', error)
    ElMessage.error('下载文件失败')
  }
}

const getConditionValue = (conditionStr: any, field: string) => {
  try {
    if (!conditionStr) return '-'
    const condition =
      typeof conditionStr === 'object' ? conditionStr : JSON.parse(conditionStr)
    return condition[field] || '-'
  } catch (error) {
    console.error('解析规划条件失败', error)
    return '-'
  }
}

defineExpose({
  handleSearch,
})
</script>

<style scoped lang="scss">
// Scoped styles
</style>
