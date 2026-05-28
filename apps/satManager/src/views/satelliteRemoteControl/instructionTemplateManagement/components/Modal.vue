<template>
  <Dialog
    v-model:visible="visible"
    :title="title"
    width="75%"
    :close-on-click-modal="false"
    destroy-on-close
    footer-class="add-modal-footer"
  >
    <div class="max-h-[600px] overflow-y-auto">
      <component
        :is="currentFormComponent"
        :show-type="showType"
        :data="formData"
        :satellite-list="satelliteList"
        @success="handleSuccess"
        @cancel="visible = false"
      />
    </div>
  </Dialog>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import { Dialog } from '@monorepo/ui'

import InstructionDataDetail from './details/InstructionDataDetail.vue'
import InstructionDetail from './details/InstructionDetail.vue'
import DataBlockContentForm from './forms/DataBlockContentForm.vue'
import DataBlockForm from './forms/DataBlockForm.vue'
import InstructionBlockForm from './forms/InstructionBlockForm.vue'
// Import form components (placeholders for now if not created)
import InstructionTemplateForm from './forms/InstructionTemplateForm.vue'

const props = defineProps<{
  modelValue: boolean
  type: number // 1, 2, 3, 4
  data: any
  satelliteList: any[]
  showType: 'add' | 'edit' | 'detail'
}>()

const emit = defineEmits(['update:modelValue', 'success'])

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

const title = computed(() => {
  const names = ['', '指令模板', '指令块模板', '数据块模板', '数据块数据域模板']

  if (props.showType === 'detail') {
    return names[props.type] + '详情'
  }
  return names[props.type] + (props.data?.id ? '编辑' : '新增')
})

const formData = ref({})

watch(
  () => props.data,
  (val) => {
    formData.value = val ? JSON.parse(JSON.stringify(val)) : {}
  },
  { immediate: true, deep: true }
)

const currentFormComponent = computed(() => {
  switch (props.type) {
    case 1:
      if (props.showType === 'detail') {
        return InstructionDetail
      }

      return InstructionTemplateForm
    case 2:
      return InstructionBlockForm
    case 3:
      if (props.showType === 'detail') {
        return InstructionDataDetail
      }
      return DataBlockForm
    case 4:
      return DataBlockContentForm
    default:
      return null
  }
})

const handleSuccess = () => {
  visible.value = false
  emit('success')
}
</script>

<style scoped lang="scss">
:deep(.add-modal-footer) {
  padding: 0 !important;
}
</style>
