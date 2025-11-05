<template>
  <div>
    <Dialog
      v-model:visible="visible"
      fullscreen
      :close-on-click-modal="false"
      @close="handleClose"
      destroy-on-close
      :close-on-press-escape="!isShare"
      :show-close="!isShare"
    >
      <template #header>
        <div
          class="record-subject-header"
          :contenteditable="!isShare"
          @blur="handleSubjectBlur"
          @focus="handleSubjectFocus"
          @keydown="handleSubjectKeydown"
        >
          {{ displaySubject }}
        </div>
      </template>
      <div class="record-details-container">
        <!-- 左侧 -->
        <RecordTabs
          :record="record"
          :is-share="isShare"
          :user-select="MSStore.userSelect"
          :content-list="contentList"
          :right-index="rightIndex"
          :is-mobile="appStore.isMobile"
          @update:left-index="leftIndex = $event"
          @update:meeting-summary-md="meetingSummaryMd = $event"
          @keyword-click="handleKeywordClick"
          @scroll-to="handleScrollToFromSummary"
          @update:content-list="contentList = $event"
          @update:right-index="rightIndex = $event"
          @set-audio-time="handleSetAudioTime"
          ref="meetingSummaryRef"
        />

        <!-- 语音原文 - 桌面端显示 -->
        <RecordContent
          v-if="!appStore.isMobile"
          :content-list="contentList"
          :is-share="isShare"
          :record="record"
          :user-select="MSStore.userSelect"
          :right-index="rightIndex"
          @update:content-list="contentList = $event"
          @update:right-index="rightIndex = $event"
          @set-audio-time="handleSetAudioTime"
          ref="recordContentRef"
        />
      </div>
      <template #footer v-if="!isShare">
        <AudioPlayer
          :record="record"
          :content-list="contentList"
          :right-index="rightIndex"
          @time-update="handleTimeUpdate"
          @set-audio-time="handleSetAudioTime"
          ref="audioPlayerRef"
        />
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import {
  AudioContent,
  BAiMeetingAudio,
  extractContentApi,
  getAiMeetingListApi,
  getAudioContentApi,
  updateSubjectApi,
} from '@oa/api/space-cloud-office-platform/aiMeeting'
import { useAppStore, useMeetingSystemStore } from '@oa/store'
import eventbus from '@oa/utils/eventbus'

import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'

import { ElMessage } from 'element-plus'

import { Dialog } from '@monorepo/ui'

import AudioPlayer from './AudioPlayer.vue'
import RecordContent from './RecordContent.vue'
import RecordTabs from './RecordTabs.vue'

const MSStore = useMeetingSystemStore()
const appStore = useAppStore()

const visible = ref(false)

/**
 * 会议记录，总结性的
 */
const record = ref<BAiMeetingAudio | null>(null)

/**
 * 计算会议主题显示文本
 * 如果主题为空或以'office-audio'开头，则显示默认提示文本
 */
const displaySubject = computed(() => {
  const subject = record.value?.subject
  if (!subject || subject.startsWith('office-audio')) {
    return '未命名主题，请点击修改'
  }
  return subject
})

const meetingSummaryMd = ref('')

/**
 * 语音原文内容
 */
const contentList = ref<AudioContent[]>([])

// RecordContent 组件引用
const recordContentRef = ref<InstanceType<typeof RecordContent>>()
// AudioPlayer 组件引用
const audioPlayerRef = ref<InstanceType<typeof AudioPlayer>>()
// RecordTabs 组件引用
const meetingSummaryRef = ref<InstanceType<typeof RecordTabs>>()

/**
 * 处理关键词点击事件
 * @param keyword 点击的关键词
 */
const handleKeywordClick = (keyword: string) => {
  // 移动端：通过 RecordTabs 调用 RecordContent 的方法
  // 桌面端：直接调用 RecordContent 的方法
  if (appStore.isMobile) {
    if (meetingSummaryRef.value) {
      meetingSummaryRef.value.setSearchKeyword?.(keyword)
    }
  } else {
    if (recordContentRef.value) {
      recordContentRef.value.setSearchKeyword?.(keyword)
    }
  }
}

/**
 * 处理对话框关闭事件
 * 清理所有定时器、重置状态、停止音频播放
 */
const handleClose = () => {
  document.removeEventListener('click', handleGlobalClick)

  // 停止音频播放
  if (audioPlayerRef.value) {
    audioPlayerRef.value.pause()
    audioPlayerRef.value.reset()
  }

  visible.value = false
  record.value = null
  contentList.value = []
  leftIndex.value = null
  rightIndex.value = null
  meetingSummaryMd.value = ''
  clearTranscriptionProgressTimer()

  eventbus.$emit('refreshAudioList', false)
}

/**
 * 刷新当前录音记录的会议关联数据（meetingData）
 */
