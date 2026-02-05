<template>
  <Dialog
    v-model:visible="visible"
    title="指令发送确认"
    width="60%"
    class="main-dialog"
    destroy-on-close
  >
    <Form label-width="120px">
      <FormItem label="任务类型:">
        <div class="w-full">
          <vxe-table
            :data="insList"
            :height="400"
            border="none"
            show-overflow="tooltip"
            stripe
            align="center"
          >
            <vxe-column type="seq" title="序号" align="center" width="55" />
            <vxe-column
              field="name"
              title="指令名称"
              align="center"
              min-width="80"
            />
            <vxe-column
              field="contentBlock"
              title="指令内容"
              align="center"
              min-width="80"
            />
          </vxe-table>
        </div>
      </FormItem>

      <FormItem label="是否切换地面站:" style="margin-top: 50px">
        <RadioGroup v-model="isChangeStation">
          <Radio :label="true" :value="true">切换</Radio>
          <Radio :label="false" :value="false">不切换</Radio>
        </RadioGroup>
      </FormItem>

      <FormItem v-if="isChangeStation" label="地面站:">
        <PlanStationSelect
          ref="planStationSelectRef"
          :plan-id="currentPlan?.id"
          :stationOptions="stationOptions"
          :satellite-id="satellite?.id || ''"
        />
      </FormItem>
    </Form>

    <template #footer>
      <span class="dialog-footer">
        <Button @click="visible = false" size="small">取 消</Button>
        <Button type="primary" @click="onSendConfirm" size="small">
          确定发送
        </Button>
      </span>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'
import { cloneDeep } from 'lodash-es'

import { computed, ref } from 'vue'

import { ElMessage } from 'element-plus'

import {
  Button,
  CustomFormItem,
  Dialog,
  Form,
  FormItem,
  Radio,
  RadioGroup,
} from '@monorepo/ui'

import { instructionControllerApiInstruction } from '@/utils/generatedRequest'

import { useInstructionSendStore } from '../store/useInstructionSendStore'
import PlanStationSelect from './PlanStationSelect.vue'

const appStore = useAppStore()
const instructionSendStore = useInstructionSendStore()

const emit = defineEmits([
  'sendInsDirectly',
  'sendBlockDirectly',
  'insertInsList',
])

const props = defineProps<{
  stationOptions: any[]
}>()

const planStationSelectRef = ref()

const visible = ref(false)
const type = ref<number | null>(null) // 1-盲发 2-添加序列
const insList = ref<any[]>([])
const isChangeStation = ref(false)

const satellite = computed(() => appStore.satellite)
const currentPlan = computed(() => instructionSendStore.currentPlan)

const showDialog = async (dialogType: number, dialogInsList: any[]) => {
  type.value = dialogType
  insList.value = cloneDeep(dialogInsList)
  isChangeStation.value = false
  await showInsContent()
  visible.value = true
}

const showInsContent = async () => {
  const filterList = insList.value.filter(
    (item) => [1, 2].indexOf(item.type) !== -1
  )
  const idContentMap: Record<number, string> = {}
  if (filterList.length > 0) {
    const insIdList = filterList.map((item) => item.id)
    const promise =
      await instructionControllerApiInstruction.instructionControllerShowInsContent(
        {
          satelliteId: satellite.value?.id || '',
          instructionIds: insIdList,
        }
      )
    const contentList = promise.data.info || []
    contentList.forEach((item: any) => {
      idContentMap[item.id] = item.contentBlock
    })
  }

  for (const ins of insList.value) {
    switch (ins.type) {
      case 1:
      case 2: {
        ins.contentBlock = idContentMap[ins.id]
        break
      }
      default: {
        ins.contentBlock = ins.content
      }
    }
  }
}

const onSendConfirm = () => {
  if (isChangeStation.value) {
    const newStationId = planStationSelectRef.value?.getNewStationId()
    if (!newStationId) {
      ElMessage.warning('请选择地面站！')
      return
    }
  }

  const newStationId = isChangeStation.value
    ? planStationSelectRef.value?.getNewStationId()
    : ''
  switch (type.value) {
    case 1: {
      // 指令盲发
      const current = insList.value[0]
      const insType = current.type
      if ([1, 2].includes(insType)) {
        emit('sendInsDirectly', newStationId, current)
      } else if ([3, 4].includes(insType)) {
        emit('sendBlockDirectly', newStationId, current)
      }
      break
    }
    case 2:
      // 添加序列
      emit('insertInsList', newStationId)
      break
    default:
  }

  visible.value = false
}

defineExpose({
  showDialog,
})
</script>
