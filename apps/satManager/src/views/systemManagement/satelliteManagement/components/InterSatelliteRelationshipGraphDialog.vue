<template>
  <Dialog
    title="星间相对关系图"
    v-model:visible="dialogVisible"
    width="100%"
    :before-close="handleClose"
    destroy-on-close
    fullscreen
    class="inter-satellite-dialog"
  >
    <!-- 条件筛选 -->
    <div class="condition-bar">
      <div class="put-item">
        <span class="put-title">卫星选择：</span>
        <el-cascader
          v-model="satelliteIds"
          :options="satelliteCascader"
          :props="cascaderProps"
          collapse-tags
          clearable
          filterable
          style="width: 320px"
        />
      </div>
      <div class="put-item">
        <span class="put-title">时间选择：</span>
        <el-date-picker
          v-model="dateTime"
          type="datetime"
          value-format="YYYY-MM-DD HH:00:00"
          format="YYYY-MM-DD HH:00"
          align="left"
          :clearable="false"
          style="width: 320px"
        />
      </div>
      <el-button
        type="primary"
        plain
        :icon="ArrowLeft"
        @click="handleQueryPreviousHour"
      >
        前1小时
      </el-button>
      <el-button type="primary" plain @click="handleQueryNextHour">
        后1小时
        <el-icon class="el-icon--right"><ArrowRight /></el-icon>
      </el-button>
      <div class="condition-bar-right">
        <el-button
          type="primary"
          :icon="Search"
          @click="handleQuery"
          :loading="loading"
        >
          查询
        </el-button>
      </div>
    </div>
    <div class="dialog__body-relative-relation-container">
      <RelativeRelationChart1 :chart-data="chart1Data" :is-dark="isDark" />
      <RelativeRelationChart2 :chart-data="chart2Data" :is-dark="isDark" />
      <RelativeRelationChart3 :chart-data="chart3Data" :is-dark="isDark" />
      <RelativeRelationChart4 :chart-data="chart4Data" :is-dark="isDark" />
      <RelativeRelationChart5 :chart-data="chart5Data" :is-dark="isDark" />
      <RelativeRelationChart6 :chart-data="chart6Data" :is-dark="isDark" />
    </div>
    <template #footer>
      <span class="dialog-footer">
        <el-button type="primary" @click="dialogVisible = false">
          关闭
        </el-button>
      </span>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ThemeEnum } from '@common/enums/ThemeEnum'
import { ArrowLeft, ArrowRight, Search } from '@element-plus/icons-vue'
import dayjs from 'dayjs'

import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { nextTick } from 'vue'

import { ElMessage } from 'element-plus'

import { Dialog } from '@monorepo/ui'

import { useAppStore, useThemeStore } from '@/store'
import eventbus from '@/utils/eventbus'
import { orbitApi } from '@/utils/generatedRequest'

import RelativeRelationChart1 from './charts/RelativeRelationChart1.vue'
import RelativeRelationChart2 from './charts/RelativeRelationChart2.vue'
import RelativeRelationChart3 from './charts/RelativeRelationChart3.vue'
import RelativeRelationChart4 from './charts/RelativeRelationChart4.vue'
import RelativeRelationChart5 from './charts/RelativeRelationChart5.vue'
import RelativeRelationChart6 from './charts/RelativeRelationChart6.vue'

// 图表数据接口
interface ChartDataItem {
  sat: string
  key1: any
  key2?: any
}

const app = useAppStore()
const theme = useThemeStore()
const isDark = computed(() => theme.theme === ThemeEnum.DARK)

const props = defineProps<{
  satelliteCascader?: any[]
}>()

// 对话框相关
const dialogVisible = ref(false)
const loading = ref(false)

// 卫星选择器数据
const satelliteCascader = ref(app.satelliteGroupCascader)

watch(
  () => props.satelliteCascader,
  (value) => {
    satelliteCascader.value = value?.length ? value : app.satelliteGroupCascader
  },
  { immediate: true }
)

// 级联选择器配置
const cascaderProps = {
  multiple: true,
}

// 筛选条件
const satelliteIds = ref<any[]>([])
const dateTime = ref('')

// 图表数据
const chart1Data = ref<ChartDataItem[]>([])
const chart2Data = ref<ChartDataItem[]>([])
const chart3Data = ref<ChartDataItem[]>([])
const chart4Data = ref<ChartDataItem[]>([])
const chart5Data = ref<ChartDataItem[]>([])
const chart6Data = ref<ChartDataItem[]>([])

// 重置日期时间为当前时间
const resetDateTime = () => {
  dateTime.value = dayjs().format('YYYY-MM-DD HH:00:00')
}

// 打开对话框
const openDialog = () => {
  resetDateTime()
  dialogVisible.value = true
  nextTick(() => {
    resetChartData()
  })
}

// 关闭对话框
const handleClose = () => {
  resetChartData()
  dialogVisible.value = false
  satelliteIds.value = []
}

// 查询前1小时
const handleQueryPreviousHour = () => {
  dateTime.value = dayjs(dateTime.value)
    .subtract(1, 'hour')
    .format('YYYY-MM-DD HH:00:00')
  handleQuery()
}

// 查询后1小时
const handleQueryNextHour = () => {
  dateTime.value = dayjs(dateTime.value)
    .add(1, 'hour')
    .format('YYYY-MM-DD HH:00:00')
  handleQuery()
}

// 查询数据
const handleQuery = async () => {
  resetChartData()
  if (!satelliteIds.value?.length) {
    ElMessage.error('请选择卫星')
    return
  }

  loading.value = true
  try {
    const satelliteIdList = satelliteIds.value.map((e) => e[e.length - 1])

    const { data } = await orbitApi.orbitControllerMeanOrbitElementChart({
      satelliteIds: satelliteIdList,
      dateTime: dateTime.value,
    })

    if (data.status) {
      ElMessage.success('查询成功')
      const info = data.info as Record<string, ChartDataItem[]>
      chart1Data.value = info['1'] || []
      chart2Data.value = info['2'] || []
      chart3Data.value = info['3'] || []
      chart4Data.value = info['4'] || []
      chart5Data.value = info['5'] || []
      chart6Data.value = info['6'] || []
    } else {
      ElMessage.error(data.msg || '查询失败')
    }
  } catch (error: any) {
    ElMessage.error(error.message || '查询失败')
  } finally {
    loading.value = false
  }
}

// 重置图表数据
const resetChartData = () => {
  chart1Data.value = []
  chart2Data.value = []
  chart3Data.value = []
  chart4Data.value = []
  chart5Data.value = []
  chart6Data.value = []
}

// 监听事件
onMounted(() => {
  eventbus.$on('openInterSatelliteRelationshipGraphDialog', openDialog)
})

onBeforeUnmount(() => {
  eventbus.$off('openInterSatelliteRelationshipGraphDialog')
})
</script>

<style lang="scss" scoped>
.inter-satellite-dialog {
  :deep(.el-dialog__body) {
    height: calc(100vh - 160px);
    padding: 16px;
    overflow: hidden;

    .condition-bar {
      height: 98px;
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;

      .condition-bar-right {
        margin-left: auto;
        display: flex;
        align-items: center;
      }
    }

    .put-item {
      display: flex;
      align-items: center;
      margin-right: 10px;

      .put-title {
        margin-right: 10px;
      }
    }

    .dialog__body-relative-relation-container {
      height: calc(100% - 98px);
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      grid-template-rows: repeat(2, 1fr);
      gap: 10px;
    }
  }
}
</style>
