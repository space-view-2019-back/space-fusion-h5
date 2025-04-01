<template>
  <div class="flex h-14 w-full items-center gap-8 px-4">
    <Input v-model="form.roomName" style="width: 236px" clearable>
      <template #prepend>会议室名称</template>
    </Input>
    <SelectV2
      v-model="form.roomType"
      style="width: 236px"
      :options="options"
      multiple
      clearable
      collapse-tags
      collapse-tags-tooltip
    >
      <template #prefix>设备配置</template>
    </SelectV2>
    <Button type="info" class="ml-auto" @click="openAddOrUpdateConferenceRoom">
      添加会议室
    </Button>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

import { Button, Input, SelectV2 } from '@monorepo/ui'

import eventbus from '@/utils/eventbus'

const form = ref({
  roomName: '',
  roomType: '',
})

const options = ref([
  { label: '会议室1', value: '1' },
  { label: '会议室2', value: '2' },
  { label: '会议室3', value: '3' },
])

const openAddOrUpdateConferenceRoom = () => {
  eventbus.$emit('openAddOrUpdateConferenceRoom')
}
</script>

<style lang="scss" scoped></style>
