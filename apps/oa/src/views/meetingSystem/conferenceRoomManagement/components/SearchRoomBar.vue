<template>
  <div
    class="room-management-search-form flex w-full flex-wrap items-center px-4"
    :class="{
      'h-16': !isMobile,
      'gap-2 py-2': isMobile,
    }"
    v-auto-animate
  >
    <div
      class="flex flex-wrap items-center gap-2"
      v-if="!isExpand || showType == 'dialog'"
    >
      <Input
        v-model="form.name"
        :class="{
          'w-full': isMobile,
          '!w-[280px]': !isMobile,
        }"
        clearable
      >
        <template #prepend>会议室名称</template>
      </Input>
      <SelectV2
        v-model="form.meetingRoomDeviceIds"
        :class="{
          'w-full': isMobile,
          'ml-4 !w-[280px]': !isMobile,
        }"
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
    </div>

    <div
      class="mr-[20px] flex items-center justify-center"
      v-if="appStore.isMobile && showType != 'dialog'"
      @click="toggleExpand"
      :class="{
        'w-full justify-start!': hasLockBtnAuth,
      }"
    >
      <span class="transition-all">
        <!-- <el-icon size="15"><ArrowDownBold size="40" /></el-icon> -->
        <Button
          :type="!isExpand ? 'success' : ''"
          :class="{
            '!h-[25px] !p-[4px] !text-[12px] !leading-[25px]':
              appStore.isMobile,
          }"
          :icon="Search"
        >
          会议筛选
        </Button>
      </span>
    </div>

    <!-- <Button
      class="ml-auto"
      @click="openMyGroup"
      :size="appStore.isMobile ? 'small' : undefined"
    >
      我的群组
    </Button> -->

    <div class="ml-auto" v-if="!appStore.isMobile"></div>

    <template v-if="hasLockBtnAuth && !isReselect">
      <Button
        :type="isAllPeriodLock ? 'danger' : ''"
        :class="{
          '!h-[25px] !p-[4px] !text-[12px] !leading-[25px]': appStore.isMobile,
          '!ml-2': isMobile && !hasLockBtnAuth,
        }"
        :loading="isAllPeriodLock ? lockPeriodLoading : lockSubmitLoading"
        @click="handlePeriodLock"
      >
        <SvgIcon
          :icon-class="isAllPeriodLock ? 'lock' : 'unlock'"
          size="18px"
          class="mr-1"
        />
        <span>{{ isAllPeriodLock ? '解锁区间锁定' : '区间锁会' }}</span>
      </Button>
      <Button
        :type="isAllLock ? 'danger' : ''"
        :class="{
          '!h-[25px] !p-[4px] !text-[12px] !leading-[25px]': appStore.isMobile,
          '!ml-2': isMobile,
        }"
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
      :class="{
        '!h-[25px] !p-[4px] !text-[12px] !leading-[25px]': appStore.isMobile,
        'ml-auto': !hasLockBtnAuth,
        '!ml-2': isMobile,
      }"
      @click="openAddOrUpdateConferenceRoom"
      v-if="hasAuth('编辑', useRoute()) && !hiddenAddBtn"
    >
      添加会议室
    </Button>
    <Dialog
      v-model:visible="lockForm.visible"
      destroy-on-close
      title="通知设置"
      :width="appStore.isMobile ? '100vw' : '30vw'"
      :fullscreen="appStore.isMobile"
    >
      <Form
        ref="formRef"
        :model="lockForm"
        label-width="140px"
        :class="{
          'p-6': !appStore.isMobile,
          'h-[calc(80vh-150px)]': appStore.isMobile,
        }"
        :rules="rules"
        label-position="left"
        :autoItemWidth="true"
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
            :rows="5"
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
    <MyGroupDialog v-model:visible="myGroupDialogVisible" />

    <LockPeriodDialog
      v-model:visible="lockPeriodDialogVisible"
      :submit-loading="lockSubmitLoading"
      @confirm="submitLockPeriod"
    />
  </div>
</template>

<script setup lang="ts">
import { hasAuth } from '@common/directive/vAuth'
import { ArrowDownBold, Search } from '@element-plus/icons-vue'
import { lockMeetingApi } from '@oa/api/space-cloud-office-platform/meetingRoom'
import { LockTypeEnum } from '@oa/api/space-cloud-office-platform/types/meetingRoomType'
import { useAppStore, useMeetingSystemStore, useUserStore } from '@oa/store'
import eventbus from '@oa/utils/eventbus'

import { computed, onMounted, PropType, ref } from 'vue'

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

import { useLockPeriod } from '../hooks/lockPeriod'
import useMyGroup from '../hooks/myGroup'
import LockPeriodDialog from './LockPeriodDialog.vue'
import MyGroupDialog from './MyGroupDialog.vue'

const appStore = useAppStore()
const userStore = useUserStore()
const MSStore = useMeetingSystemStore()

const { lockSubmitLoading, lockPeriodLoading, lockPeriod, unlockAllPeriod } =
  useLockPeriod()

const lockPeriodDialogVisible = ref(false)

const openLockPeriodDialog = () => {
  lockPeriodDialogVisible.value = true
}

const handleUnlockAllPeriod = async () => {
  await unlockAllPeriod()
}

const handlePeriodLock = () => {
  if (props.isAllPeriodLock) {
    handleUnlockAllPeriod()
  } else {
    openLockPeriodDialog()
  }
}

const submitLockPeriod = async (form: {
  lockStartTime: string
  lockEndTime: string
  lockReason?: string
  title?: string
  content?: string
}) => {
  const success = await lockPeriod({
    lockStartTime: form.lockStartTime,
    lockEndTime: form.lockEndTime,
    lockReason: form.lockReason || undefined,
    title: form.title,
    content: form.content,
  })
  if (success) {
    lockPeriodDialogVisible.value = false
    eventbus.$emit('updateRoomList')
  }
}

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
  isAllPeriodLock: {
    type: Boolean,
    default: false,
  },
  showType: {
    type: String,
    default: '',
  },
})
const isMobile = computed(() => appStore.isMobile)
const isReselect = ref(false)

const emit = defineEmits(['update:searchForm'])

const meetingDeviceConfigList = computed(() => {
  return MSStore.meetingDeviceConfigList
})

const { myGroupList, openMyGroup, myGroupDialogVisible } = useMyGroup()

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
  lockForm.value.visible = true
  if (props.isAllLock) {
    lockForm.value.title = '解除会议限制通知'
    lockForm.value.content = `管理员 ${userStore.userInfo!.username} 已成功解锁 ${props.lockRoomListStr} 会议发起功能，大家现在可以开始发起会议。 请按需操作，感谢大家的配合！`
  } else {
    lockForm.value.title = '会议限制通知'
    lockForm.value.content = `管理员 ${userStore.userInfo!.username} 已成功锁定 ${props.lockRoomListStr} 会议发起功能，大家现在无法发起会议。 请按需操作，感谢大家的配合！`
  }
}

// 展开收起
const isExpand = ref(false)
onMounted(() => {
  if (appStore.isMobile) {
    isExpand.value = true
  }
})

const toggleExpand = () => {
  isExpand.value = !isExpand.value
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
