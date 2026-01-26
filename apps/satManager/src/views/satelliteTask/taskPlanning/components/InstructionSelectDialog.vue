<template>
  <Dialog
    title="圈次指令选择"
    v-model:visible="visible"
    width="80%"
    destroy-on-close
    class="instruction-select-dialog"
  >
    <div class="flex h-full w-full overflow-hidden" ref="dialogBodyRef">
      <InstructionPicker
        class="w-[800px]"
        :satellite-id="satelliteId"
        isShowInsContent
        :table-height="dialogBodyHeight"
        @on-ins-selected="onInsSelected"
      />
      <div class="ml-2 flex-1 overflow-hidden">
        <vxe-table
          :data="insList"
          :height="dialogBodyHeight"
          :row-config="{ useKey: true, keyField: 'fakeId', drag: true }"
          :scroll-y="{ enabled: true, gt: 0 }"
          show-overflow
          class="w-full"
          stripe
          border
          align="center"
        >
          <vxe-column type="seq" title="序号" drag-sort min-width="80" />
          <vxe-column field="code" title="指令代号" min-width="120" />
          <vxe-column field="name" title="指令名称" min-width="200" />
          <vxe-column field="content" title="指令数据" min-width="120" />
          <vxe-column field="judge" title="前后判" min-width="120">
            <template #default="{ row }">
              <Switch v-model="row.instructionSendType" />
            </template>
          </vxe-column>
          <vxe-column title="操作" min-width="120">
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
import { useElementSize } from '@vueuse/core'
import { cloneDeep } from 'lodash-es'

import { onBeforeUnmount, ref, shallowRef } from 'vue'
import { computed, onMounted } from 'vue'

import { ElMessage } from 'element-plus'

import { Button, Dialog, Switch } from '@monorepo/ui'
import { getRandomId } from '@monorepo/utils'

import eventbus from '@/utils/eventbus'

import InstructionPicker from './InstructionPicker.vue'

const dialogBodyRef = ref<HTMLElement | null>(null)
const { height: dialogBodyHeight } = useElementSize(dialogBodyRef)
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
const currentTaskRow = ref<any>(null)

const onInsSelected = (ins: any) => {
  // 检查是否为禁止的指令
  if (ins.isDisable) {
    ElMessage.error('此指令已禁发！')
    return
  }

  // 为指令添加唯一标识
  insList.value.push({
    ...cloneDeep(ins),
    instructionSendType: true,
    fakeId: getRandomId(), // 添加唯一标识
  })
}

const onInsRemove = (row: any) => {
  insList.value = insList.value.filter((item) => item.fakeId !== row.fakeId)
}

const showInstructionSelectDialog = (taskRow: any) => {
  currentTaskRow.value = taskRow
  visible.value = true

  // 恢复已选指令列表
  if (taskRow.instructionList && taskRow.instructionList.length > 0) {
    insList.value = cloneDeep(taskRow.instructionList).map((ins: any) => ({
      ...ins,
      fakeId: ins.fakeId || getRandomId(), // 确保每个指令都有 fakeId
    }))
  } else {
    insList.value = []
  }
}

const handleClose = () => {
  visible.value = false
  insList.value = []
  currentTaskRow.value = null
}

const handleConfirm = () => {
  if (!currentTaskRow.value) {
    ElMessage.error('任务数据无效')
    return
  }

  eventbus.$emit(
    'onTelemetryPlanSettingConfirmed',
    currentTaskRow.value.fakeId,
    insList.value
  )
  ElMessage.success('圈次指令设置成功！')
  handleClose()
}
</script>

<style scoped lang="scss">
:deep(.el-dialog.instruction-select-dialog) {
  margin-top: 10vh !important;
  .el-dialog__body {
    height: calc(80vh - 140px);
    overflow: hidden;
  }
}
</style>
