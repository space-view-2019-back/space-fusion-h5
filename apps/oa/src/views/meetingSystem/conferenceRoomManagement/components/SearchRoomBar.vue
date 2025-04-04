<template>
  <div class="flex h-14 w-full items-center gap-8 px-4">
    <Input v-model="form.name" style="width: 280px" clearable>
      <template #prepend>会议室名称</template>
    </Input>
    <SelectV2
      v-model="form.meetingRoomDeviceIds"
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
    <Button
      type="info"
      class="ml-auto"
      @click="openAddOrUpdateConferenceRoom"
      v-if="hasAuth('编辑', useRoute()) && !hiddenAddBtn"
    >
      添加会议室
    </Button>
  </div>
</template>

<script setup lang="ts">
import { computed, PropType } from 'vue'

import { useRoute } from 'vue-router'

import { Button, Input, SelectV2 } from '@monorepo/ui'

import { MeetingDeviceConfig } from '@/api/oa-official-manage/meetingCommom'
import { hasAuth } from '@/directive/vAuth'
import eventbus from '@/utils/eventbus'

const props = defineProps({
  hiddenAddBtn: {
    type: Boolean,
    default: false,
  },
  meetingDeviceConfigList: {
    type: Array as PropType<MeetingDeviceConfig[]>,
    default: () => [],
  },
  searchForm: {
    type: Object as PropType<{
      name: string
      meetingRoomDeviceIds: string[]
    }>,
    default: () => ({
      name: '',
      meetingRoomDeviceIds: [],
    }),
  },
})

const emit = defineEmits(['update:searchForm'])

const form = computed({
  get() {
    return props.searchForm
  },
  set(val) {
    emit('update:searchForm', val)
  },
})

const openAddOrUpdateConferenceRoom = () => {
  eventbus.$emit('openAddOrUpdateConferenceRoom')
}
</script>

<style lang="scss" scoped></style>
