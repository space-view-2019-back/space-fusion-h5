<template>
  <!-- 底部播放条，用来播放音频流 -->
  <div class="audio-player-container">
    <audio
      ref="audioRef"
      controls
      v-if="record?.filePath"
      :autoplay="false"
      name="media"
      class="w-full"
      style="height: 48px"
      @timeupdate="handleTimeUpdate"
      @seeked="handleAudioClick"
    >
      <!-- 正式环境：使用 record.filePath -->
      <source :src="record.filePath" />
      <!-- 本地调试：使用固定路径 -->
      <!--
      <source
        src="D:/Download/2025年10月21日 09点53分-00.00.00.000-00.20.40.390-00.04.04.123-00.20.40.392.mp3"
      />
      -->
      您的浏览器不支持audio元素，推荐使用Chrome浏览器。
    </audio>
    <div v-else class="flex h-full w-full items-center justify-center">
      <div class="text-(--text-regular)">暂无音频文件</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  AudioContent,
  BAiMeetingAudio,
} from '@oa/api/space-cloud-office-platform/aiMeeting'

import { onBeforeUnmount, ref } from 'vue'

interface Props {
  record: BAiMeetingAudio | null
  contentList: AudioContent[]
  rightIndex: number | null
}

interface Emits {
  (e: 'time-update', event: Event): void
  (e: 'set-audio-time', time: string, contentIndex?: number): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const audioRef = ref<HTMLAudioElement>()

/**
 * 音频时间更新事件处理器
 * @param event 时间更新事件
 */
const handleTimeUpdate = (event: Event) => {
  // 通知父组件处理时间更新
  emit('time-update', event)
}

/**
 * 处理音频点击/拖拽事件
 * 当用户点击或拖拽音频进度条时，更新当前播放位置对应的高亮
 * @param event 音频事件
 */
const handleAudioClick = (event: Event) => {
  handleTimeUpdate(event)
}

/**
 * 设置音频播放时间
 * 根据时间字符串跳转到对应的音频位置
 * @param time 时间字符串，格式：HH:MM:SS
 * @param contentIndex 可选，内容项索引
 */
const setAudioTime = (time: string, contentIndex?: number) => {
  if (!audioRef.value) return

  // 将时间字符串转换为秒数
  const [hours, minutes, seconds] = time.split(':').map(Number)
  const totalSeconds = hours * 3600 + minutes * 60 + seconds

  // 如果点击的片段是当前正在播放的片段，则不重复跳转
  if (contentIndex !== undefined) {
    // 检查索引是否匹配
    if (contentIndex === props.rightIndex) {
      return
    }

    // 检查当前播放时间是否已经在要跳转的片段时间范围内
    const currentPlayTime = Math.floor(audioRef.value.currentTime)
    const currentSeconds = currentPlayTime % 60
    const currentMinutes = Math.floor(currentPlayTime / 60) % 60
    const currentHours = Math.floor(currentPlayTime / 3600)
    const currentTimeIdx =
      currentHours * 10000 + currentMinutes * 100 + currentSeconds

    const targetItem = props.contentList[contentIndex]
    if (targetItem) {
      const targetTimeIdx = targetItem.timeIdx

      // 检查当前播放时间是否已经在目标片段时间范围内
      if (contentIndex < props.contentList.length - 1) {
        const nextItemTimeIdx = props.contentList[contentIndex + 1].timeIdx
        if (
          currentTimeIdx >= targetTimeIdx &&
          currentTimeIdx < nextItemTimeIdx
        ) {
          return
        }
      } else {
        if (currentTimeIdx >= targetTimeIdx) {
          return
        }
      }
    }
  }

  audioRef.value.currentTime = totalSeconds
}

/**
 * 暂停音频播放
 */
const pause = () => {
  if (audioRef.value) {
    audioRef.value.pause()
  }
}

/**
 * 重置音频播放时间
 */
const reset = () => {
  if (audioRef.value) {
    audioRef.value.currentTime = 0
  }
}

// 暴露给父组件的方法
defineExpose({
  audioRef,
  setAudioTime,
  pause,
  reset,
})

onBeforeUnmount(() => {
  if (audioRef.value) {
    audioRef.value.pause()
    audioRef.value.currentTime = 0
  }
})
</script>

<style lang="scss" scoped>
.audio-player-container {
  margin: 0 52px;
  display: flex;
  height: 48px;
  align-items: center;
  border-radius: 8px;
  padding: 0 16px;

  // 移动端：移除 padding
  @media (max-width: 768px) {
    padding: 0;
    margin: 0;
  }
}

/* 音频播放器自定义样式 */
:deep(audio) {
  outline: none;
  height: 32px;

  &::-webkit-media-controls-panel {
    background-color: transparent;
  }

  &::-webkit-media-controls-play-button,
  &::-webkit-media-controls-pause-button {
    background-color: var(--primary-color);
    border-radius: 50%;
  }

  &::-webkit-media-controls-timeline {
    background-color: var(--border-lighter);
    border-radius: 2px;
    margin: 0 8px;
  }

  &::-webkit-media-controls-current-time-display,
  &::-webkit-media-controls-time-remaining-display {
    color: var(--text-primary);
    font-size: 12px;
  }

  &::-webkit-media-controls-volume-slider {
    background-color: var(--border-lighter);
    border-radius: 2px;
  }
}
</style>
