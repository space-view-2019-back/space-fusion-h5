<template>
  <Dialog
    :width="appStore.isMobile ? '100%' : '640px'"
    destroy-on-close
    append-to-body
    :fullscreen="appStore.isMobile"
    v-model:visible="visible"
    title="时间段锁定"
    class="lock-period-dialog"
    @open="handleOpen"
  >
    <div class="mb-3 flex items-center">
      <span class="text-(--text-regular)">锁定日期</span>
      <RadioGroup v-model="form.lockDateType" class="ml-auto max-w-1/2 gap-4">
        <Radio
          label="下周锁定"
          class="!mr-0"
          value="nextWeek"
          size="small"
          border
        />
      </RadioGroup>
    </div>
    <div class="mb-4 text-(--text-regular)">
      <span>锁定时间：</span>
      <span>{{ displayTimeRangeText }}</span>
    </div>
    <div class="mb-3 flex flex-col gap-2">
      <span class="text-(--text-regular)">锁定原因</span>
      <Input
        v-model="form.lockReason"
        type="textarea"
        :rows="2"
        maxlength="200"
        show-word-limit
        placeholder="选填"
      />
    </div>
    <div class="mb-3 flex flex-col gap-2">
      <span class="text-(--text-regular)">钉钉通知标题</span>
      <Input
        v-model="form.title"
        maxlength="100"
        show-word-limit
        placeholder="选填"
      />
    </div>
    <div class="mb-4 flex flex-col gap-2">
      <span class="text-(--text-regular)">钉钉通知内容</span>
      <Input
        v-model="form.content"
        type="textarea"
        :rows="3"
        maxlength="300"
        show-word-limit
        placeholder="选填"
      />
    </div>
    <template #footer>
      <Button size="small" @click="visible = false">取消</Button>
      <Button
        type="primary"
        size="small"
        :loading="submitLoading"
        @click="handleConfirm"
      >
        确认锁定
      </Button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { useAppStore, useMeetingSystemStore } from '@oa/store'

import { computed, reactive, watch } from 'vue'

import { Button, Dialog, Input, Radio, RadioGroup } from '@monorepo/ui'

import {
  buildNextWeekLockTimeRange,
  formatLockPeriodTimeRange,
} from '../hooks/lockPeriod'

export type LockDateType = 'nextWeek'

export interface LockPeriodFormData {
  lockDateType: LockDateType
  lockStartTime: string
  lockEndTime: string
  lockReason: string
  title: string
  content: string
}

const visible = defineModel<boolean>('visible', { default: false })

const props = defineProps({
  roomName: {
    type: String,
    default: '会议室',
  },
  minTime: {
    type: String,
    default: '08:00',
  },
  maxTime: {
    type: String,
    default: '23:00',
  },
  submitLoading: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits<{
  open: []
  confirm: [form: LockPeriodFormData]
}>()

const appStore = useAppStore()
const MSStore = useMeetingSystemStore()

const form = reactive({
  lockDateType: 'nextWeek' as LockDateType,
  lockReason: '',
  title: '',
  content: '',
})

const lockTimeRange = computed(() => {
  if (form.lockDateType === 'nextWeek') {
    return buildNextWeekLockTimeRange(
      MSStore.systemTime,
      props.minTime,
      props.maxTime
    )
  }
  return { lockStartTime: '', lockEndTime: '' }
})

const displayTimeRangeText = computed(() =>
  formatLockPeriodTimeRange(
    lockTimeRange.value.lockStartTime,
    lockTimeRange.value.lockEndTime
  )
)

const buildDefaultNotify = () => ({
  title: '',
  content: ``,
})

const resetForm = () => {
  form.lockDateType = 'nextWeek'
  form.lockReason = ''
  form.title = ''
  form.content = ''
}

const fillDefaultNotify = () => {
  const defaults = buildDefaultNotify()
  if (!form.title) form.title = defaults.title
  if (!form.content) form.content = defaults.content
}

const handleOpen = () => {
  fillDefaultNotify()
  emit('open')
}

const handleConfirm = () => {
  const defaults = buildDefaultNotify()
  const { lockStartTime, lockEndTime } = lockTimeRange.value
  emit('confirm', {
    lockDateType: form.lockDateType,
    lockStartTime,
    lockEndTime,
    lockReason: form.lockReason,
    title: form.title || defaults.title,
    content: form.content || defaults.content,
  })
}

watch(visible, (val) => {
  if (!val) {
    resetForm()
  }
})

defineExpose({
  resetForm,
})
</script>

<style lang="scss">
.lock-period-dialog {
  .el-dialog__body {
    height: calc(100% - 80px);
  }
}
</style>
