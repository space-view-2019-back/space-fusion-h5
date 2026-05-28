<template>
  <Dialog
    v-model:visible="dialogVisible"
    title="报表参数智能录入"
    width="700px"
    append-to-body
  >
    <div class="ai-input-content">
      <!-- 粘贴板区域 -->
      <div v-if="!thinking" class="paste-area">
        <div class="paste-header select-none">
          <div class="paste-icon-wrapper">
            <div class="icon-hex-border">
              <div class="icon-hex-inner">
                <svg
                  class="paste-icon"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path
                    d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"
                  />
                  <path d="M14 2v6h6" />
                  <path d="M9 15h6" />
                  <path d="M9 11h6" />
                </svg>
              </div>
              <span class="hex-glow"></span>
            </div>
            <span class="icon-data-stream s1"></span>
            <span class="icon-data-stream s2"></span>
            <span class="icon-data-stream s3"></span>
          </div>
          <div class="paste-title-group">
            <span class="paste-title">数据输入区</span>
            <span class="paste-subtitle">
              粘贴报表数据，AI 将智能解析并录入
            </span>
          </div>
          <div class="paste-decoration">
            <span class="deco-dot"></span>
            <span class="deco-line"></span>
          </div>
        </div>
        <div class="paste-input-wrapper">
          <el-input
            v-model="pasteContent"
            type="textarea"
            :rows="10"
            placeholder="粘贴表格数据，自动解析并勾选参数"
            resize="none"
            clearable
          />
          <div class="input-scan-line"></div>
          <div class="input-status-bar">
            <span class="status-dot"></span>
            <span class="status-text">
              {{ pasteContent ? '已就绪' : '等待输入' }}
            </span>
          </div>
        </div>
      </div>

      <!-- 思考/处理状态 -->
      <div v-else class="thinking-area">
        <div class="thinking-stage">
          <!-- 中心光球 -->
          <div class="glow-orb">
            <div class="orb-inner"></div>
            <div class="orb-ring r1"></div>
            <div class="orb-ring r2"></div>
            <div class="orb-ring r3"></div>
          </div>

          <!-- 轨道粒子 - 外环 -->
          <div class="orbit-outer">
            <div class="orbit-dot d1"></div>
            <div class="orbit-dot d2"></div>
            <div class="orbit-dot d3"></div>
            <div class="orbit-dot d4"></div>
            <div class="orbit-dot d5"></div>
            <div class="orbit-dot d6"></div>
          </div>

          <!-- 轨道粒子 - 内环 -->
          <div class="orbit-inner">
            <div class="orbit-dot d1"></div>
            <div class="orbit-dot d2"></div>
            <div class="orbit-dot d3"></div>
          </div>

          <!-- 扩散脉冲 -->
          <div class="pulse-ring p1"></div>
          <div class="pulse-ring p2"></div>
          <div class="pulse-ring p3"></div>

          <!-- 数据流光点 -->
          <div class="stream-dot s1"></div>
          <div class="stream-dot s2"></div>
          <div class="stream-dot s3"></div>
          <div class="stream-dot s4"></div>
          <div class="stream-dot s5"></div>

          <!-- 扫描线 -->
          <div class="scan-line"></div>
        </div>

        <div class="thinking-text">
          <span class="text-shimmer">AI 正在分析数据</span>
          <span class="typing-dots">
            <span>.</span>
            <span>.</span>
            <span>.</span>
          </span>
        </div>
        <div class="thinking-progress">
          <div class="progress-bar">
            <div class="progress-fill" :style="{ width: `${progress}%` }"></div>
          </div>
          <span class="progress-text">{{ Math.round(progress) }}%</span>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="flex justify-end gap-3">
        <button
          v-if="thinking"
          class="sci-fi-action-btn danger"
          @click="handleCancelThinking"
        >
          <span class="sab-border-left"></span>
          <span class="sab-border-right"></span>
          <span class="sab-inner">
            <svg
              class="sab-icon"
              viewBox="0 0 24 24"
              width="14"
              height="14"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
            >
              <rect
                x="6"
                y="6"
                width="12"
                height="12"
                rx="1"
                fill="currentColor"
              />
            </svg>
            <span class="sab-text">终止分析</span>
          </span>
          <span class="sab-glitch"></span>
        </button>
        <template v-if="!thinking">
          <button class="sci-fi-action-btn" @click="dialogVisible = false">
            <span class="sab-border-left"></span>
            <span class="sab-border-right"></span>
            <span class="sab-inner">
              <svg
                class="sab-icon"
                viewBox="0 0 24 24"
                width="14"
                height="14"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
              >
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
              <span class="sab-text">关闭</span>
            </span>
            <span class="sab-glitch"></span>
          </button>
          <button
            class="sci-fi-action-btn primary"
            :class="{ disabled: !pasteContent }"
            :disabled="!pasteContent"
            @click="handleSubmit"
          >
            <span class="sab-border-left"></span>
            <span class="sab-border-right"></span>
            <span class="sab-inner">
              <svg
                v-if="submitting"
                class="sab-icon sab-loading-spin"
                viewBox="0 0 24 24"
                width="14"
                height="14"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <path d="M12 2a10 10 0 0 1 10 10" stroke-linecap="round" />
              </svg>
              <svg
                v-else
                class="sab-icon"
                viewBox="0 0 24 24"
                width="14"
                height="14"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
              >
                <polygon points="5 3 19 12 5 21 5 3" fill="currentColor" />
              </svg>
              <span class="sab-text">
                {{ submitting ? '分析中' : '开始分析' }}
              </span>
            </span>
            <span class="sab-glitch"></span>
          </button>
        </template>
      </div>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { Dialog } from '@monorepo/ui'

