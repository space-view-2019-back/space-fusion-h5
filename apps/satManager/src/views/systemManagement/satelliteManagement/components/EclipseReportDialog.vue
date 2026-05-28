<template>
  <Dialog
    :title="`${satelliteName}-地影报告`"
    v-model:visible="dialogVisible"
    width="80%"
    :before-close="handleClose"
    destroy-on-close
    class="eclipse-report-dialog"
  >
    <div class="condition-bar">
      <div class="put-item">
        <span class="put-title">日期：</span>
        <el-date-picker
          v-model="queryDate"
          type="date"
          placeholder="请选择日期"
          value-format="YYYY-MM-DD"
          align="left"
          :clearable="false"
          @change="handleDateChange"
        />
      </div>
      <div class="condition-bar-right">
        <el-button
          type="primary"
          plain
          :icon="Download"
          @click="exportEclipseReport"
          :disabled="eclipseList.length === 0"
        >
          导 出
        </el-button>
      </div>
    </div>
    <div class="dialog__body-eclipse-container" ref="eclipseTableContainerRef">
      <vxe-table
        :height="height"
        :loading="loading"
        :data="eclipseList"
        :row-config="{ isHover: true, useKey: true }"
        :scroll-y="{ enabled: true, gt: 20 }"
        stripe
        align="center"
      >
        <vxe-column type="seq" title="序号" width="80" />
        <vxe-column field="startTime" title="进地影时" min-width="220" />
        <vxe-column field="stopTime" title="出地影时" min-width="220" />
        <vxe-column
          field="durationMin"
          title="在影时长(Min)"
          min-width="160"
        />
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

import { onBeforeUnmount, onMounted, ref } from 'vue'

import { ElMessage } from 'element-plus'

import { Dialog } from '@monorepo/ui'

import orekitApi, {
  type TleEclipseWindowVo,
} from '@/api/sat-space-dynamics/orekit'
import eventbus from '@/utils/eventbus'

const dialogVisible = ref(false)

const queryDate = ref('')
const satelliteId = ref('')
const satelliteName = ref('')
const loading = ref(false)
const eclipseList = ref<TleEclipseWindowVo[]>([])
const eclipseTableContainerRef = ref<HTMLElement>()
const { height } = useElementSize(eclipseTableContainerRef)

const resetQueryDate = () => {
  queryDate.value = dayjs().format('YYYY-MM-DD')
}

const handleClose = () => {
  dialogVisible.value = false
}

const openDialog = (id: string, name: string) => {
  resetQueryDate()
  dialogVisible.value = true
  satelliteId.value = id
  satelliteName.value = name
  fetchEclipseReport()
}

onMounted(() => {
  eventbus.$on('openEclipseReportDialog', openDialog)
})

onBeforeUnmount(() => {
  eventbus.$off('openEclipseReportDialog')
})

const handleDateChange = () => {
  fetchEclipseReport()
}

const fetchEclipseReport = async () => {
  if (!satelliteId.value) {
    ElMessage.error('缺少卫星ID')
    eclipseList.value = []
    return
  }

  if (!queryDate.value) {
    ElMessage.error('请选择日期')
    eclipseList.value = []
    return
  }

  loading.value = true
  try {
    const response = await orekitApi.queryTleEclipseWindows({
      satelliteId: satelliteId.value,
      date: queryDate.value,
    })

    if (response.status && response.info) {
      eclipseList.value = response.info
      console.log(response.info)
    } else {
      eclipseList.value = []
    }
  } catch (error) {
    console.error('获取地影报告失败:', error)
    eclipseList.value = []
  } finally {
    loading.value = false
  }
}

const exportEclipseReport = async () => {
  const XLSX = await import('xlsx')
  const headers = ['序号', '进地影时', '出地影时', '在影时长(Min)']
  const rows = eclipseList.value.map((item, i) => ({
    序号: i + 1,
    '进地影时': item.startTime ?? '',
    '出地影时': item.stopTime ?? '',
    '在影时长(Min)': item.durationMin ?? '',
  }))
  const ws = XLSX.utils.json_to_sheet(rows, { header: headers })
  // 强制时间列为文本格式，防止Excel自动识别为日期
  for (let R = 1; R <= rows.length; R++) {
    for (let C = 1; C <= 2; C++) {
      const cell = ws[XLSX.utils.encode_cell({ r: R, c: C })]
      if (cell) cell.z = '@'
    }
  }
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Eclipse Report')
  XLSX.writeFile(wb, `EclipseReport_${queryDate.value}.xlsx`)
}
</script>

<style lang="scss" scoped>
:deep(.eclipse-report-dialog) {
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

    .dialog__body-eclipse-container {
      flex: 1;
      overflow: hidden;
      .vxe-table--body-wrapper {
        scrollbar-width: thin !important;
      }
    }
  }
}
</style>
