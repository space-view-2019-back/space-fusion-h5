<template>
  <div
    class="h-full overflow-hidden rounded-[4px] border border-(--border-dark)"
    ref="realTimeDataRef"
  >
    <vxe-table
      ref="plTableRef"
      :data="tableData"
      empty-text="暂无数据..."
      :row-config="{ height: 40 }"
      border="none"
      :height="height"
      show-overflow="tooltip"
      :scroll-y="{ enabled: true }"
    >
      <vxe-column type="seq" title="序号" align="center" width="50" />
      <vxe-column field="paraCode" title="参数代号" align="center" width="80" />
      <vxe-column
        field="paraName"
        title="参数名"
        align="center"
        min-width="200"
      />
      <vxe-column
        field="paramValueDetail"
        title="工程值"
        align="center"
        min-width="100"
      />
      <vxe-column
        field="satelliteTime"
        title="星上时间"
        align="center"
        min-width="140"
      />
      <vxe-column
        field="insertTime"
        title="更新时间"
        align="center"
        min-width="140"
      />
    </vxe-table>
  </div>
</template>

<script setup lang="ts">
import { useElementSize } from '@vueuse/core'

import { computed, nextTick, onMounted, ref, watch } from 'vue'

import { useInstructionSendStore } from '../store/useInstructionSendStore'

const realTimeDataRef = ref<HTMLElement>()

const { height } = useElementSize(realTimeDataRef)

const instructionSendStore = useInstructionSendStore()

const plTableRef = ref()
const tableData = ref<any[]>([])

const judgeParamData = computed(() => instructionSendStore.judgeParamData)
const currentPlan = computed(() => instructionSendStore.currentPlan)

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
</script>

<style scoped lang="scss"></style>
