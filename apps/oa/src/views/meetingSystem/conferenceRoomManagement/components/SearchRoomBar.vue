<template>
  <div class="flex h-14 w-full items-center gap-8 px-4">
    <Input v-model="form.roomName" style="width: 280px" clearable>
      <template #prepend>会议室名称</template>
    </Input>
    <SelectV2
      v-model="form.roomType"
      style="width: 280px"
      :options="meetingDeviceConfigList"
      multiple
      clearable
      collapse-tags
      collapse-tags-tooltip
      :props="{
        label: 'name',
        value: 'id',
      }"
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

import { MeetingDeviceConfig } from '@/api/oa-official-manage/meetingCommom'
import eventbus from '@/utils/eventbus'

defineProps<{
  meetingDeviceConfigList: MeetingDeviceConfig[]
}>()

const form = ref({
  roomName: '',
  roomType: '',
})

const openAddOrUpdateConferenceRoom = () => {
  eventbus.$emit('openAddOrUpdateConferenceRoom')
}
</script>

<style lang="scss" scoped></style>
