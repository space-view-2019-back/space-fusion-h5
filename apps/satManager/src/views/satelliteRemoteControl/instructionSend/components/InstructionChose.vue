<template>
  <div class="instruction-chose-container flex h-full flex-nowrap gap-[8px]">
    <!-- 指令挑选框 -->
    <div
      class="h-full w-1/2 overflow-hidden rounded-[4px] border border-(--border-dark)"
    >
      <InstructionPicker
        v-if="satellite"
        :isSendInstruction="true"
        :table-height="getInsChoseTableHeight"
        :satellite-id="String(satellite.id)"
        :is-show-ins-content="isShowInstructionContent"
        :has-manage-permissions="isShowInstructionContent"
        @on-ins-selected="onInsSelected"
        @on-batch-ins-selected="onBatchInsSelected"
      />
    </div>

    <!-- 已选指令框 -->
    <div
      class="instruction-selected-container h-full w-1/2 rounded-[4px] border border-(--border-dark)"
    >
      <!-- 操作快速序列 -->
      <div class="border-b border-(--border-dark) px-[10px] py-[5px]">
        <InstructionSequence />
      </div>

      <!-- 已选指令 -->
      <instruction-selected ref="instructionSelectedRef" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'
import InstructionPicker from '@satManager/components/InstructionPicker.vue'

import { computed, ref } from 'vue'

import InstructionSelected from './InstructionSelected.vue'
import InstructionSequence from './InstructionSequence.vue'

const appStore = useAppStore()

const instructionSelectedRef = ref()

const satellite = computed(() => appStore.satellite)

const getInsChoseTableHeight = computed(() => {
  return document.body.offsetHeight * 0.595 - 95
})

// TODO: 需要实现权限检查逻辑
const isShowInstructionContent = computed(() => {
  // return auth('manage', route, satellite.value)
  return true
})

const onInsSelected = (ins: any) => {
  instructionSelectedRef.value?.addSelectedInstruction(ins)
}

const onBatchInsSelected = (insArr: any[]) => {
  instructionSelectedRef.value?.batchAddSelectedInstruction(insArr)
}
</script>

<style scoped lang="scss">
.instruction-selected-container {
  background-color: var(--fill-base);
}

:deep(.el-tabs) {
  font-size: 12px !important;
  .vxe-table {
    font-size: 12px !important;
  }
}

:deep(.el-tabs__header) {
  min-width: auto !important;

  .el-tabs__nav {
    padding: 0 !important;
  }

  .el-tabs__item {
    padding: 0 !important;
  }
}
</style>
