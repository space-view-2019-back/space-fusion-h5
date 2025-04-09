<template>
  <div
    class="room-management-search-form flex h-16 w-full items-center gap-8 px-4"
  >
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
    <Popconfirm
      :title="
        isAllLock
          ? '一键解锁后，所有会议室将被解锁，是否继续？'
          : '一键锁会后，所有会议室将被锁定，无法进行预约，是否继续？'
      "
      width="240px"
      @confirm="handleLock"
      v-if="hasLockBtnAuth && !isReselect"
    >
      <template #reference>
        <Button
          :type="isAllLock ? 'danger' : 'primary'"
          class="ml-auto"
          :loading="loading"
        >
          <SvgIcon
            :icon-class="isAllLock ? 'lock' : 'unlock'"
            size="18px"
            class="mr-1"
          />
          <span>{{ isAllLock ? '一键解锁' : '一键锁会' }}</span>
        </Button>
      </template>
    </Popconfirm>

    <Button
      type="info"
      :class="{ 'ml-auto': !hasLockBtnAuth }"
      @click="openAddOrUpdateConferenceRoom"
      v-if="hasAuth('编辑', useRoute()) && !hiddenAddBtn"
    >
      添加会议室
    </Button>
  </div>
</template>

<script setup lang="ts">
import { computed, PropType, ref } from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { Button, Input, Popconfirm, SelectV2 } from '@monorepo/ui'

import { MeetingDeviceConfig } from '@/api/oa-official-manage/meetingCommom'
import { lockMeetingApi } from '@/api/oa-official-manage/meetingRoom'
import { LockTypeEnum } from '@/api/oa-official-manage/types/meetingRoomType'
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
  hasLockBtnAuth: {
    type: Boolean,
    default: false,
  },
  isAllLock: {
    type: Boolean,
    default: false,
  },
})

const isReselect = ref(false)

const emit = defineEmits(['update:searchForm'])

const loading = ref(false)
const handleLock = async () => {
  loading.value = true
  try {
    const { status } = await lockMeetingApi({
      lockType: LockTypeEnum.LOCK_UNDER_NAME,
      meetingRoomIdList: [],
      lockSign: !props.isAllLock,
    })
    if (status) {
      ElMessage.success(props.isAllLock ? '一键解锁成功' : '一键锁会成功')
      eventbus.$emit('updateRoomList')
    }
  } finally {
    loading.value = false
  }
}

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

<style lang="scss" scoped>
.room-management-search-form {
  border-right: 1px solid var(--border-dark);
  border-left: 1px solid var(--border-dark);
}
</style>
