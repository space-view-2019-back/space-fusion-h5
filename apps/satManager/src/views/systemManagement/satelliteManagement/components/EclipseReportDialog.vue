<template>
  <Dialog
    title="地影报告"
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
        ref="eclipseTableRef"
        :height="height"
        :loading="loading"
        :data="eclipseList"
        :row-config="{ isHover: true, useKey: true }"
        :scroll-y="{ enabled: true, gt: 20 }"
        stripe
        align="center"
      >
        <vxe-column type="seq" title="序号" width="80" />
        <vxe-column
          field="startTimeLclg"
          title="Start Time (LCLG)"
          min-width="220"
        />
        <vxe-column
          field="stopTimeLclg"
          title="Stop Time (LCLG)"
          min-width="220"
        />
        <vxe-column
          field="durationMin"
          title="Duration (min)"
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
import type { VxeTableInstance } from 'vxe-table'

import { onBeforeUnmount, onMounted, ref } from 'vue'

import { ElMessage } from 'element-plus'

import { Dialog } from '@monorepo/ui'

import orekitApi, {
  type TleEclipseWindowVo,
} from '@/api/sat-space-dynamics/orekit'
import eventbus from '@/utils/eventbus'

const dialogVisible = ref(false)
const eclipseTableRef = ref<VxeTableInstance>()

const queryDate = ref('')
const satelliteId = ref('')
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

const openDialog = (id: string) => {
  resetQueryDate()
  dialogVisible.value = true
  satelliteId.value = id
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

const exportEclipseReport = () => {
  eclipseTableRef.value?.exportData({
    type: 'csv',
    original: true,
  })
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
