<template>
  <Dialog
    title="TLE详情"
    v-model:visible="dialogVisible"
    width="80%"
    :before-close="handleClose"
    destroy-on-close
    class="tle-details-dialog"
  >
    <!-- 条件筛选 -->
    <div class="condition-bar">
      <div class="put-item">
        <span class="put-title">时间范围：</span>
        <el-date-picker
          v-model="dateRange"
          type="datetimerange"
          :shortcuts="pickerShortcuts"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD HH:mm:ss"
          align="left"
          @change="handleDateChange"
          :clearable="false"
        />
      </div>
      <div class="condition-bar-right">
        <el-button
          type="primary"
          plain
          :icon="Download"
          @click="exportTLE"
          :disabled="tleList.length === 0"
        >
          导 出
        </el-button>
      </div>
    </div>
    <div class="dialog__body-tle-container" ref="tleTableContainerRef">
      <vxe-table
        ref="satelliteTableRef"
        :height="height"
        :loading="loading"
        :data="tleList"
        :row-config="{ isHover: true }"
        stripe
        align="center"
      >
        <vxe-column type="seq" title="序号" width="80" />
        <vxe-column field="name" title="名称" width="220" />
        <vxe-column field="insertTime" title="两行数获取时间" width="220" />
        <vxe-column field="tleTime" title="两行数星历时间" width="220" />
        <vxe-column
          field="tleLine1"
          title="两行数第一行"
          min-width="300"
          cell-type="string"
        >
          <template #default="{ row }">
            <span>{{ row.tleLine1.replace(/ /g, '&nbsp;') }}</span>
          </template>
        </vxe-column>
        <vxe-column field="tleLine2" title="两行数第二行" min-width="300">
          <template #default="{ row }">
            <span>{{ row.tleLine2.replace(/ /g, '&nbsp;') }}</span>
          </template>
        </vxe-column>
      </vxe-table>
    </div>
    <template #footer>
      <span class="dialog-footer">
        <el-button type="primary" @click="dialogVisible = false">
          关 闭
        </el-button>
      </span>
    </template>
  </Dialog>
</template>

<script lang="ts" setup>
import { Download } from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'
import dayjs from 'dayjs'
import type { VxeTableInstance } from 'vxe-table'

import { onBeforeUnmount, onMounted, ref } from 'vue'

import { ElMessage } from 'element-plus'

import { Dialog } from '@monorepo/ui'

import type { BTle } from '@/api/generated/sat-space-dynamics'
import eventbus from '@/utils/eventbus'
import { orbitApi, tleApi } from '@/utils/generatedRequest'

const dialogVisible = ref(false)
const satelliteTableRef = ref<VxeTableInstance>()

// 日期选择快捷方式
const pickerShortcuts = [
  {
    text: '最近15天',
    value: () => {
      const end = dayjs()
      const start = dayjs().subtract(15, 'day')
      return [start.toDate(), end.toDate()]
    },
  },
  {
    text: '最近一个月',
    value: () => {
      const end = dayjs()
      const start = dayjs().subtract(1, 'month')
      return [start.toDate(), end.toDate()]
    },
  },
  {
    text: '最近三个月',
    value: () => {
      const end = dayjs()
      const start = dayjs().subtract(3, 'month')
      return [start.toDate(), end.toDate()]
    },
  },
]

const dateRange = ref<[string, string]>(['', ''])
const satelliteId = ref('')
const loading = ref(false)
const tleList = ref<BTle[]>([])
const tleTableContainerRef = ref<HTMLElement>()
const { height } = useElementSize(tleTableContainerRef)

// 重置日期范围为最近15天
const resetDateRange = () => {
  const end = dayjs()
  const start = dayjs().subtract(15, 'day')
  dateRange.value = [
    start.format('YYYY-MM-DD HH:mm:ss'),
    end.format('YYYY-MM-DD HH:mm:ss'),
  ]
}

const handleClose = () => {
  dialogVisible.value = false
}

// 打开对话框
const openDialog = (id: string) => {
  resetDateRange()
  dialogVisible.value = true
  satelliteId.value = id
  getTLE()
}

onMounted(() => {
  eventbus.$on('openTleDetailsDialog', openDialog)
})

onBeforeUnmount(() => {
  eventbus.$off('openTleDetailsDialog')
})

// 日期改变事件
const handleDateChange = () => {
  getTLE()
}

// 获取TLE数据
const getTLE = async () => {
  if (!satelliteId.value) {
    ElMessage.error('缺少卫星ID')
    tleList.value = []
    return
  }

  if (!dateRange.value || dateRange.value.length !== 2) {
    ElMessage.error('请选择时间范围')
    tleList.value = []
    return
  }

  loading.value = true
  try {
    const response = await tleApi.tleControllerQuery({
      satelliteId: satelliteId.value,
      startTime: dateRange.value[0],
      endTime: dateRange.value[1],
    })

    if (response.data.status && response.data.info) {
      tleList.value = response.data.info
    } else {
      tleList.value = []
    }
  } catch (error) {
    console.error('获取TLE数据失败:', error)
    tleList.value = []
  } finally {
    loading.value = false
  }
}

// 导出TLE数据
const exportTLE = () => {
  satelliteTableRef.value?.exportData({
    type: 'csv',
    original: true,
  })
}
</script>

<style lang="scss" scoped>
:deep(.tle-details-dialog) {
  .el-dialog__body {
    display: flex;
    flex-direction: column;
    height: calc(70vh - 120px) !important;
    overflow: hidden;

    .condition-bar {
      height: 48px;
      display: flex;
      align-items: center;

      .put-item {
        margin-right: 10px;
        display: flex;
        align-items: center;

        .put-title {
          white-space: nowrap;
          margin-right: 8px;
        }
      }

      .condition-bar-right {
        margin-left: auto;
      }
    }

    .dialog__body-tle-container {
      flex: 1;
      overflow: hidden;
      .vxe-table--body-wrapper {
        scrollbar-width: thin !important;
      }
    }
  }
}
</style>