import { useAppStore } from '@/store'
import { paramReoirtApi } from '@/utils/generatedRequest'

import type { AiParseResult } from '../types'

const appStore = useAppStore()

const props = defineProps<{
  visible: boolean
}>()

const emit = defineEmits<{
  'update:visible': [val: boolean]
  submit: [info: AiParseResult]
  cancel: []
}>()

const dialogVisible = ref(props.visible)
const pasteContent = ref('')
const thinking = ref(false)
const submitting = ref(false)
const progress = ref(0)
const PROGRESS_DURATION = 40000
const PROGRESS_INTERVAL = 100
const PROGRESS_STEP = 100 / (PROGRESS_DURATION / PROGRESS_INTERVAL)
let progressTimer: ReturnType<typeof setInterval> | null = null
let abortController: AbortController | null = null

const startProgress = () => {
  progress.value = 0
  progressTimer = setInterval(() => {
    progress.value = Math.min(progress.value + PROGRESS_STEP, 100)
  }, PROGRESS_INTERVAL)
}

const stopProgress = () => {
  if (progressTimer) {
    clearInterval(progressTimer)
    progressTimer = null
  }
}

/** 收到接口返回后，加速进度条在 2 秒内完成剩余进度 */
const FAST_DURATION = 2000
const FAST_INTERVAL = 50

const finishProgressFast = (): Promise<void> => {
  stopProgress()
  const remaining = 100 - progress.value
  if (remaining <= 0) return Promise.resolve()
  const fastStep = remaining / (FAST_DURATION / FAST_INTERVAL)
  return new Promise((resolve) => {
    progressTimer = setInterval(() => {
      progress.value = Math.min(progress.value + fastStep, 100)
      if (progress.value >= 100) {
        stopProgress()
        resolve()
      }
    }, FAST_INTERVAL)
  })
}

const handleSubmit = async () => {
  if (!appStore.satellite?.id) {
    ElMessage.warning('请先选择卫星')
    return
  }
  if (!pasteContent.value.trim()) {
    ElMessage.warning('请先粘贴内容')
    return
  }
  submitting.value = true
  thinking.value = true
  abortController = new AbortController()
  startProgress()
  let aiInfo: AiParseResult = {}
  try {
    const res = await paramReoirtApi.paramReportControllerExtParam(
      {
        satelliteId: appStore.satellite.id,
        reportDemo: pasteContent.value,
      },
      { signal: abortController.signal }
    )
    aiInfo = (res.data.info as any) ?? {}
  } catch (error) {
    if (abortController.signal.aborted) return
    console.error('paramReportControllerExtParam 请求失败:', error)
  }
  abortController = null
  submitting.value = false
  // 等进度条跑完再通知父组件，避免父组件立即关闭对话框
  await finishProgressFast()
  emit('submit', aiInfo)
}

const handleCancelThinking = () => {
  abortController?.abort()
  abortController = null
  thinking.value = false
  submitting.value = false
  stopProgress()
  emit('cancel')
}

