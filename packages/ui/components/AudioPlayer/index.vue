<template>
  <div class="audio-player">
    <audio
      ref="audioRef"
      :src="src"
      @timeupdate="onTimeUpdate"
      @loadedmetadata="onLoadedMetadata"
      @ended="onEnded"
    ></audio>
    <div class="player-container">
      <!-- 左侧控制按钮 -->
      <div class="controls">
        <!-- <el-button type="primary" link @click="backward">
          <el-icon size="24"><Back /></el-icon>
        </el-button> -->
        <el-button type="primary" link @click="togglePlay">
          <el-icon size="28" v-if="!isPlaying"><VideoPlay /></el-icon>
          <el-icon size="28" v-else><VideoPause /></el-icon>
        </el-button>
        <!-- <el-button type="primary" link @click="forward">
          <el-icon size="24"><Right /></el-icon>
        </el-button> -->
      </div>

      <!-- 中间进度条 -->
      <div class="progress-container">
        <div class="time">{{ formatTime(currentTime) }}</div>
        <el-slider
          v-model="currentTime"
          :min="0"
          :max="duration"
          :show-tooltip="false"
          @input="onSliderInput"
          @change="onSliderChange"
          class="progress-slider"
        />
        <div class="time">{{ formatTime(duration) }}</div>
      </div>

      <!-- 右侧速率和音量控制 -->
      <div class="settings">
        <el-dropdown @command="changePlaybackRate">
          <span class="playback-rate">{{ playbackRate }}x</span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item
                v-for="rate in playbackRates"
                :key="rate"
                :command="rate"
              >
                {{ rate }}x
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>

        <div class="volume-control">
          <el-popover placement="top-start" :width="200" trigger="hover">
            <template #reference>
              <el-button link :icon="Operation" />
            </template>
            <div class="flex items-center gap-4 px-2">
              <el-button link @click="toggleMute">
                <el-icon>
                  <Mute v-if="isMuted" />
                  <Microphone v-else />
                </el-icon>
              </el-button>
              <el-slider
                v-model="volume"
                :min="0"
                :max="100"
                @input="onVolumeChange"
                class="volume-slider"
              />
            </div>
          </el-popover>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  Microphone,
  Mute,
  Operation,
  VideoPause,
  VideoPlay,
} from '@element-plus/icons-vue'

import { onMounted, ref, watch } from 'vue'

interface Props {
  src: string
  autoplay?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  src: '',
  autoplay: false,
})

const emit = defineEmits(['play', 'pause', 'ended', 'timeupdate'])

// 音频元素引用
const audioRef = ref<HTMLAudioElement | null>(null)
const isPlaying = ref(false)
const duration = ref(0)
const currentTime = ref(0)
const volume = ref(50)
const isMuted = ref(false)
const playbackRate = ref(1.0)
const playbackRates = [0.75, 1.0, 1.25, 1.5, 1.75, 2.0]

// 用于存储用户拖动时的值
const userDragValue = ref<number | null>(null)

// 初始化
onMounted(() => {
  if (props.autoplay && audioRef.value) {
    audioRef.value.play().catch(() => {
      console.warn('Autoplay prevented by browser')
    })
  }
})

// 播放/暂停切换
const togglePlay = () => {
  if (!audioRef.value) return

  if (isPlaying.value) {
    audioRef.value.pause()
    isPlaying.value = false
    emit('pause')
  } else {
    audioRef.value.play().catch((error) => {
      console.error('Failed to play audio:', error)
    })
    isPlaying.value = true
    emit('play')
  }
}

// 前进10秒
// const forward = () => {
//   if (!audioRef.value) return
//   audioRef.value.currentTime = Math.min(
//     audioRef.value.currentTime + 10,
//     duration.value
//   )
//   currentTime.value = audioRef.value.currentTime
// }

// 后退10秒
// const backward = () => {
//   if (!audioRef.value) return
//   audioRef.value.currentTime = Math.max(audioRef.value.currentTime - 10, 0)
//   currentTime.value = audioRef.value.currentTime
// }

// 静音切换
const toggleMute = () => {
  if (!audioRef.value) return

  audioRef.value.muted = !audioRef.value.muted
  isMuted.value = audioRef.value.muted
}

// 音量改变
const onVolumeChange = (val: number) => {
  if (!audioRef.value) return

  audioRef.value.volume = val / 100
  if (val === 0) {
    isMuted.value = true
    audioRef.value.muted = true
  } else if (isMuted.value) {
    isMuted.value = false
    audioRef.value.muted = false
  }
}

// 播放速率改变
const changePlaybackRate = (rate: number) => {
  if (!audioRef.value) return

  playbackRate.value = rate
  audioRef.value.playbackRate = rate
}

// 进度条更新
const onTimeUpdate = () => {
  if (!audioRef.value) return

  currentTime.value = audioRef.value.currentTime
  emit('timeupdate', currentTime.value)
}

// 元数据加载完成
const onLoadedMetadata = () => {
  if (!audioRef.value) return

  duration.value = audioRef.value.duration

  // 设置初始音量
  audioRef.value.volume = volume.value / 100
}

// 拖动进度条时触发
const onSliderInput = (val: number) => {
  userDragValue.value = val
}

// 进度条手动更改完成时触发
const onSliderChange = (val: number) => {
  console.log('onSliderChange', val)
  if (!audioRef.value) return

  // 优先使用用户拖动时记录的值
  const targetTime = userDragValue.value !== null ? userDragValue.value : val
  audioRef.value.currentTime = targetTime
  currentTime.value = targetTime
  userDragValue.value = null
}

// 播放结束
const onEnded = () => {
  isPlaying.value = false
  emit('ended')
}

// 格式化时间显示
const formatTime = (seconds: number): string => {
  if (isNaN(seconds)) return '00:00'

  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)

  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

// 监听src改变
watch(
  () => props.src,
  () => {
    if (!audioRef.value) return

    // 重置状态
    currentTime.value = 0
    isPlaying.value = false

    // 如果设置了自动播放，则播放新音频
    if (props.autoplay) {
      audioRef.value.play().catch(() => {
        console.warn('Autoplay prevented by browser')
      })
    }
  }
)
</script>

<style scoped>
.audio-player {
  width: 100%;
  height: 56px;
  background-color: var(--bg-page);
  border-radius: 8px;
  padding: 10px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.player-container {
  display: flex;
  align-items: center;
  gap: 15px;
}

.controls {
  display: flex;
  gap: 8px;
}

.progress-container {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 10px;
}

.progress-slider {
  flex: 1;
}

.time {
  font-size: 12px;
  white-space: nowrap;
  text-align: center;
  padding: 0 10px;
}

.settings {
  display: flex;
  align-items: center;
  gap: 15px;
}

.playback-rate {
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  background-color: var(--primary-color);
  color: var(--text-white);
  font-size: 14px;
}

.volume-control {
  display: flex;
  align-items: center;
  gap: 8px;
}

@media (max-width: 768px) {
  .player-container {
    flex-direction: column;
    gap: 10px;
  }

  .settings {
    width: 100%;
    justify-content: space-between;
  }
}
</style>
