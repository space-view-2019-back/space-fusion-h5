<template>
  <Dialog
    title="圈次指令选择"
    v-model:visible="visible"
    width="80%"
    destroy-on-close
    class="instruction-select-dialog"
  >
    <div class="flex w-full overflow-auto">
      <InstructionPicker
        class="w-[800px]"
        :satellite-id="satelliteId"
        isShowInsContent
        @on-ins-selected="onInsSelected"
      />
      <div class="ml-2 flex-1">
        <vxe-table
          :data="insList"
          height="100%"
          :row-config="{ useKey: true, keyField: 'fakeId', drag: true }"
          :scroll-y="{ enabled: true, gt: 0 }"
          show-overflow
          stripe
          border
          align="center"
        >
          <vxe-column type="seq" title="序号" drag-sort />
          <vxe-column field="code" title="指令代号" />
          <vxe-column field="name" title="指令名称" />
          <vxe-column field="content" title="指令数据" />
          <vxe-column field="judge" title="前后判">
            <template #default="{ row }">
              <Switch v-model="row.instructionSendType" />
            </template>
          </vxe-column>
          <vxe-column title="操作">
            <template #default="{ row }">
              <Button type="danger" size="small" link @click="onInsRemove(row)">
                删除
              </Button>
            </template>
          </vxe-column>
        </vxe-table>
      </div>
    </div>
    <template #footer>
      <Button @click="handleClose">取消</Button>
      <Button type="primary" @click="handleConfirm">保存</Button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'
import { cloneDeep } from 'lodash-es'

import { onBeforeUnmount, ref, shallowRef } from 'vue'
import { computed, onMounted } from 'vue'

import { ElMessage } from 'element-plus'

import { Button, Dialog, Switch } from '@monorepo/ui'
import { getRandomId } from '@monorepo/utils'

import eventbus from '@/utils/eventbus'

import InstructionPicker from './InstructionPicker.vue'

const visible = ref(false)
const satelliteId = computed(() => app.satellite?.id || '')

const app = useAppStore()

onMounted(() => {
  eventbus.$on('showInstructionSelectDialog', showInstructionSelectDialog)
})

onBeforeUnmount(() => {
  eventbus.$off('showInstructionSelectDialog')
})

const insList = ref<any[]>([])
const fakeId = ref<string>('')
const onInsSelected = (ins: any) => {
  insList.value.push({
    ...cloneDeep(ins),
    instructionSendType: true,
  })
}

const onInsRemove = (row: any) => {
  insList.value = insList.value.filter((item) => item.fakeId !== row.fakeId)
}

const showInstructionSelectDialog = (value: string) => {
  fakeId.value = value
  visible.value = true
  insList.value = []
}

const handleClose = () => {
  visible.value = false
  insList.value = []
}

const handleConfirm = () => {
  eventbus.$emit('onTelemetryPlanSettingConfirmed', fakeId.value, insList.value)
  ElMessage.success('圈次指令设置成功！')
  handleClose()
}
</script>

<style scoped lang="scss">
:deep(.el-dialog.instruction-select-dialog) {
  margin-top: 10vh !important;
  .el-dialog__body {
    max-height: calc(80vh - 200px);
    overflow: hidden;
  }
}
</style>
