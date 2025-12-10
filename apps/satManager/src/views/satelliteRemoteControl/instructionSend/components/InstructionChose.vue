<template>
  <div class="flex h-full w-full flex-nowrap">
    <!-- 指令挑选框 -->
    <div class="h-full w-1/2 border border-[#EBEEF5] bg-white">
      <instruction-picker
        v-if="satellite"
        :satellite-id="String(satellite.id)"
        :is-show-ins-content="isShowInstructionContent"
        :has-manage-permissions="isShowInstructionContent"
        :table-height="getInsChoseTableHeight"
        @on-ins-selected="onInsSelected"
        @on-batch-ins-selected="onBatchInsSelected"
      />
    </div>

    <!-- 已选指令框 -->
    <div class="ml-[4px] h-full w-1/2 border border-[#EBEEF5] bg-white">
      <!-- 操作快速序列 -->
      <instruction-sequence />

      <!-- 已选指令 -->
      <instruction-selected ref="instructionSelectedRef" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

import { useAppStore } from '@common/store'
// TODO: 需要找到新项目中的 InstructionPicker 和 InstructionSequence 组件
// import InstructionPicker from '@/components/InstructionPicker.vue'
// import InstructionSequence from '@/components/InstructionSequence.vue'
import InstructionSelected from './InstructionSelected.vue'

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

<style scoped lang="scss"></style>