/** 外部调用：结束思考状态（接口回调后调用） */
const finishThinking = (success: boolean, message?: string) => {
  thinking.value = false
  stopProgress()
  if (success) {
    ElMessage.success(message || 'AI 录入完成')
    pasteContent.value = ''
    dialogVisible.value = false
  } else {
    ElMessage.error(message || 'AI 录入失败，请重试')
  }
}

watch(
  () => props.visible,
  (val) => {
    dialogVisible.value = val
    if (val) {
      thinking.value = false
      stopProgress()
    }
  }
)
watch(dialogVisible, (val) => {
  emit('update:visible', val)
  if (!val) {
    pasteContent.value = ''
    thinking.value = false
    submitting.value = false
    stopProgress()
  }
})

defineExpose({ finishThinking })
</script>

<style scoped lang="scss">
.paste-area {
  .paste-header {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 10px;
    padding: 8px;
    background: linear-gradient(
      135deg,
      rgba(99, 102, 241, 0.05) 0%,
      rgba(139, 92, 246, 0.08) 50%,
      rgba(167, 139, 250, 0.05) 100%
    );
    border-radius: 8px;
    border: 1px solid rgba(139, 92, 246, 0.15);
  }

  .paste-icon-wrapper {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    flex-shrink: 0;
  }

  .icon-hex-border {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    z-index: 1;
  }

  .icon-hex-inner {
    position: relative;
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(
      135deg,
      rgba(99, 102, 241, 0.15),
      rgba(139, 92, 246, 0.25)
    );
    border: 1px solid rgba(139, 92, 246, 0.4);
    border-radius: 10px;
    animation: icon-container-breathe 3s ease-in-out infinite;
    transform: rotate(0deg);
    transition: all 0.3s ease;

    &::before {
      content: '';
      position: absolute;
      inset: -2px;
      border-radius: 12px;
      background: conic-gradient(
        from 0deg,
        transparent 0deg,
        rgba(139, 92, 246, 0.6) 60deg,
        transparent 120deg
      );
      z-index: -1;
      animation: icon-border-rotate 4s linear infinite;
      mask:
        linear-gradient(#fff 0 0) content-box,
        linear-gradient(#fff 0 0);
      mask-composite: exclude;
      padding: 1.5px;
    }
  }

  .paste-icon {
    color: #a78bfa;
    position: relative;
    z-index: 2;
  }

  .hex-glow {
    position: absolute;
    inset: -4px;
    border-radius: 14px;
    background: radial-gradient(
      circle,
      rgba(139, 92, 246, 0.25) 0%,
      transparent 60%
    );
    animation: hex-glow-pulse 2.5s ease-in-out infinite;
    z-index: 0;
  }

  .icon-data-stream {
    position: absolute;
    width: 3px;
    height: 3px;
    border-radius: 50%;
    background: #8b5cf6;
    box-shadow: 0 0 6px rgba(139, 92, 246, 0.8);

    &.s1 {
      top: 4px;
      right: -2px;
      animation: data-stream-move 2s ease-in-out infinite;
    }

    &.s2 {
      bottom: 6px;
      right: -4px;
      animation: data-stream-move 2s ease-in-out infinite 0.6s;
      background: #6366f1;
      box-shadow: 0 0 6px rgba(99, 102, 241, 0.8);
    }

    &.s3 {
      top: 50%;
      right: -6px;
      animation: data-stream-move 2s ease-in-out infinite 1.2s;
      background: #a78bfa;
      box-shadow: 0 0 6px rgba(167, 139, 250, 0.8);
    }
  }

  .paste-title-group {
    display: flex;
    flex-direction: column;
    gap: 2px;
    flex: 1;
  }

  .paste-title {
    font-size: 14px;
    font-weight: 600;
    color: var(--el-text-color-primary);
    background: linear-gradient(90deg, #6366f1 0%, #8b5cf6 50%, #a78bfa 100%);
    background-size: 200% 100%;
    -webkit-background-clip: text;
    background-clip: text;
    -webkit-text-fill-color: transparent;
    animation: title-shimmer 3s ease-in-out infinite;
  }

  .paste-subtitle {
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .paste-decoration {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
  }

  .deco-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #8b5cf6;
    animation: dot-blink-pulse 2s ease-in-out infinite;
  }

  .deco-line {
    width: 30px;
    height: 2px;
    background: linear-gradient(
      90deg,
      transparent 0%,
      #8b5cf6 50%,
      transparent 100%
    );
    border-radius: 1px;
  }

  .paste-input-wrapper {
    position: relative;
    border-radius: 8px;
    overflow: hidden;
    border: 1px solid rgba(139, 92, 246, 0.2);
    background: rgba(139, 92, 246, 0.02);
    transition: all 0.3s ease;

    &:focus-within {
      border-color: rgba(139, 92, 246, 0.4);
      box-shadow: 0 0 24px rgba(139, 92, 246, 0.08);

      .input-scan-line {
        opacity: 1;
      }

      .status-dot {
        background: #8b5cf6;
        box-shadow: 0 0 8px rgba(139, 92, 246, 0.8);
      }
    }

    :deep(.el-textarea__inner) {
      border: none;
      background: transparent;
      box-shadow: none;
      border-radius: 0;
      padding: 12px;
      font-size: 13px;
      line-height: 1.6;

      &:focus {
        box-shadow: none;
      }

      &::placeholder {
        color: var(--el-text-color-placeholder);
      }
    }

    .input-scan-line {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 1px;
      background: linear-gradient(
        90deg,
        transparent 0%,
        rgba(139, 92, 246, 0.6) 50%,
        transparent 100%
      );
      animation: input-scan 3s ease-in-out infinite;
      opacity: 0;
      transition: opacity 0.3s ease;
    }

    .input-status-bar {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      background: rgba(139, 92, 246, 0.03);
      border-top: 1px solid rgba(139, 92, 246, 0.08);
    }

    .status-dot {
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: var(--el-text-color-disabled);
      transition: all 0.3s ease;
    }

    .status-text {
      font-size: 11px;
      color: var(--el-text-color-secondary);
    }
  }
}

@keyframes input-scan {
  0% {
    top: 40px;
    opacity: 0;
  }
  10% {
    opacity: 0.8;
  }
  90% {
    opacity: 0.8;
  }
  100% {
    top: calc(100% - 28px);
    opacity: 0;
  }
}

@keyframes icon-container-breathe {
  0%,
  100% {
    transform: scale(1);
    box-shadow:
      0 0 8px rgba(139, 92, 246, 0.2),
      inset 0 0 8px rgba(139, 92, 246, 0.1);
  }
  50% {
    transform: scale(1.05);
    box-shadow:
      0 0 16px rgba(139, 92, 246, 0.4),
      inset 0 0 12px rgba(139, 92, 246, 0.2);
  }
}

@keyframes icon-border-rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@keyframes hex-glow-pulse {
  0%,
  100% {
    opacity: 0.5;
    transform: scale(1);
  }
  50% {
    opacity: 1;
    transform: scale(1.15);
  }
}

@keyframes data-stream-move {
  0%,
  100% {
    opacity: 0;
    transform: translateX(0);
  }
  20% {
    opacity: 1;
  }
  80% {
    opacity: 1;
  }
  50% {
    transform: translateX(8px);
  }
}

@keyframes title-shimmer {
  0% {
    background-position: 0% center;
  }
  50% {
    background-position: 100% center;
  }
  100% {
    background-position: 0% center;
  }
}

@keyframes dot-blink-pulse {
  0%,
  100% {
    opacity: 0.4;
    transform: scale(0.8);
  }
  50% {
    opacity: 1;
    transform: scale(1.2);
  }
}

// ===== 思考状态 - 炫酷动效 =====
.thinking-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 32px 0 24px;
}

.thinking-stage {
  position: relative;
  width: 200px;
  height: 200px;
  margin-bottom: 24px;
}

// --- 中心光球 ---
.glow-orb {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 2;

  .orb-inner {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: linear-gradient(135deg, #6366f1, #8b5cf6, #a78bfa);
    animation: orb-glow 2s ease-in-out infinite;
    box-shadow:
      0 0 20px rgba(99, 102, 241, 0.6),
      0 0 40px rgba(139, 92, 246, 0.4),
      0 0 60px rgba(167, 139, 250, 0.2);
  }

  .orb-ring {
    position: absolute;
    top: 50%;
    left: 50%;
    border-radius: 50%;
    border: 2px solid;
    animation: ring-spin linear infinite;

    &.r1 {
      width: 64px;
      height: 64px;
      border-color: rgba(99, 102, 241, 0.5) transparent;
      animation-duration: 4s;
    }
    &.r2 {
      width: 88px;
      height: 88px;
      border-color: transparent rgba(139, 92, 246, 0.4);
      animation-duration: 6s;
      animation-direction: reverse;
    }
    &.r3 {
      width: 112px;
      height: 112px;
      border-color: rgba(167, 139, 250, 0.3) transparent;
      animation-duration: 8s;
    }
  }
}

// --- 外环轨道粒子 ---
.orbit-outer {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 160px;
  height: 160px;
  transform: translate(-50%, -50%);
  animation: orbit-ring-spin 12s linear infinite;
  z-index: 1;

  .orbit-dot {
    position: absolute;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #8b5cf6;
    box-shadow: 0 0 8px rgba(139, 92, 246, 0.8);
    animation: dot-pulse 1.5s ease-in-out infinite;

    &.d1 {
      top: 0;
      left: 50%;
      transform: translate(-50%, -50%);
      animation-delay: 0s;
    }
    &.d2 {
      top: 25%;
      right: 0;
      transform: translate(50%, -50%);
      animation-delay: 0.25s;
      background: #6366f1;
    }
    &.d3 {
      bottom: 0;
      left: 50%;
      transform: translate(-50%, 50%);
      animation-delay: 0.5s;
    }
    &.d4 {
      top: 25%;
      left: 0;
      transform: translate(-50%, -50%);
      animation-delay: 0.75s;
      background: #a78bfa;
    }
    &.d5 {
      top: 50%;
      right: 0;
      transform: translate(50%, -25%);
      animation-delay: 1s;
    }
    &.d6 {
      top: 50%;
      left: 0;
      transform: translate(-50%, 25%);
      animation-delay: 1.25s;
      background: #6366f1;
    }
  }
}

// --- 内环轨道粒子 ---
.orbit-inner {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 100px;
  height: 100px;
  transform: translate(-50%, -50%);
  animation: orbit-ring-spin 6s linear infinite reverse;
  z-index: 1;

  .orbit-dot {
    position: absolute;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #6366f1;
    box-shadow: 0 0 12px rgba(99, 102, 241, 0.9);
    animation: dot-pulse 1s ease-in-out infinite;

    &.d1 {
      top: 0;
      left: 50%;
      transform: translate(-50%, -50%);
    }
    &.d2 {
      bottom: 0;
      left: 50%;
      transform: translate(-50%, 50%);
      animation-delay: 0.33s;
      background: #8b5cf6;
    }
    &.d3 {
      top: 50%;
      left: 0;
      transform: translate(-50%, -50%);
      animation-delay: 0.66s;
      background: #a78bfa;
    }
  }
}

// --- 扩散脉冲环 ---
.pulse-ring {
  position: absolute;
  top: 50%;
  left: 50%;
  border-radius: 50%;
  border: 1.5px solid rgba(99, 102, 241, 0.4);
  transform: translate(-50%, -50%);
  animation: pulse-expand 3s ease-out infinite;
  z-index: 0;

  &.p1 {
    animation-delay: 0s;
  }
  &.p2 {
    animation-delay: 1s;
  }
  &.p3 {
    animation-delay: 2s;
  }
}

// --- 数据流光点 ---
.stream-dot {
  position: absolute;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: #a78bfa;
  z-index: 1;

  &.s1 {
    top: 20%;
    left: 10%;
    animation: stream-float 2.5s ease-in-out infinite;
  }
  &.s2 {
    top: 60%;
    right: 15%;
    animation: stream-float 2s ease-in-out infinite 0.3s;
    background: #6366f1;
  }
  &.s3 {
    bottom: 15%;
    left: 30%;
    animation: stream-float 3s ease-in-out infinite 0.6s;
  }
  &.s4 {
    top: 10%;
    right: 40%;
    animation: stream-float 2.2s ease-in-out infinite 0.9s;
    background: #8b5cf6;
  }
  &.s5 {
    bottom: 30%;
    right: 10%;
    animation: stream-float 2.8s ease-in-out infinite 1.2s;
  }
}

// --- 扫描线 ---
.scan-line {
  position: absolute;
  top: 50%;
  left: 0;
  width: 100%;
  height: 1px;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(99, 102, 241, 0.6),
    transparent
  );
  animation: scan-sweep 2.5s ease-in-out infinite;
  z-index: 3;
}

// --- 文字动效 ---
.thinking-text {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 12px;
  display: flex;
  align-items: baseline;
}

.text-shimmer {
  background: linear-gradient(
    90deg,
    var(--el-text-color-primary) 0%,
    #6366f1 25%,
    #8b5cf6 50%,
    #6366f1 75%,
    var(--el-text-color-primary) 100%
  );
  background-size: 200% 100%;
  animation: shimmer-text 3s linear infinite;
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.typing-dots {
  display: inline-flex;
  margin-left: 2px;

  span {
    animation: dot-blink 1.4s infinite;
    &:nth-child(2) {
      animation-delay: 0.2s;
    }
    &:nth-child(3) {
      animation-delay: 0.4s;
    }
  }
}

// --- 进度条 ---
.thinking-progress {
  width: 280px;
  margin-top: 4px;
  display: flex;
  align-items: center;
  gap: 10px;

  .progress-bar {
    flex: 1;
    height: 6px;
    border-radius: 3px;
    background: var(--el-fill-color-light);
    overflow: hidden;
  }

  .progress-fill {
    height: 100%;
    border-radius: 3px;
    background: linear-gradient(135deg, #6366f1, #8b5cf6, #a78bfa);
    transition: width 100ms linear;
  }

  .progress-text {
    font-size: 13px;
    font-weight: 600;
    color: #8b5cf6;
    min-width: 36px;
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
}

// ===== 科幻按钮（统一风格） =====
.sci-fi-action-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: none;
  background: transparent;
  cursor: pointer;
  outline: none;
  min-width: 120px;
  height: 36px;

  .sab-border-left,
  .sab-border-right {
    position: absolute;
    top: 0;
    width: 50%;
    height: 100%;
    border: 1px solid rgba(139, 92, 246, 0.4);
    transition: all 0.3s ease;
  }

  .sab-border-left {
    left: 0;
    border-right: none;
    clip-path: polygon(0 0, 100% 0, calc(100% - 8px) 100%, 0 100%);
  }

  .sab-border-right {
    right: 0;
    border-left: none;
    clip-path: polygon(8px 0, 100% 0, 100% 100%, 0 100%);
  }

  .sab-inner {
    position: relative;
    z-index: 1;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 20px;
    color: rgba(139, 92, 246, 0.8);
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 1px;
    text-transform: uppercase;
    transition: all 0.3s ease;
  }

  .sab-icon {
    transition: transform 0.3s ease;
  }

  .sab-glitch {
    position: absolute;
    inset: 0;
    background: linear-gradient(
      90deg,
      transparent 0%,
      rgba(139, 92, 246, 0.1) 50%,
      transparent 100%
    );
    opacity: 0;
    transition: opacity 0.3s ease;
  }

  &:hover {
    .sab-border-left,
    .sab-border-right {
      border-color: rgba(139, 92, 246, 0.8);
      background: rgba(139, 92, 246, 0.05);
    }

    .sab-inner {
      color: rgba(167, 139, 250, 1);
    }

    .sab-icon {
      transform: rotate(90deg);
    }

    .sab-glitch {
      opacity: 1;
      animation: sab-glitch-scan 1.5s linear infinite;
    }

    .sab-text {
      animation: sab-text-flicker 2s infinite;
    }
  }

  &:active {
    .sab-border-left,
    .sab-border-right {
      border-color: rgba(167, 139, 250, 1);
      background: rgba(139, 92, 246, 0.15);
    }

    .sab-inner {
      color: #a78bfa;
    }
  }

  // --- Primary 变体 ---
  &.primary {
    .sab-border-left,
    .sab-border-right {
      border-color: rgba(139, 92, 246, 0.6);
      background: rgba(139, 92, 246, 0.06);
    }

    .sab-inner {
      color: #a78bfa;
      text-shadow: 0 0 8px rgba(139, 92, 246, 0.4);
    }

    &:hover {
      .sab-border-left,
      .sab-border-right {
        border-color: rgba(167, 139, 250, 0.9);
        background: rgba(139, 92, 246, 0.12);
        box-shadow:
          0 0 16px rgba(139, 92, 246, 0.15),
          inset 0 0 8px rgba(139, 92, 246, 0.05);
      }

      .sab-inner {
        color: #c4b5fd;
        text-shadow: 0 0 12px rgba(139, 92, 246, 0.6);
      }

      .sab-icon {
        transform: translateX(2px);
      }
    }

    &:active {
      .sab-border-left,
      .sab-border-right {
        background: rgba(139, 92, 246, 0.2);
      }
    }

    &.disabled,
    &:disabled {
      cursor: not-allowed;
      pointer-events: none;

      .sab-border-left,
      .sab-border-right {
        border-color: rgba(139, 92, 246, 0.15);
        background: transparent;
      }

      .sab-inner {
        color: var(--el-text-color-disabled);
        text-shadow: none;
      }
    }
  }

  // --- Danger 变体 ---
  &.danger {
    .sab-border-left,
    .sab-border-right {
      border-color: rgba(239, 68, 68, 0.4);
    }

    .sab-inner {
      color: rgba(248, 113, 113, 0.8);
    }

    &:hover {
      .sab-border-left,
      .sab-border-right {
        border-color: rgba(239, 68, 68, 0.7);
        background: rgba(239, 68, 68, 0.06);
      }

      .sab-inner {
        color: rgba(252, 165, 165, 1);
      }

      .sab-icon {
        transform: scale(1.2);
      }

      .sab-glitch {
        background: linear-gradient(
          90deg,
          transparent 0%,
          rgba(239, 68, 68, 0.08) 50%,
          transparent 100%
        );
      }
    }

    &:active {
      .sab-border-left,
      .sab-border-right {
        border-color: rgba(252, 165, 165, 0.9);
        background: rgba(239, 68, 68, 0.12);
      }

      .sab-inner {
        color: #fca5a5;
      }
    }
  }
}

.sab-loading-spin {
  animation: sab-spin 1s linear infinite;
}

@keyframes sab-glitch-scan {
  0% {
    background-position: -100% 0;
  }
  100% {
    background-position: 200% 0;
  }
}

@keyframes sab-text-flicker {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.7;
  }
}

@keyframes sab-spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

// ===== 关键帧动画 =====
@keyframes orb-glow {
  0%,
  100% {
    transform: scale(1);
    box-shadow:
      0 0 20px rgba(99, 102, 241, 0.6),
      0 0 40px rgba(139, 92, 246, 0.4),
      0 0 60px rgba(167, 139, 250, 0.2);
  }
  50% {
    transform: scale(1.3);
    box-shadow:
      0 0 30px rgba(99, 102, 241, 0.8),
      0 0 60px rgba(139, 92, 246, 0.6),
      0 0 90px rgba(167, 139, 250, 0.4);
  }
}

@keyframes orbit-ring-spin {
  0% {
    transform: translate(-50%, -50%) rotate(0deg);
  }
  100% {
    transform: translate(-50%, -50%) rotate(360deg);
  }
}

@keyframes dot-pulse {
  0%,
  100% {
    transform: scale(1);
    opacity: 0.6;
  }
  50% {
    transform: scale(1.8);
    opacity: 1;
  }
}

@keyframes pulse-expand {
  0% {
    width: 30px;
    height: 30px;
    opacity: 0.8;
    border-color: rgba(99, 102, 241, 0.6);
  }
  100% {
    width: 200px;
    height: 200px;
    opacity: 0;
    border-color: rgba(167, 139, 250, 0);
  }
}

@keyframes stream-float {
  0% {
    transform: translateY(0) scale(1);
    opacity: 0.3;
  }
  25% {
    transform: translateY(-8px) scale(1.5);
    opacity: 0.8;
  }
  50% {
    transform: translateY(4px) scale(0.8);
    opacity: 0.5;
  }
  75% {
    transform: translateY(-4px) scale(1.2);
    opacity: 0.7;
  }
  100% {
    transform: translateY(0) scale(1);
    opacity: 0.3;
  }
}

@keyframes scan-sweep {
  0% {
    top: 10%;
    opacity: 0;
  }
  10% {
    opacity: 1;
  }
  90% {
    opacity: 1;
  }
  100% {
    top: 90%;
    opacity: 0;
  }
}

@keyframes shimmer-text {
  0% {
    background-position: 200% center;
  }
  100% {
    background-position: 0% center;
  }
}

@keyframes dot-blink {
  0%,
  20% {
    opacity: 0;
  }
  50% {
    opacity: 1;
  }
  80%,
  100% {
    opacity: 0;
  }
}
</style>
