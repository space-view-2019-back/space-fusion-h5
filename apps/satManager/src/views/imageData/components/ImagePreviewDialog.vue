<template>
  <Dialog
    v-model:visible="dialogVisible"
    width="50%"
    top="6vh"
    append-to-body
    align-center
    :show-close="false"
    :close-on-click-modal="false"
    destroy-on-close
    class="image-preview-dialog"
    body-class="image-preview-dialog-body"
    @close="handleClose"
  >
    <template #header>
      <div class="preview-header">
        <div class="preview-header__left">
          <span class="preview-header__badge" />
          <div>
            <div class="preview-header__title">图片预览</div>
            <div class="preview-header__sub">滚轮缩放 · 支持旋转与下载</div>
          </div>
        </div>
        <div class="preview-header__actions">
          <Button
            type="primary"
            size="small"
            :loading="downloading"
            @click="downloadImage"
          >
            <el-icon v-if="!downloading" class="btn-icon"><Download /></el-icon>
            下载图片
          </Button>
          <button
            type="button"
            class="preview-header__close"
            aria-label="关闭"
            @click="handleClose"
          >
            <el-icon :size="16"><Close /></el-icon>
          </button>
        </div>
      </div>
    </template>

    <div class="preview-stage" @wheel.prevent="handleWheel">
      <div class="preview-stage__grid" />
      <img
        v-if="imageUrl"
        :src="imageUrl"
        class="preview-image"
        :style="{
          transform: `scale(${scale}) rotate(${rotation}deg)`,
        }"
        alt="预览图片"
        draggable="false"
      />
      <div v-else class="preview-empty">暂无图片</div>

      <div class="preview-float-bar">
        <button
          type="button"
          class="tool-btn"
          :disabled="scale <= 0.2"
          title="缩小"
          @click="zoomOut"
        >
          <el-icon :size="16"><ZoomOut /></el-icon>
        </button>
        <span class="zoom-text">{{ Math.round(scale * 100) }}%</span>
        <button
          type="button"
          class="tool-btn"
          :disabled="scale >= 3"
          title="放大"
          @click="zoomIn"
        >
          <el-icon :size="16"><ZoomIn /></el-icon>
        </button>
        <span class="tool-divider" />
        <button
          type="button"
          class="tool-btn"
          title="旋转"
          @click="rotateImage"
        >
          <el-icon :size="16"><RefreshRight /></el-icon>
        </button>
        <button
          type="button"
          class="tool-btn"
          title="重置"
          @click="resetImage"
        >
          <el-icon :size="16"><RefreshLeft /></el-icon>
        </button>
      </div>
    </div>
  </Dialog>
</template>

<script setup lang="ts">
import {
  Close,
  Download,
  RefreshLeft,
  RefreshRight,
  ZoomIn,
  ZoomOut,
} from '@element-plus/icons-vue'

import { ref, watch } from 'vue'

import { ElIcon, ElMessage } from 'element-plus'

import { Button, Dialog } from '@monorepo/ui'

const props = defineProps<{
  modelValue: boolean
  imageUrl: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const dialogVisible = ref(false)
const scale = ref(1)
const rotation = ref(0)
const wheelTimer = ref<number | null>(null)
const downloading = ref(false)

watch(
  () => props.modelValue,
  (val) => {
    dialogVisible.value = val
    if (val) resetImage()
  },
  { immediate: true }
)

watch(dialogVisible, (val) => {
  emit('update:modelValue', val)
})

const handleClose = () => {
  dialogVisible.value = false
}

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

const rotateImage = () => {
  rotation.value = (rotation.value + 90) % 360
}

const resetImage = () => {
  scale.value = 1
  rotation.value = 0
}

const handleWheel = (e: WheelEvent) => {
  if (wheelTimer.value !== null) {
    clearTimeout(wheelTimer.value)
  }
  wheelTimer.value = window.setTimeout(() => {
    const delta = -Math.sign(e.deltaY)
    const newScale = +(scale.value + delta * 0.1).toFixed(1)
    if (newScale >= 0.2 && newScale <= 3) {
      scale.value = newScale
    }
  }, 10)
}

const downloadImage = async () => {
  const url = props.imageUrl
  if (!url) {
    ElMessage.warning('暂无可下载图片')
    return
  }
  if (downloading.value) return

  // 跨域直链上 a[download] 会被浏览器忽略，只会打开预览；
  // 先拉成 blob，再用本地 objectURL + a 标签触发下载。
  const rawName = decodeURIComponent(
    url.split('/').pop()?.split('?')[0] || ''
  ).replace(/\\/g, '_')
  const fileName = rawName || `image-${Date.now()}.jpg`

  downloading.value = true
  try {
    const res = await fetch(url, { mode: 'cors' })
    if (!res.ok) throw new Error(`download failed: ${res.status}`)
    const blob = await res.blob()
    const objectUrl = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = objectUrl
    a.download = fileName
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(objectUrl)
  } catch (error) {
    console.error('图片下载失败:', error)
    ElMessage.error('下载失败，请检查图片地址跨域配置')
  } finally {
    downloading.value = false
  }
}

</script>

<style scoped lang="scss">
.preview-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding-right: 4px;
}

