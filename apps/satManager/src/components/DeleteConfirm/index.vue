<template>
  <div>
    <Dialog
      :visible="visible"
      @update:visible="updateVisible"
      modal
      :style="{ 'min-width': width }"
      :showHeader="false"
      class="save-param-dialog"
    >
      <div class="p-[16px] pb-[12px]">
        <div class="title flex h-[22px] items-center text-[16px]">
          确认删除【{{ label }}】
        </div>

        <div class="mt-[28px] pl-[16px] text-[#8E8E8E]">是否确认删除</div>

        <div class="mt-[24px] flex w-full justify-end">
          <div>
            <Button
              type="primary"
              class="mr-[12px] !border-0 bg-[transparent!important]"
              @click="closeDialog"
            >
              <span
                class="text-[10px] font-bold text-gray-400 hover:text-white"
              >
                取消
              </span>
            </Button>
            <Button
              type="primary"
              class="h-[24px] w-[44px] !rounded-[4px] !border-0 bg-[#a9dfd8!important] text-sm font-bold hover:bg-[#79d3c4!important]"
              @click="confirm"
            >
              <span class="text-[10px] font-bold text-[#1c1e23]">确定</span>
            </Button>
          </div>
        </div>
      </div>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { Button, Dialog } from 'primevue'

import { computed, ref, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    width?: string
    label: string
    visible: boolean
  }>(),
  {
    width: '270px',
    label: '',
    visible: false,
  }
)

const emit = defineEmits<{
  'update:visible': [value: boolean]
  confirm: []
}>()

const updateVisible = (value: boolean) => {
  emit('update:visible', value)
}

const closeDialog = () => {
  emit('update:visible', false)
}

const confirm = () => {
  emit('confirm')
  emit('update:visible', false)
}
</script>

<style scoped lang="scss"></style>
