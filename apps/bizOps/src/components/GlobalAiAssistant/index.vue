<template>
  <div
    v-if="assistantBaseUrl"
    class="global-ai-assistant"
    :style="wrapperStyle"
  >
    <Transition name="ai-panel">
      <div
        v-if="expanded"
        class="global-ai-assistant__panel"
        :class="{ 'is-below': panelBelow, 'is-left': panelLeft }"
      >
        <div class="global-ai-assistant__header">
          <span class="global-ai-assistant__title">经管助手</span>
          <button
            type="button"
            class="global-ai-assistant__close"
            aria-label="关闭经管助手"
            @click="expanded = false"
          >
            <el-icon :size="18"><Close /></el-icon>
          </button>
        </div>
        <iframe
          v-if="iframeSrc"
          class="global-ai-assistant__frame"
          :src="iframeSrc"
          title="经管助手"
          allow="microphone; clipboard-write"
        />
        <div v-else class="global-ai-assistant__empty">登录后可使用经管助手</div>
      </div>
    </Transition>

    <button
      v-show="!expanded"
      type="button"
      class="global-ai-assistant__fab"
      :class="{ 'is-dragging': dragging }"
      aria-label="打开经管助手，按住可拖动位置"
      title="点击打开 · 按住拖动"
      @pointerdown="onPointerDown"
      @click="onFabClick"
    >
      <el-icon :size="28"><ChatDotRound /></el-icon>
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { ChatDotRound, Close } from '@element-plus/icons-vue'

import { getToken } from '@monorepo/auth'

const FAB_SIZE = 56
const MARGIN = 16
const DRAG_THRESHOLD = 6
const STORAGE_KEY = 'bizOps.globalAiAssistant.fabPosition'

const expanded = ref(false)
const dragging = ref(false)
const panelBelow = ref(false)
const panelLeft = ref(false)

/** FAB 左上角坐标 */
const pos = ref({ x: 0, y: 0 })

const dragState = {
  active: false,
  moved: false,
  pointerId: -1,
  startX: 0,
  startY: 0,
  originX: 0,
  originY: 0,
}

const assistantBaseUrl = computed(
  () => import.meta.env.VITE_AI_ASSISTANT_BIZ_OPS_URL?.trim() || ''
)

const iframeSrc = computed(() => {
  const base = assistantBaseUrl.value
  if (!base) return ''

  const token = getToken()
  if (!token) return ''

  if (/[?&]token=$/i.test(base)) {
    return `${base}${encodeURIComponent(token)}`
  }
  if (/[?&]token=/i.test(base)) {
    return base.replace(/([?&]token=)[^&]*/i, `$1${encodeURIComponent(token)}`)
  }

  const joiner = base.includes('?') ? '&' : '?'
  return `${base}${joiner}token=${encodeURIComponent(token)}`
})

const wrapperStyle = computed(() => ({
  left: `${pos.value.x}px`,
  top: `${pos.value.y}px`,
}))

const clampPosition = (x: number, y: number) => {
  const maxX = Math.max(MARGIN, window.innerWidth - FAB_SIZE - MARGIN)
  const maxY = Math.max(MARGIN, window.innerHeight - FAB_SIZE - MARGIN)
  return {
    x: Math.min(Math.max(MARGIN, x), maxX),
    y: Math.min(Math.max(MARGIN, y), maxY),
  }
}

const defaultPosition = () =>
  clampPosition(
    window.innerWidth - FAB_SIZE - 24,
    window.innerHeight - FAB_SIZE - 24
  )

const loadPosition = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as { x?: number; y?: number }
      if (typeof parsed.x === 'number' && typeof parsed.y === 'number') {
        pos.value = clampPosition(parsed.x, parsed.y)
        return
      }
    }
  } catch {
    // ignore
  }
  pos.value = defaultPosition()
}

const savePosition = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(pos.value))
  } catch {
    // ignore
  }
}

const updatePanelPlacement = () => {
  // 上方空间不足时，面板改到按钮下方；左侧空间不足时改为向右展开
  panelBelow.value = pos.value.y < 360
  panelLeft.value = pos.value.x < 360
}

