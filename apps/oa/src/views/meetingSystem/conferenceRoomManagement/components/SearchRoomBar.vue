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
    <!-- <Popconfirm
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
    </Popconfirm> -->
    <template v-if="hasLockBtnAuth && !isReselect">
      <Button
        :type="isAllLock ? 'danger' : 'primary'"
        class="ml-auto"
        :loading="loading"
        @click="handleLock"
      >
        <SvgIcon
          :icon-class="isAllLock ? 'lock' : 'unlock'"
          size="18px"
          class="mr-1"
        />
        <span>{{ isAllLock ? '一键解锁' : '一键锁会' }}</span>
      </Button>
    </template>

    <Button
      type="info"
      :class="{ 'ml-auto': !hasLockBtnAuth }"
      @click="openAddOrUpdateConferenceRoom"
      v-if="hasAuth('编辑', useRoute()) && !hiddenAddBtn"
    >
      添加会议室
    </Button>
    <Dialog
      v-model:visible="lockForm.visible"
      destroy-on-close
      title="通知设置"
      width="30vw"
    >
      <Form
        ref="formRef"
        :model="lockForm"
        label-width="140px"
        class="p-6"
        :rules="rules"
        label-position="left"
      >
        <FormItem label="是否通知" prop="isNotice" showType="dialog">
          <Switch v-model="lockForm.isNotice" />
        </FormItem>
        <FormItem
          v-if="lockForm.isNotice"
          label="通知标题"
          prop="title"
          showType="dialog"
        >
          <Input
            type="textarea"
            maxlength="100"
            show-word-limit
            v-model="lockForm.title"
          />
        </FormItem>
        <FormItem
          v-if="lockForm.isNotice"
          label="通知内容"
          prop="content"
          showType="dialog"
        >
          <Input
            type="textarea"
            :rows="3"
            maxlength="300"
            show-word-limit
            v-model="lockForm.content"
          />
        </FormItem>
      </Form>
      <template #footer>
        <Button type="primary" @click="confirmLock">确定</Button>
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, PropType, ref } from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import {
  Button,
  Dialog,
  Form,
  FormItem,
  Input,
  SelectV2,
  Switch,
} from '@monorepo/ui'

import { MeetingDeviceConfig } from '@/api/oa-official-manage/meetingCommom'
import { lockMeetingApi } from '@/api/oa-official-manage/meetingRoom'
import { LockTypeEnum } from '@/api/oa-official-manage/types/meetingRoomType'
import { hasAuth } from '@/directive/vAuth'
import { useMeetingSystemStore, useUserStore } from '@/store'
import eventbus from '@/utils/eventbus'

const props = defineProps({
  lockRoomListStr: {
    type: String,
    default: '',
  },
  hiddenAddBtn: {
    type: Boolean,
    default: false,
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

const MSStore = useMeetingSystemStore()

const meetingDeviceConfigList = computed(() => {
  return MSStore.meetingDeviceConfigList
})

const lockForm = ref({
  visible: false,
  isNotice: true,
  title: '',
  content: '',
})

const formRef = ref()
const rules = ref({
  content: [{ required: true, message: '请输入通知内容' }],
  title: [{ required: true, message: '请输入通知标题' }],
})

const loading = ref(false)
const handleLock = () => {
  eventbus.$emit('updateRoomList')

  lockForm.value.visible = true
  const userStore = useUserStore()
  if (props.isAllLock) {
    lockForm.value.title = '解除会议限制通知'
    lockForm.value.content = `管理员 ${userStore.userInfo!.username} 已成功解锁 ${props.lockRoomListStr} 会议发起功能，大家现在可以开始发起会议。 请按需操作，感谢大家的配合！`
  } else {
    lockForm.value.title = '会议限制通知'
    lockForm.value.content = `管理员 ${userStore.userInfo!.username} 已成功锁定 ${props.lockRoomListStr} 会议发起功能，大家现在无法发起会议。 请按需操作，感谢大家的配合！`
  }
}
const confirmLock = async () => {
  formRef.value.validate(async (valid: boolean) => {
    if (valid) {
      try {
        loading.value = true
        let title = ''
        let content = ''
        if (lockForm.value.isNotice) {
          title = lockForm.value.title
          content = lockForm.value.content
        }
        const { status } = await lockMeetingApi({
          lockType: LockTypeEnum.LOCK_UNDER_NAME,
          meetingRoomIdList: [],
          lockSign: !props.isAllLock,
          title,
          content,
        })
        if (status) {
          ElMessage.success(props.isAllLock ? '一键解锁成功' : '一键锁会成功')
          eventbus.$emit('updateRoomList')
          lockForm.value.visible = false
        }
      } finally {
        loading.value = false
      }
    }
  })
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
