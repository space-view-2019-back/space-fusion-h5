<template>
  <div class="instruction-management-page">
    <div class="page-body">
      <InstructionGroup />
      <div class="page-body-right">
        <ConditionBar />
        <InstructionTable />
      </div>
    </div>
    <!-- 对话框组件 -->
    <AddEditGroupDialog />
    <AddInstructionDialog />
    <EditInstructionDialog />
    <CheckOrApproveInsDialog />
    <!-- <ExportInstructionDialog /> -->
    <InstructionDetailsDialog />
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'

import { useAppStore, useUserStore } from '@/store'

import AddEditGroupDialog from './components/AddEditGroupDialog.vue'
import AddInstructionDialog from './components/AddInstructionDialog.vue'
import CheckOrApproveInsDialog from './components/CheckOrApproveInsDialog.vue'
import ConditionBar from './components/ConditionBar.vue'
import EditInstructionDialog from './components/EditInstructionDialog.vue'
// import ExportInstructionDialog from './components/ExportInstructionDialog.vue'
import InstructionDetailsDialog from './components/InstructionDetailsDialog.vue'
import InstructionGroup from './components/InstructionGroup.vue'
import InstructionTable from './components/InstructionTable.vue'

const app = useAppStore()
const user = useUserStore()

user.getUserListAndMap()

onMounted(() => {
  app.getSatelliteGroup()
  app.setConstellationPageHeaderVisible(true)
})

onBeforeUnmount(() => {
  app.setConstellationPageHeaderVisible(false)
})
</script>

<style scoped lang="scss">
.instruction-management-page {
  width: 100%;
  height: 100%;

  .page-body {
    display: flex;
    height: 100%;

    .page-body-right {
      margin-left: 8px;
      width: calc(100% - 238px);
      display: flex;
      flex-direction: column;
    }
  }
}
</style>
