<template>
  <Dialog
    v-model:visible="_visible"
    modal
    :style="{
      width: '80vw',
      height: '100vh',
      margin: 0,
      padding: 0,
      maxWidth: '100vw',
    }"
    class="image-preview-dialog"
    @hide="resetImage"
    :showHeader="false"
  >
    <div class="image-preview-container" :class="{ fullscreen: isFullscreen }">
      <div
        class="title mb-[12px] flex h-[56px] items-center justify-end px-[20px]"
      >
        <div class="close cursor-pointer" @click="hideDialog">
          <svg-icon
            class="top-1 left-1"
            icon-class="close"
            size="14px"
            color="#8e8e8e"
          />
        </div>
      </div>
      <!-- 图片容器 -->
      <div
        class="image-wrapper"
        ref="imageWrapper"
        @wheel.prevent="handleWheel"
      >
        <div
          class="carousel-track"
          :style="{
            transform: `translateX(${-currentIndex * 100}%)`,
            transition: isAnimating ? 'transform 0.3s ease-in-out' : 'none',
          }"
          @transitionend="handleTransitionEnd"
        >
          <!-- 在开头添加最后一张图片 -->
          <div class="carousel-slide">
            <img
              :src="imageUrls[imageUrls.length - 1]"
              :style="{
                transform: `scale(${scale}) rotate(${rotation}deg)`,
                transition: 'transform 0.3s',
              }"
              class="preview-image"
              :alt="header || 'Image preview'"
              draggable="false"
            />
          </div>
          <!-- 原始图片列表 -->
          <div v-for="url in imageUrls" :key="url" class="carousel-slide">
            <img
              :src="url"
              :style="{
                transform: `scale(${scale}) rotate(${rotation}deg)`,
                transition: 'transform 0.3s',
              }"
              class="preview-image"
              :alt="header || 'Image preview'"
              draggable="false"
            />
          </div>
          <!-- 在末尾添加第一张图片 -->
          <div class="carousel-slide">
            <img
              :src="imageUrls[0]"
              :style="{
                transform: `scale(${scale}) rotate(${rotation}deg)`,
                transition: 'transform 0.3s',
              }"
              class="preview-image"
              :alt="header || 'Image preview'"
              draggable="false"
            />
          </div>
        </div>
      </div>

      <!-- 轮播控制按钮,修改这里,移除v-show -->
      <div class="carousel-controls">
        <Button
          icon="pi pi-chevron-left"
          @click="prevImage"
          class="custom-button p-button-rounded p-button-text"
          v-tooltip.top="'上一张'"
        />
        <span class="image-counter">
          {{ displayIndex + 1 }}/{{ imageUrls.length }}
        </span>
        <Button
          icon="pi pi-chevron-right"
          @click="nextImage"
          class="custom-button p-button-rounded p-button-text"
          v-tooltip.top="'下一张'"
        />
      </div>

      <!-- 工具栏 -->
      <div class="toolbar">
        <Button
          icon="pi pi-minus"
          @click="zoomOut"
          :disabled="scale <= 0.2"
          class="custom-button p-button-rounded p-button-text"
          v-tooltip.top="'缩小'"
        />
        <span class="zoom-text">{{ Math.round(scale * 100) }}%</span>
        <Button
          icon="pi pi-plus"
          @click="zoomIn"
          :disabled="scale >= 3"
          class="custom-button p-button-rounded p-button-text"
          v-tooltip.top="'放大'"
        />
        <Button
          icon="pi pi-refresh"
          @click="rotateImage"
          class="custom-button p-button-rounded p-button-text"
          v-tooltip.top="'旋转'"
        />
        <Button
          icon="pi pi-sync"
          @click="resetImage"
          class="custom-button p-button-rounded p-button-text"
          v-tooltip.top="'重置'"
        />
        <Button
          icon="pi pi-download"
          @click="downloadImage"
          class="custom-button p-button-rounded p-button-text"
          v-tooltip.top="'下载'"
        />
      </div>
    </div>
  </Dialog>
</template>

<script setup lang="ts">
import { Button, Dialog } from 'primevue'

import { computed, onMounted, onUnmounted, ref, watch } from 'vue'

