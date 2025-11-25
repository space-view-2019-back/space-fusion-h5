<template>
  <div>
    <Dialog
      v-model:visible="_visible"
      destroy-on-close
      title="流程策划执行详情"
      :fullscreen="true"
    >
      <div class="mt-[12px] h-[90vh]" ref="container">
        <div class="h-full">
          <MainProcess
            :processPlanDefinition="processPlanDefinition"
            showType="info"
          />
        </div>
      </div>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { Search } from '@element-plus/icons-vue'
import { executeProcessPlanVersionApi } from '@quality/api/process'
import { ProcessDefinitionRecord } from '@quality/api/process/types'
import eventbus from '@quality/utils/eventbus'
import MainProcess from '@quality/views/ProcessPlanning/MainProcess/index.vue'
import { useElementSize } from '@vueuse/core'

import {
  computed,
  defineEmits,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
  nextTick,
} from 'vue'

import { ElMessage, FormInstance } from 'element-plus'

import { Button, CustomFormItem, Dialog, Form } from '@monorepo/ui'

const container = ref<HTMLDivElement>()
const { height } = useElementSize(container)

const props = withDefaults(
  defineProps<{
    visible: boolean
    processPlanDefinition: any
  }>(),
  {}
)

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
  (e: 'refresh'): void
}>()

const _visible = ref(props.visible)
watch(_visible, (newVal) => {
  emit('update:visible', newVal)
  if (newVal) {
    nextTick(() => {
      eventbus.$emit('changeTargetVersion', props.processPlanDefinition)
    })
  }
})

watch([() => props.visible], () => {
  _visible.value = props.visible
})
</script>

<style scoped lang="scss"></style>
