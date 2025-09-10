<template>
  <div class="ai-meeting-detail">
    <RecordDialog v-if="!isMobile" />
    <RecordDialogMobile v-else />
  </div>
</template>

<script setup lang="ts">
import {
  computed,
  onBeforeMount,
  onBeforeUnmount,
  onMounted,
  PropType,
  ref,
} from 'vue'

import { isMobileDevice } from '@monorepo/utils'

import {
  BAiMeetingAudio,
  extractContentApi,
  getAiMeetingListApi,
  getAudioContentApi,
} from '@oa/api/space-cloud-office-platform/aiMeeting'
import { useAppStore } from '@oa/store'
import eventbus from '@oa/utils/eventbus'

import RecordDialog from './AIRecording/components/RecordDialog.vue'
import RecordDialogMobile from './AIRecording/components/RecordDialogMobile.vue'

const isMobile = ref(false)
onMounted(() => {
  isMobile.value = isMobileDevice()
})

let shareKey = ''

const appStore = useAppStore()

const tableLoading = ref(false)
const cellClickEvent = async () => {
  tableLoading.value = true
  try {
    // 获取语音原文内容
    const { status, info } = await getAudioContentApi(shareKey)
    // 获取文案重提取内容
    const { status: status2, info: info2 } = await extractContentApi(shareKey)
    if (status && status2) {
      const record = {
        row: {
          extractResultObj: info2,
          id: shareKey,
          subject: info2?.subject,
        },
        audioContent: info,
        isShare: true,
      }
      eventbus.$emit('openRecordDialog', record)
    }
  } finally {
    tableLoading.value = false
  }
}
onBeforeMount(() => {
  const hash = window.location.hash.substring(1) // 移除#号
  const searchParams = new URLSearchParams(hash.substring(hash.indexOf('?')))
  shareKey = searchParams.get('shareKey') || ''
  cellClickEvent()
})
</script>

<style scoped lang="scss">
.ai-meeting-detail {
  color: var(--text-primary);
  height: 100vh;
  width: 100vw;
  background-color: var(--bg-page);
}
</style>