.preview-header__left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.preview-header__badge {
  width: 4px;
  height: 28px;
  border-radius: 999px;
  background: linear-gradient(
    180deg,
    var(--el-color-primary) 0%,
    color-mix(in srgb, var(--el-color-primary) 40%, transparent) 100%
  );
}

.preview-header__title {
  font-size: 16px;
  font-weight: 600;
  line-height: 1.2;
  color: var(--el-text-color-primary);
}

.preview-header__sub {
  margin-top: 2px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.preview-header__actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.btn-icon {
  margin-right: 4px;
  vertical-align: middle;
}

.preview-header__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border: 1px solid var(--border-dark);
  border-radius: 8px;
  background: transparent;
  color: var(--el-text-color-secondary);
  cursor: pointer;
  transition:
    color 0.2s ease,
    border-color 0.2s ease,
    background 0.2s ease;

  &:hover {
    color: var(--el-text-color-primary);
    border-color: var(--el-color-primary);
    background: color-mix(in srgb, var(--el-color-primary) 12%, transparent);
  }
}

.preview-stage {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 62vh;
  overflow: hidden;
  border-radius: 12px;
  border: 1px solid var(--border-dark);
  background:
    radial-gradient(
      ellipse at top,
      color-mix(in srgb, var(--el-color-primary) 10%, transparent),
      transparent 55%
    ),
    #12141a;
}

.preview-stage__grid {
  pointer-events: none;
  position: absolute;
  inset: 0;
  opacity: 0.22;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.04) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.04) 1px, transparent 1px);
  background-size: 28px 28px;
}

.preview-image {
  position: relative;
  z-index: 1;
  max-width: calc(100% - 48px);
  max-height: calc(100% - 88px);
  object-fit: contain;
  border-radius: 4px;
  box-shadow: 0 18px 48px rgba(0, 0, 0, 0.45);
  user-select: none;
  transition: transform 0.2s ease;
  transform-origin: center center;
}

.preview-empty {
  position: relative;
  z-index: 1;
  color: var(--el-text-color-secondary);
  font-size: 14px;
}

.preview-float-bar {
  position: absolute;
  z-index: 2;
  left: 50%;
  bottom: 18px;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(18, 20, 26, 0.78);
  backdrop-filter: blur(10px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
  transform: translateX(-50%);
}

.tool-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: #f3f5f9;
  cursor: pointer;
  transition:
    background 0.2s ease,
    color 0.2s ease;

  &:hover:not(:disabled) {
    background: color-mix(in srgb, var(--el-color-primary) 28%, transparent);
    color: #fff;
  }

  &:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }
}

.zoom-text {
  min-width: 44px;
  padding: 0 4px;
  text-align: center;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  color: rgba(255, 255, 255, 0.86);
}

.tool-divider {
  width: 1px;
  height: 16px;
  margin: 0 2px;
  background: rgba(255, 255, 255, 0.16);
}
</style>

<style lang="scss">
.image-preview-dialog {
  .el-dialog__header {
    margin: 0;
    padding: 16px 20px 12px;
    border-bottom: 1px solid var(--border-dark);
  }

  .el-dialog__body,
  .image-preview-dialog-body {
    padding: 16px 20px 20px !important;
  }
}
</style>