interface Props {
  modelValue: boolean
  imageUrl: string
  header?: string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  imageUrl: '',
  header: '',
})

const emit = defineEmits(['update:modelValue'])

const hideDialog = () => {
  _visible.value = false
}

// 状态管理
const scale = ref(1)
const rotation = ref(0)
const imageWrapper = ref<HTMLElement | null>(null)
const currentIndex = ref(1)
const isFullscreen = ref(false)
const _visible = ref(false)
const isAnimating = ref(false)
const wheelTimer = ref<number | null>(null)

// 计算属性
const isZoomed = computed(() => scale.value !== 1)

// 处理图片URL数组
const imageUrls = computed(() => {
  return props.imageUrl.split(',').filter((url) => url.trim() !== '')
})

// 用于显示的索引
const displayIndex = computed(() => {
  if (currentIndex.value === 0) return imageUrls.value.length - 1
  if (currentIndex.value === imageUrls.value.length + 1) return 0
  return currentIndex.value - 1
})

// 监听visible变化
watch(
  () => props.modelValue,
  (newVal) => {
    _visible.value = newVal
    if (!newVal) {
      resetImage()
      currentIndex.value = 1
    }
  }
)

watch([() => _visible.value], () => {
  emit('update:modelValue', _visible.value)
})

// 处理过渡动画结束
const handleTransitionEnd = () => {
  isAnimating.value = false
  if (currentIndex.value >= imageUrls.value.length + 1) {
    currentIndex.value = 1
  }
  if (currentIndex.value <= 0) {
    currentIndex.value = imageUrls.value.length
  }
}

// 轮播控制
const nextImage = () => {
  if (imageUrls.value.length == 1) {
    return
  }
  if (isAnimating.value) return
  isAnimating.value = true
  currentIndex.value++
  resetImage()
}

const prevImage = () => {
  if (imageUrls.value.length == 1) {
    return
  }
  if (isAnimating.value) return
  isAnimating.value = true
  currentIndex.value--
  resetImage()
}

// 缩放功能
const zoomIn = () => {
  if (scale.value < 3) {
    scale.value = +Math.min(3, scale.value + 0.2).toFixed(1)
  }
}

const zoomOut = () => {
  if (scale.value > 0.2) {
    scale.value = +Math.max(0.2, scale.value - 0.2).toFixed(1)
  }
}

// 优化后的鼠标滚轮缩放
const handleWheel = (e: WheelEvent) => {
  e.preventDefault()

  // 清除之前的定时器
  if (wheelTimer.value !== null) {
    clearTimeout(wheelTimer.value)
  }

  // 设置滚轮节流，提高响应性
  wheelTimer.value = window.setTimeout(() => {
    const delta = -Math.sign(e.deltaY)
    const zoomFactor = 0.1 // 减小缩放步长，使缩放更平滑
    const newScale = +(scale.value + delta * zoomFactor).toFixed(1)

    if (newScale >= 0.2 && newScale <= 3) {
      scale.value = newScale
    }
  }, 10) // 减小延迟时间，提高响应性
}

// 旋转功能
const rotateImage = () => {
  rotation.value = (rotation.value + 90) % 360
}

// 重置图片状态
const resetImage = () => {
  scale.value = 1
  rotation.value = 0
}

const downloadImage = async () => {
  const url = imageUrls.value[displayIndex.value]
  if (!url) return

  const fileName =
    decodeURIComponent(url.split('/').pop()?.split('?')[0] || '') ||
    `image-${Date.now()}.png`

  try {
    const res = await fetch(url)
    if (!res.ok) throw new Error('download failed')
    const blob = await res.blob()
    const objectUrl = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = objectUrl
    a.download = fileName
    a.click()
    URL.revokeObjectURL(objectUrl)
  } catch {
    const a = document.createElement('a')
    a.href = url
    a.download = fileName
    a.target = '_blank'
    a.rel = 'noopener noreferrer'
    a.click()
  }
}

// 全屏控制
const toggleFullscreen = () => {
  if (!isFullscreen.value) {
    const elem = document.documentElement
    if (elem.requestFullscreen) {
      elem.requestFullscreen()
    }
  } else {
    if (document.exitFullscreen) {
      document.exitFullscreen()
    }
  }
}