const onPointerDown = (e: PointerEvent) => {
  if (e.button !== 0) return
  const target = e.currentTarget as HTMLElement
  dragState.active = true
  dragState.moved = false
  dragState.pointerId = e.pointerId
  dragState.startX = e.clientX
  dragState.startY = e.clientY
  dragState.originX = pos.value.x
  dragState.originY = pos.value.y
  target.setPointerCapture?.(e.pointerId)
  window.addEventListener('pointermove', onPointerMove)
  window.addEventListener('pointerup', onPointerUp)
  window.addEventListener('pointercancel', onPointerUp)
}

const onPointerMove = (e: PointerEvent) => {
  if (!dragState.active || e.pointerId !== dragState.pointerId) return
  const dx = e.clientX - dragState.startX
  const dy = e.clientY - dragState.startY
  if (!dragState.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return
  dragState.moved = true
  dragging.value = true
  pos.value = clampPosition(dragState.originX + dx, dragState.originY + dy)
  updatePanelPlacement()
}

const onPointerUp = (e: PointerEvent) => {
  if (!dragState.active || e.pointerId !== dragState.pointerId) return
  dragState.active = false
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerup', onPointerUp)
  window.removeEventListener('pointercancel', onPointerUp)
  if (dragState.moved) {
    savePosition()
  }
  // 下一帧再清 dragging，避免同一次手势触发 click 打开
  requestAnimationFrame(() => {
    dragging.value = false
  })
}

const onFabClick = (e: MouseEvent) => {
  if (dragState.moved || dragging.value) {
    e.preventDefault()
    e.stopPropagation()
    dragState.moved = false
    return
  }
  expanded.value = true
  updatePanelPlacement()
}

const onResize = () => {
  pos.value = clampPosition(pos.value.x, pos.value.y)
  updatePanelPlacement()
}

watch(expanded, (val) => {
  if (val) updatePanelPlacement()
})

onMounted(() => {
  loadPosition()
  updatePanelPlacement()
  window.addEventListener('resize', onResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerup', onPointerUp)
  window.removeEventListener('pointercancel', onPointerUp)
})
</script>

<style lang="scss" scoped>
.global-ai-assistant {
  position: fixed;
  z-index: 4000;
  width: 56px;
  height: 56px;
  pointer-events: none;
}

.global-ai-assistant__fab,
.global-ai-assistant__panel,
.global-ai-assistant__close {
  pointer-events: auto;
}

.global-ai-assistant__fab {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  border: none;
  border-radius: 50%;
  color: #fff;
  background: var(--el-color-primary);
  box-shadow: 0 6px 18px rgb(0 0 0 / 18%);
  cursor: grab;
  touch-action: none;
  user-select: none;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 22px rgb(0 0 0 / 22%);
  }

  &.is-dragging {
    cursor: grabbing;
    transform: scale(1.04);
    box-shadow: 0 10px 28px rgb(0 0 0 / 28%);
    transition: none;
  }
}

.global-ai-assistant__panel {
  position: absolute;
  right: 0;
  bottom: calc(100% + 12px);
  display: flex;
  flex-direction: column;
  width: min(420px, calc(100vw - 32px));
  height: min(640px, calc(100vh - 48px));
  overflow: hidden;
  border-radius: 12px;
  background: var(--el-bg-color, #fff);
  box-shadow: 0 12px 36px rgb(0 0 0 / 18%);

  &.is-below {
    top: calc(100% + 12px);
    bottom: auto;
  }

  &.is-left {
    right: auto;
    left: 0;
  }
}

.global-ai-assistant__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 48px;
  padding: 0 12px 0 16px;
  border-bottom: 1px solid var(--el-border-color-lighter, #ebeef5);
}

.global-ai-assistant__title {
  font-size: 15px;
  font-weight: 600;
  color: var(--el-text-color-primary, #303133);
}

.global-ai-assistant__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 6px;
  color: var(--el-text-color-regular, #606266);
  background: transparent;
  cursor: pointer;

  &:hover {
    background: var(--el-fill-color-light, #f5f7fa);
  }
}

.global-ai-assistant__frame {
  flex: 1;
  width: 100%;
  border: 0;
  background: var(--el-bg-color, #fff);
}

.global-ai-assistant__empty {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  padding: 24px;
  color: var(--el-text-color-secondary, #909399);
  font-size: 14px;
}

.ai-panel-enter-active,
.ai-panel-leave-active {
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}

.ai-panel-enter-from,
.ai-panel-leave-to {
  opacity: 0;
  transform: translateY(12px) scale(0.98);
}
</style>
