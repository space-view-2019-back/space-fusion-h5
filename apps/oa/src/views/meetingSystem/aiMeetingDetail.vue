<template>
  <div class="ai-meeting-detail">
    <RecordDialog />
  </div>
</template>

<script setup lang="ts">
import {
  extractContentApi,
  getAudioContentApi,
} from '@oa/api/space-cloud-office-platform/aiMeeting'
import eventbus from '@oa/utils/eventbus'

import { onBeforeMount, ref } from 'vue'

import RecordDialog from './AIRecording/components/RecordDialog/index.vue'

let shareKey = ''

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