// 监听全屏变化
const handleFullscreenChange = () => {
  isFullscreen.value = !!document.fullscreenElement
}

// 键盘事件处理
const handleKeydown = (e: KeyboardEvent) => {
  if (!_visible.value) return

  switch (e.key) {
    case 'ArrowLeft':
      prevImage()
      break
    case 'ArrowRight':
      nextImage()
      break
    case 'Escape':
      if (isFullscreen.value) {
        toggleFullscreen()
      }
      break
  }
}

// 清理定时器
const clearTimers = () => {
  if (wheelTimer.value !== null) {
    clearTimeout(wheelTimer.value)
    wheelTimer.value = null
  }
}

// 生命周期钩子
onMounted(() => {
  document.addEventListener('fullscreenchange', handleFullscreenChange)
  document.addEventListener('keydown', handleKeydown)
  currentIndex.value = 1
})

onUnmounted(() => {
  document.removeEventListener('fullscreenchange', handleFullscreenChange)
  document.removeEventListener('keydown', handleKeydown)
  clearTimers()
})
</script>

<style lang="scss">
.image-preview-dialog {
  display: flex;
  flex-direction: column;
  background: rgb(0 0 0 / 12.3%);

  .p-tooltip {
    .p-tooltip-arrow {
      border-top-color: #a9dfd8;
    }

    .p-tooltip-text {
      color: #232227;
      background-color: #a9dfd8;
    }
  }

  .custom-button {
    &.p-button {
      &.p-button-text {
        color: #fff;

        &:enabled:hover {
          color: #a9dfd8;
          background: rgb(169 223 216 / 20%);
        }

        &:enabled:active {
          color: #a9dfd8;
          background: rgb(169 223 216 / 30%);
        }

        &:disabled {
          color: rgb(255 255 255 / 50%) !important;
          opacity: 1 !important;
        }

        .p-button-icon {
          color: inherit;
        }
      }
    }
  }

  .p-dialog-header {
    padding: 0.5rem;
  }

  .image-preview-container {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    height: 100%;
    overflow: hidden;
    background-color: #232227;

    .title {
      width: 100%;
      z-index: 2;

      .close {
        &:hover {
          .svg-icon {
            use {
              fill: #a9dfd8;
            }
          }
        }
      }
    }
  }

  .image-wrapper {
    position: relative;
    flex: 1;
    width: 100%;
    height: 100%;
    overflow: hidden;
  }

  .carousel-track {
    position: relative;
    display: flex;
    width: 100%;
    height: 100%;
  }

  .carousel-slide {
    position: relative;
    display: flex;
    flex: 0 0 100%;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
    overflow: hidden;
  }

  .preview-image {
    max-width: 100%;
    max-height: 100%;
    cursor: grab;
    user-select: none;
    object-fit: contain;
    transform-origin: center center;
    will-change: transform;
  }

  .toolbar {
    position: absolute;
    bottom: 20px;
    left: 50%;
    z-index: 2;
    display: flex;
    gap: 8px;
    align-items: center;
    padding: 8px 16px;
    background: rgb(0 0 0 / 50%);
    border-radius: 24px;
    transform: translateX(-50%);
  }

  .carousel-controls {
    position: absolute;
    top: 50%;
    right: 0;
    left: 0;
    z-index: 2;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 20px;
    transform: translateY(-50%);
    pointer-events: auto;
  }

  .image-counter {
    position: absolute;
    top: 30vh;
    left: 50%;
    padding: 4px 12px;
    font-size: 14px;
    color: #fff;
    background: rgb(0 0 0 / 50%);
    border-radius: 12px;
    transform: translateX(-50%);
  }

  .zoom-text {
    min-width: 50px;
    color: #fff;
    text-align: center;
  }

  .fullscreen {
    background-color: rgb(0 0 0);
  }

  .fullscreen .preview-image {
    max-height: 100vh;
  }

  .p-dialog-content {
    height: 100% !important;
    padding: 0 !important;
    background-color: transparent;
    border-radius: 12px;
  }
}
</style>
