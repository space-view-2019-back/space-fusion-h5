<template>
  <Dialog
    v-model="visible"
    title="指令发送确认"
    width="40%"
    class="main-dialog"
  >
    <Form>
      <FormItem label="任务类型:">
        <vxe-table
          :data="insList"
          :height="400"
          border="none"
          show-overflow="tooltip"
          stripe
          align="center"
        >
          <vxe-column type="seq" title="序号" align="center" width="55" />
          <vxe-column field="name" title="指令名称" align="center" min-width="80" />
          <vxe-column field="contentBlock" title="指令内容" align="center" min-width="80" />
        </vxe-table>
      </FormItem>

      <FormItem label="是否切换地面站:" style="margin-top: 50px">
        <RadioGroup v-model="isChangeStation">
          <Radio :label="true">切换</Radio>
          <Radio :label="false">不切换</Radio>
        </RadioGroup>
      </FormItem>

      <FormItem v-if="isChangeStation" label="地面站:">
        <PlanStationSelect
          ref="planStationSelectRef"
          :plan-id="currentPlan?.id"
          :satellite-id="satellite?.id"
        />
      </FormItem>
    </Form>

    <template #footer>
      <span class="dialog-footer">
        <Button @click="visible = false" size="small">取 消</Button>
        <Button type="primary" @click="onSendConfirm" size="small">确定发送</Button>
      </span>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

import { useAppStore } from '@common/store'
import { useInstructionSendStore } from '../store/useInstructionSendStore'
import { Dialog, Form, FormItem, RadioGroup, Radio, Button } from '@monorepo/ui'
import PlanStationSelect from './PlanStationSelect.vue'
// TODO: 需要找到新项目中的 API
// import InstructionModel from '@/api/...'

const appStore = useAppStore()
const instructionSendStore = useInstructionSendStore()

const planStationSelectRef = ref()

const visible = ref(false)
const type = ref<number | null>(null) // 1-盲发 2-添加序列
const insList = ref<any[]>([])
const isChangeStation = ref(false)

const satellite = computed(() => appStore.satellite)
const currentPlan = computed(() => instructionSendStore.currentPlan)

const showDialog = async (dialogType: number, dialogInsList: any[]) => {
  type.value = dialogType
  // TODO: 需要实现 deepClone
  // insList.value = deepClone(dialogInsList)
  insList.value = JSON.parse(JSON.stringify(dialogInsList))
  isChangeStation.value = false
  await showInsContent()
  visible.value = true
}

const showInsContent = async () => {
  // TODO: 实现 API 调用
  // const filterList = insList.value.filter((item) => [1, 2].indexOf(item.type) !== -1)
  // const idContentMap: Record<number, string> = {}
  // if (filterList.length > 0) {
  //   const insIdList = filterList.map((item) => item.id)
  //   const promise = await InstructionModel.showInsContent(insIdList)
  //   const contentList = promise.data.info
  //   contentList.forEach((item: any) => {
  //     idContentMap[item.id] = item.contentBlock
  //   })
  // }

  // for (const ins of insList.value) {
  //   switch (ins.type) {
  //     case 1:
  //     case 2: {
  //       ins.contentBlock = idContentMap[ins.id]
  //       break
  //     }
  //     default: {
  //       ins.contentBlock = ins.content
  //     }
  //   }
  // }
}

const onSendConfirm = () => {
  const newStationId = planStationSelectRef.value?.getNewStationId() || null

  // TODO: 需要通过事件或回调通知父组件
  // 这里需要根据实际架构调整
  switch (type.value) {
    case 1: {
      // 指令盲发
      const current = insList.value[0]
      const insType = current.type
      if ([1, 2].includes(insType)) {
        // 需要调用父组件的 sendInsDirectly
      } else if ([3, 4].includes(insType)) {
        // 需要调用父组件的 sendBlockDirectly
      }
      break
    }
    case 2:
      // 添加序列
      // 需要调用父组件的 insertInsList
      break
    default:
  }

  visible.value = false
}

defineExpose({
  showDialog,
})
</script>

<style scoped lang="scss">
:deep(.main-dialog > .el-dialog__body) {
  height: 800px;
}
</style>
