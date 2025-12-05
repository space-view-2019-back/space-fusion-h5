<template>
  <div class="flex h-full flex-col">
    <!-- Header handled by App Store / Layout, but if we need Constellation Selector, it's usually in the layout header -->
    <!-- Condition Bar -->
    <div class="mt-[3px] mb-[3px] w-full">
      <ConditionBar @generate="handleGenerate" />
    </div>

    <div class="flex flex-1 justify-between overflow-hidden">
      <div class="display-panel h-full w-[60%] overflow-hidden">
        <TemplateDisplay ref="templateDisplayRef" />
      </div>
      <div class="display-panel ml-[1%] h-full w-[39%] overflow-hidden">
        <InstructionDisplay />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { getUserSelectList } from '@common/api/sat-basic/UserModel'
import { useAppStore } from '@common/store'
import { useInstructionGeneratorStore } from '@satManager/store/modules/instructionGenerator'

import { onBeforeUnmount, onMounted, ref } from 'vue'

import ConditionBar from './components/ConditionBar.vue'
import InstructionDisplay from './components/InstructionDisplay.vue'
import TemplateDisplay from './components/TemplateDisplay.vue'

const InstructionGenerator = useInstructionGeneratorStore()

const appStore = useAppStore()
const templateDisplayRef = ref()

const handleGenerate = () => {
  if (templateDisplayRef.value) {
    templateDisplayRef.value.generate()
  }
}

/**
 * 获取用户下拉列表
 */
// const userSelectList = async () => {
//   const res = await getUserSelectList()
//   if (res.status) {
//     InstructionGenerator.setUserSelect(res.info)
//   }
// }

onMounted(() => {
  appStore.getSatelliteGroup()
  appStore.setConstellationPageHeaderVisible(true)
})

onBeforeUnmount(() => {
  // 清空 store 中的数据
  InstructionGenerator.setTemplateDetail(null)
  InstructionGenerator.setTemplateInstruction('')
  InstructionGenerator.setIdMap({})
  InstructionGenerator.setIsCheck(false)
  InstructionGenerator.setCheckDataId(null)
  InstructionGenerator.setIsReject(true)


  appStore.setConstellationPageHeaderVisible(false)
})
</script>

<style scoped lang="scss">
.display-panel {
  background-color: var(--fill-base);
}
</style>
