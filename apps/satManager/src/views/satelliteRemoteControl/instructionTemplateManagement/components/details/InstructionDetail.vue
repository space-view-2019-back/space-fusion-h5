<template>
  <div class="flex flex-col gap-4">
    <div v-for="item in blockCategory.blockCategoryList" :key="item.id">
      <div class="w-full">
        <template v-if="item.type === BlockCategoryEnum.INSTRUCTION_BLOCK">
          <InstructionBlockDetail :data="item" />
        </template>
        <template v-if="item.type === BlockCategoryEnum.DATA_BLOCK">
          <InstructionDataDetail :data="item" />
        </template>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import InstructionBlockDetail from './InstructionBlockDetail.vue'
import InstructionDataDetail from './InstructionDataDetail.vue'

const props = defineProps<{
  data: any
}>()

const BlockCategoryEnum = {
  INSTRUCTION_BLOCK: 1,
  DATA_BLOCK: 2,
}

const blockCategory = computed(() => props.data || {})
</script>

<style scoped lang="scss">
</style>