const refreshRecordMeetingData = async () => {
  if (!record.value?.id) return

  try {
    const { status, info } = await getAiMeetingListApi(1, 10000)
    if (status && info?.records) {
      const updatedRecord = info.records.find(
        (item) => item.id === record.value!.id
      )
      if (updatedRecord) {
        // 更新meetingData，触发响应式更新，使 RecordTabs 组件中的会议信息自动刷新
        if (record.value) {
          record.value.meetingData = updatedRecord.meetingData
        }
      }
    }
  } catch (error) {
    console.error('刷新会议数据失败', error)
  }
}

/** 语音转写进度检查定时器 */
let transcriptionProgressTimer: number | null = null
const isShare = ref(false)
/**
 * 打开录音详情对话框
 * @param r 包含录音记录、音频内容列表和是否为分享模式的配置
 */
const openRecordDialog = async (r: {
  row: BAiMeetingAudio
  audioContent: AudioContent[]
  isShare?: boolean // 是否是分享页面使用
}) => {
  document.addEventListener('click', handleGlobalClick)
  visible.value = true
  record.value = r.row
  isShare.value = r.isShare || false
  contentList.value = r.audioContent.map((item: AudioContent) => {
    // 正则匹配如果是S0、S1等S加数字开头的，则把S替换为发言人
    const processedSpeaker =
      item.speaker?.replace(/^S(\d+)$/, '发言人$1') || item.speaker
    return {
      ...item,
      speaker: processedSpeaker,
      tempSpeaker: processedSpeaker,
      isEditing: false,
    }
  })
  record.value?.extractResultObj?.DISCUSSION_POINTS?.forEach((item) => {
    item.USER = item.USER?.replace(/S(\d+)/g, '发言人$1') || item.USER
  })
  record.value?.extractResultObj?.IMPORTANT_INSIGHTS?.forEach((item) => {
    item.USER = item.USER?.replace(/S(\d+)/g, '发言人$1') || item.USER
  })

  await nextTick(() => {
    // 移动端：通过 RecordTabs 调用 RecordContent 的方法
    // 桌面端：直接调用 RecordContent 的方法
    if (appStore.isMobile) {
      meetingSummaryRef.value?.scrollToIndex?.(0)
    } else {
      recordContentRef.value?.scrollToIndex(0)
    }
  })

  if (!record.value.aiExtractAt && !isShare.value) {
    // 如果没有转写完成
    clearTranscriptionProgressTimer()
    ElMessage.info('语音转写中...')
    transcriptionProgressTimer = setInterval(checkTranscriptionProgress, 3000)
  }
}

/**
 * 检查语音转写进度
 * 在对话框打开时，如果语音转写未完成，会定时轮询检查转写状态
 * 当转写完成时更新原文内容和摘要内容
 */
const checkTranscriptionProgress = async () => {
  // 获取语音原文内容
  const { status, info } = await getAudioContentApi(record.value!.id!)
  // 获取文案重提取内容
  const { status: status2, info: info2 } = await extractContentApi(
    record.value!.id!
  )
  if (status && status2) {
    ElMessage.info('语音转写中...')
    contentList.value = info.map((item: AudioContent) => {
      const processedSpeaker =
        item.speaker?.replace(/^S(\d+)$/, '发言人$1') || item.speaker
      return {
        ...item,
        speaker: processedSpeaker,
        tempSpeaker: processedSpeaker,
        isEditing: false,
      }
    })
    if (info2?.SUMMARY) {
      // 转写完成
      ElMessage.success('语音转写完成')
      clearTranscriptionProgressTimer()
      record.value!.extractResultObj = info2
    }
  }
}

/**
 * 清除语音转写进度检查定时器
 */
const clearTranscriptionProgressTimer = () => {
  if (transcriptionProgressTimer) {
    clearInterval(transcriptionProgressTimer)
    transcriptionProgressTimer = null
  }
}

const leftIndex = ref<number | null>(null)
const rightIndex = ref<number | null>(null)

/**
 * 全局点击事件处理器
 * 处理对话框外的点击事件，用于清除高亮
 * @param e 鼠标事件
 */
const handleGlobalClick = (e: MouseEvent) => {
  leftIndex.value = null
  rightIndex.value = null
  // 通知 RecordTabs 组件清除高亮
  if (meetingSummaryRef.value) {
    meetingSummaryRef.value.setLeftIndex(null)
  }
}

/**
 * 处理从 RecordTabs 组件传来的滚动到原文请求
 * @param time 时间字符串
 * @param contentIndex 内容项索引
 */
