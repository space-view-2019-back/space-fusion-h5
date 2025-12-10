<template>
  <el-card shadow="never" :body-style="{ padding: '0px' }">
    <vxe-table
      ref="plTableRef"
      :data="tableData"
      stripe
      empty-text="暂无数据..."
      :row-config="{ height: 40 }"
      border="none"
      :height="tableHeight"
      show-overflow="tooltip"
      :scroll-y="{ enabled: true }"
    >
      <vxe-column type="seq" title="序号" align="center" width="50" />
      <vxe-column field="paraCode" title="参数代号" align="center" width="70" />
      <vxe-column field="paraName" title="参数名" align="center" min-width="200" />
      <vxe-column field="paramValueDetail" title="工程值" align="center" min-width="100" />
      <vxe-column field="satelliteTime" title="星上时间" align="center" min-width="140" />
      <vxe-column field="insertTime" title="更新时间" align="center" min-width="140" />
    </vxe-table>
  </el-card>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'

import { useInstructionSendStore } from '../store/useInstructionSendStore'

const instructionSendStore = useInstructionSendStore()

const plTableRef = ref()
const tableHeight = ref(0)
const tableData = ref<any[]>([])

const judgeParamData = computed(() => instructionSendStore.judgeParamData)
const currentPlan = computed(() => instructionSendStore.currentPlan)

const initTableHeight = () => {
  nextTick(() => {
    const container = document.getElementsByClassName('telemetry-container')[0] as HTMLElement
    if (container) {
      tableHeight.value = container.clientHeight
    }
  })
}

watch(
  () => judgeParamData.value,
  (newData) => {
    tableData.value = newData || []
  }
)

watch(
  () => currentPlan.value,
  () => {
    // 切换圈次时清除历史数据
    tableData.value = []
  }
)

onMounted(() => {
  initTableHeight()
})
</script>

<style scoped lang="scss"></style>
