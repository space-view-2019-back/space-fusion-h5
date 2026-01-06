<template>
  <div>
    <AddOrEditDialog
      v-model:visible="_visible"
      :planExecute="data"
      :hideSubmitBtn="hideSubmitBtn"
      :expectedToBeFilledIn="expectedToBeFilledIn"
    />
  </div>
</template>

<script setup lang="ts">
import AddOrEditDialog from '@common/views/LowCodeView/components/AddOrEditDialog.vue'

import { defineEmits, ref, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    visible: boolean
    data: any
    hideSubmitBtn?: boolean
    // 预填写表单
    expectedToBeFilledIn?: boolean
  }>(),
  {
    data: {
      targetFormId: '',
      executionNodeId: '',
      approveUserIdList: [],
      reviewUserIdList: [],
    },
  }
)

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
  (e: 'refresh'): void
}>()

const _visible = ref(props.visible)
watch(_visible, (newVal) => {
  console.log(props.data, 'props.data')
  emit('update:visible', newVal)
})

watch([() => props.visible], () => {
  _visible.value = props.visible
})
</script>

<style scoped lang="scss"></style>