const handleScrollToFromSummary = (
  time: string,
  contentIndex: number | null
) => {
  if (contentIndex === null) return

  // 如果点击的片段是当前正在播放的片段，则不重复跳转
  if (contentIndex === rightIndex.value) {
    return
  }

  rightIndex.value = contentIndex

  if (time && audioPlayerRef.value) {
    audioPlayerRef.value.setAudioTime(time, contentIndex)
  }

  if (rightIndex.value !== null) {
    // 移动端：通过 RecordTabs 调用 RecordContent 的方法
    // 桌面端：直接调用 RecordContent 的方法
    if (appStore.isMobile) {
      if (meetingSummaryRef.value) {
        meetingSummaryRef.value.scrollToIndex?.(rightIndex.value)
      }
    } else {
      if (recordContentRef.value) {
        recordContentRef.value.scrollToIndex(rightIndex.value)
      }
    }
  }
}

/**
 * 处理会议主题修改的键盘事件
 */
const handleSubjectKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Enter') {
    e.preventDefault()
    ;(e.target as HTMLElement).blur()
  }
}

/**
 * 处理会议主题失去焦点事件
 */
const handleSubjectBlur = async (e: Event) => {
  const target = e.target as HTMLElement
  const newSubject = target.textContent?.trim() || ''

  // 验证长度
  if (newSubject.length > 100) {
    ElMessage.error('会议主题长度不能超过100字')
    // 恢复原来的主题
    target.textContent = displaySubject.value
    return
  }

  // 如果输入为空或"未命名主题，请点击修改"，则不更新
  if (!newSubject || newSubject === '未命名主题，请点击修改') {
    target.textContent = displaySubject.value
    return
  }

  // 如果主题没有变化，不调用接口
  const originalSubject = record.value?.subject || ''
  if (newSubject === originalSubject) {
    target.textContent = displaySubject.value
    return
  }

  // 调用更新接口
  if (record.value?.id) {
    try {
      const { status } = await updateSubjectApi(record.value.id, newSubject)
      if (status) {
        ElMessage.success('会议主题更新成功')
        // 更新本地数据
        if (record.value) {
          record.value.subject = newSubject
        }
      }
    } catch (error) {
      console.error('更新会议主题失败', error)
    }
  }
}

/**
 * 处理会议主题获得焦点事件
 * 如果当前主题为空或默认值，清空输入框以便用户输入
 * @param e 焦点事件
 */
const handleSubjectFocus = (e: FocusEvent) => {
  const target = e.target as HTMLElement
  // 如果当前显示的是"未命名主题，请点击修改"，聚焦时清空内容让用户输入新主题
  if (
    !record.value?.subject ||
    record.value.subject.startsWith('office-audio')
  ) {
    target.textContent = ''
  }
}

/**
 * 音频时间更新事件处理器
 * @param event 时间更新事件
 */
const handleTimeUpdate = (event: Event) => {
  // 移动端：通过 RecordTabs 调用 RecordContent 的方法
  // 桌面端：直接调用 RecordContent 的方法
  if (appStore.isMobile) {
    if (meetingSummaryRef.value) {
      meetingSummaryRef.value.handleTimeUpdate?.(event)
    }
  } else {
    if (recordContentRef.value) {
      recordContentRef.value.handleTimeUpdate(event)
    }
  }
}

/**
 * 处理设置音频时间事件（来自 RecordContent 组件）
 * @param time 时间字符串
 * @param contentIndex 内容项索引
 */
const handleSetAudioTime = (time: string, contentIndex?: number) => {
  if (audioPlayerRef.value) {
    audioPlayerRef.value.setAudioTime(time, contentIndex)
  }
}

onMounted(() => {
  eventbus.$on('openRecordDialog', openRecordDialog)
  eventbus.$on('refreshAudioList', refreshRecordMeetingData)
  // document.addEventListener('click', handleGlobalClick)
})
onBeforeUnmount(() => {
  eventbus.$off('openRecordDialog')
  eventbus.$off('refreshAudioList')
  // document.removeEventListener('click', handleGlobalClick)
  clearTranscriptionProgressTimer()
})
</script>
<style lang="scss" scoped>
:deep(.el-dialog) {
  display: flex;
  flex-direction: column;
}

:deep(.el-dialog__header) {
  flex-shrink: 0;
}

:deep(.el-dialog__body) {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

:deep(.el-dialog__footer) {
  padding-top: 0;
  flex-shrink: 0;
}
.record-details-container {
  display: flex;
  gap: 24px;
  flex: 1;
  min-height: 0;
  overflow: hidden;
  width: 100%;
  background-color: var(--bg-page);
  padding: 8px 24px;
  box-sizing: border-box;
  color: var(--text-primary);

  // 移动端：移除 padding
  @media (max-width: 768px) {
    padding: 0;
  }
}

.record-subject-header {
  font-size: 20px;
  font-weight: bold;
  outline: none;
  border: 1px solid transparent;
  border-radius: 4px;
  min-height: 28px;
  margin-left: 3vw;
  width: 40vw;
  &:focus {
    border: 1px solid var(--primary-color);
  }

  @media (max-width: 768px) {
    width: 80vw;
  }
}
</style>
