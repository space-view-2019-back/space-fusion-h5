<template>
  <Transition name="fov-panel">
    <div
      v-if="visible"
      ref="panelRef"
      class="fov-attitude-panel"
      tabindex="0"
      @keydown="onKeydown"
    >
      <!-- 头部：卫星名（display 体）+ 回中 / 关闭 -->
      <header class="fap-head">
        <div class="fap-head__name">
          <span class="fap-head__cn">{{ satName }}</span>
          <span class="fap-head__en">SENSOR ATTITUDE</span>
        </div>
        <div class="fap-head__ops">
          <button class="fap-btn" type="button" @click="resetAtt">回中</button>
          <button class="fap-btn" type="button" @click="close">关闭</button>
        </div>
      </header>

      <!-- 侧摆轴 -->
      <section class="fap-axis">
        <div class="fap-axis__cap">
          <span class="fap-axis__label">
            侧摆
            <i>YAW</i>
          </span>
          <span class="fap-axis__range">±{{ limits?.maxYaw ?? '--' }}°</span>
        </div>
        <div class="fap-axis__row">
          <div
            ref="yawTrackRef"
            class="fap-slider"
            @pointerdown="onSliderDown($event, 'yaw')"
            @pointermove="onSliderMove($event, 'yaw')"
            @pointerup="onSliderUp"
            @pointercancel="onSliderUp"
          >
            <div class="fap-slider__track"></div>
            <span
              v-for="t in yawTicks"
              :key="t"
              class="fap-slider__tick"
              :style="{ left: `${posPercent(t, limits?.maxYaw)}%` }"
            ></span>
            <div class="fap-slider__zero"></div>
            <div
              class="fap-slider__fill"
              :style="fillStyle(yaw, limits?.maxYaw)"
            ></div>
            <div
              class="fap-slider__thumb"
              :class="{ 'is-active': dragging === 'yaw' }"
              :style="{ left: `${posPercent(yaw, limits?.maxYaw)}%` }"
            ></div>
          </div>
          <span class="fap-axis__value">{{ fmt(yaw) }}</span>
        </div>
      </section>

      <!-- 俯仰轴 -->
      <section class="fap-axis">
        <div class="fap-axis__cap">
          <span class="fap-axis__label">
            俯仰
            <i>PITCH</i>
          </span>
          <span class="fap-axis__range">±{{ limits?.maxPitch ?? '--' }}°</span>
        </div>
        <div class="fap-axis__row">
          <div
            ref="pitchTrackRef"
            class="fap-slider"
            @pointerdown="onSliderDown($event, 'pitch')"
            @pointermove="onSliderMove($event, 'pitch')"
            @pointerup="onSliderUp"
            @pointercancel="onSliderUp"
          >
            <div class="fap-slider__track"></div>
            <span
              v-for="t in pitchTicks"
              :key="t"
              class="fap-slider__tick"
              :style="{ left: `${posPercent(t, limits?.maxPitch)}%` }"
            ></span>
            <div class="fap-slider__zero"></div>
            <div
              class="fap-slider__fill"
              :style="fillStyle(pitch, limits?.maxPitch)"
            ></div>
            <div
              class="fap-slider__thumb"
              :class="{ 'is-active': dragging === 'pitch' }"
              :style="{ left: `${posPercent(pitch, limits?.maxPitch)}%` }"
            ></div>
          </div>
          <span class="fap-axis__value">{{ fmt(pitch) }}</span>
        </div>
      </section>

      <!-- 双轴姿态仪（风格 2 惊喜点：仪表化指向映射）+ 键位提示 -->
      <div class="fap-dial-wrap">
        <div class="fap-dial">
          <div class="fap-dial__cross fap-dial__cross--h"></div>
          <div class="fap-dial__cross fap-dial__cross--v"></div>
          <div
            class="fap-dial__dot"
            :class="{ 'is-zero': isZero }"
            :style="dialStyle"
          ></div>
        </div>
        <p class="fap-hint">
          ←→ 侧摆 · ↑↓ 俯仰
          <br />
          Shift 精调 · Home 回中 · Esc 关闭
        </p>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'

import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { useMonitorCenterStore } from '@/store/modules/monitorCenter'
import eventbus from '@/utils/eventbus'

/**
 * 卫星视场姿态控制台（FOV 侧摆 / 俯仰，spec §7/§8）
 *
 * 交互模型：3D 点击聚焦星 → 面板入场（恰单选自动聚焦）；滑杆 / 键盘
 * 写 monitorCenterStore.satFovAttitude → useTleSatellites tick 直读 →
 * satFov 光轴刚体偏转（连续更新零 eventbus 事件）。
 *
 * 风格 2 × NEBULA HUD：切角面板 + L 形角标（hud-mixins）、自绘滑杆
 * （弃 el-slider 模板味）、极端字重对比（display 体大读数 vs 9px mono
 * 题注）、8pt 网格、transform/opacity-only 动效、reduced-motion 由
 * #big-screen 全局守护接管。
 */
const props = defineProps<{
  /** 姿态滑杆量程（useTleSatellites.getFovLimits） */
  getFovLimits: (id: string) => { maxYaw: number; maxPitch: number } | null
  /** 该星是否渲染了视场（无 FOV 星聚焦仅高亮，不弹面板） */
  hasFov: (id: string) => boolean
}>()

const monitorCenterStore = useMonitorCenterStore()
const appStore = useAppStore()

const panelRef = ref<HTMLElement | null>(null)
const yawTrackRef = ref<HTMLElement | null>(null)
const pitchTrackRef = ref<HTMLElement | null>(null)

const visible = ref(false)
const limits = ref<{ maxYaw: number; maxPitch: number } | null>(null)
/** 当前轴姿态角（度）：store 为唯一事实源，本值仅视图镜像 */
const yaw = ref(0)
const pitch = ref(0)
/** 拖拽中的轴（滑杆辉光反馈）；null = 未拖拽 */
const dragging = ref<'yaw' | 'pitch' | null>(null)

const focusedId = computed(() => monitorCenterStore.focusedSatelliteId)
const satName = computed(() => {
  const id = focusedId.value
  if (!id) return ''
  return appStore.satelliteIdNameMap?.[id]?.cnName || id
})
const isZero = computed(() => yaw.value === 0 && pitch.value === 0)

/** 刻度序列：每 5° 一道（量程不足 5° 时仅端点 + 零点） */
const buildTicks = (max?: number): number[] => {
  if (!max) return []
  const arr: number[] = []
  const step = max >= 5 ? 5 : max
  for (let v = -max; v <= max + 1e-6; v += step) {
    arr.push(Math.round(v * 10) / 10)
  }
  return arr
}
const yawTicks = computed(() => buildTicks(limits.value?.maxYaw))
const pitchTicks = computed(() => buildTicks(limits.value?.maxPitch))

/** 值 → 滑杆百分比位置（中心 = 50%） */
const posPercent = (v: number, max?: number): number => {
  if (!max) return 50
  return 50 + (Math.min(Math.max(v, -max), max) / max) * 50
}

/** 中心→拇指的填充段（方向随符号翻转，青→透明渐变） */
const fillStyle = (v: number, max?: number) => {
  const pos = posPercent(v, max)
  const left = Math.min(50, pos)
  const width = Math.abs(pos - 50)
  const grad =
    v >= 0
      ? 'linear-gradient(90deg, rgba(0, 229, 255, 0.12), rgba(0, 229, 255, 0.85))'
      : 'linear-gradient(270deg, rgba(0, 229, 255, 0.12), rgba(0, 229, 255, 0.85))'
  return { left: `${left}%`, width: `${width}%`, background: grad }
}

/** 姿态仪辉光点：yaw/maxYaw → x，pitch+/− → 上（前视向上，仪表直觉） */
const dialStyle = computed(() => {
  const l = limits.value
  if (!l) return {}
  const dx = (yaw.value / l.maxYaw) * 26
  const dy = -(pitch.value / l.maxPitch) * 26
  return { transform: `translate(${dx}px, ${dy}px)` }
})

/** 读数格式：显式符号 + 一位小数（tabular-nums 对齐） */
const fmt = (v: number): string => `${v >= 0 ? '+' : ''}${v.toFixed(1)}°`

/** 写回 store（唯一事实源；tick 直读驱动棱锥） */
const syncStore = () => {
  const id = focusedId.value
  if (!id) return
  monitorCenterStore.setSatFovAttitude(id, yaw.value, pitch.value)
}

const clampRound = (v: number, max: number): number =>
  Math.round(Math.min(Math.max(v, -max), max) * 10) / 10

const setYaw = (v: number) => {
  if (!limits.value) return
  yaw.value = clampRound(v, limits.value.maxYaw)
  syncStore()
}
const setPitch = (v: number) => {
  if (!limits.value) return
  pitch.value = clampRound(v, limits.value.maxPitch)
  syncStore()
}

/** 回中：姿态归零保留条目（spec §5.1 reset 语义） */
const resetAtt = () => {
  const id = focusedId.value
  if (!id) return
  yaw.value = 0
  pitch.value = 0
  monitorCenterStore.resetSatFovAttitude(id)
}

/** 关闭：清除聚焦（面板与高亮环随之退场；姿态条目保留） */
const close = () => {
  monitorCenterStore.setFocusedSatellite(null)
}

/**
 * 键盘微调（spec §7.3）：方向键 0.5°，Shift 精调 0.1°，
 * Home 回中，Esc 关闭；面板失焦后自然失效（无全局热键）
 */
const onKeydown = (e: KeyboardEvent) => {
  const step = e.shiftKey ? 0.1 : 0.5
  let handled = true
  switch (e.key) {
    case 'ArrowLeft':
      setYaw(yaw.value - step)
      break
    case 'ArrowRight':
      setYaw(yaw.value + step)
      break
    case 'ArrowUp':
      setPitch(pitch.value + step)
      break
    case 'ArrowDown':
      setPitch(pitch.value - step)
      break
    case 'Home':
      resetAtt()
      break
    case 'Escape':
      close()
      break
    default:
      handled = false
  }
  if (handled) e.preventDefault()
}

/**
 * 滑杆拖拽（pointer capture；touch-action:none 禁滚动竞争）：
 * 位置 → 值（0.1° 步进），|v| < 0.25° 吸附归零（中心卡位手感）
 */
const valueFromPointer = (e: PointerEvent, el: HTMLElement, max: number) => {
  const rect = el.getBoundingClientRect()
  const ratio = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1)
  let v = (ratio * 2 - 1) * max
  v = Math.round(v * 10) / 10
  if (Math.abs(v) < 0.25) v = 0
  return v
}
const onSliderDown = (e: PointerEvent, axisKey: 'yaw' | 'pitch') => {
  const el = axisKey === 'yaw' ? yawTrackRef.value : pitchTrackRef.value
  if (!el || !limits.value) return
  dragging.value = axisKey
  el.setPointerCapture(e.pointerId)
  onSliderMove(e, axisKey)
}
const onSliderMove = (e: PointerEvent, axisKey: 'yaw' | 'pitch') => {
  if (dragging.value !== axisKey || !limits.value) return
  const el = axisKey === 'yaw' ? yawTrackRef.value : pitchTrackRef.value
  if (!el) return
  const max = axisKey === 'yaw' ? limits.value.maxYaw : limits.value.maxPitch
  const v = valueFromPointer(e, el, max)
  if (axisKey === 'yaw') setYaw(v)
  else setPitch(v)
}
const onSliderUp = () => {
  dragging.value = null
}

/**
 * 显隐复检：聚焦星变化 / TLE 渲染物重建完成（tleRenderablesChange）
 * 双触发——覆盖"先聚焦后加载完成"与"整点重建"时序
 */
const refresh = () => {
  const id = focusedId.value
  if (id && props.hasFov(id)) {
    limits.value = props.getFovLimits(id)
    const att = monitorCenterStore.satFovAttitudes[id]
    yaw.value = att?.yaw ?? 0
    pitch.value = att?.pitch ?? 0
    visible.value = true
    nextTick(() => panelRef.value?.focus())
  } else {
    visible.value = false
  }
}

watch(focusedId, refresh)
onMounted(() => {
  eventbus.$on('tleRenderablesChange', refresh)
  refresh()
})
onBeforeUnmount(() => {
  eventbus.$off('tleRenderablesChange')
})
</script>

<style lang="scss" scoped>
@use '../styles/hud-mixins' as m;

/* 姿态控制台：切角面板 + L 形角标（与 Right.vue 同构造逻辑）；
 * 定位与 cesium-btns 同规则（右栏可见 426px / 收展态 20px） */
.fov-attitude-panel {
  position: absolute;
  top: 148px;
  right: 426px;
  width: 248px;
  padding: 16px;
  z-index: 4;
  font-family: var(--hud-font-body);
  color: var(--hud-text-hi);
  outline: none;
  @include m.hud-panel(12px, none);
  @include m.hud-corners(var(--hud-line-strong), 12px);
  transition: right var(--hud-dur-slow) var(--hud-ease);
}

/* 收展态（Right.vue 隐藏）：同 cesium-btns 归位 20px */
.viewer-container-full .fov-attitude-panel {
  right: 20px;
}

/* 入场/离场：hud-in 关键帧（一次性，transform/opacity only） */
.fov-panel-enter-active {
  animation: hud-in var(--hud-dur-slow) var(--hud-ease) both;
}
.fov-panel-leave-active {
  animation: hud-in var(--hud-dur) var(--hud-ease) both reverse;
}

.fap-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 16px;

  .fap-head__cn {
    display: block;
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 2px;
    line-height: 18px;
    color: var(--hud-text-hi);
  }

  .fap-head__en {
    display: block;
    margin-top: 3px;
    font-family: var(--hud-font-mono);
    font-size: 9px;
    letter-spacing: 1.5px;
    color: var(--hud-text-low);
  }

  .fap-head__ops {
    display: flex;
    gap: 8px;
  }
}

.fap-btn {
  padding: 3px 8px;
  font-family: var(--hud-font-mono);
  font-size: 10px;
  letter-spacing: 1px;
  color: var(--hud-text-mid);
  background: transparent;
  border: 1px solid var(--hud-line);
  cursor: pointer;
  transition:
    color var(--hud-dur) var(--hud-ease),
    border-color var(--hud-dur) var(--hud-ease);

  &:hover {
    color: var(--hud-text-hi);
    border-color: var(--hud-line-strong);
  }
}

.fap-axis {
  margin-bottom: 16px;

  .fap-axis__cap {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    margin-bottom: 8px;
  }

  /* 轴标签：中文粗体 + mono 小写英文（极端字重对比的"轻"端） */
  .fap-axis__label {
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 2px;
    color: var(--hud-text-hi);

    i {
      margin-left: 6px;
      font-family: var(--hud-font-mono);
      font-style: normal;
      font-size: 9px;
      letter-spacing: 1.5px;
      color: var(--hud-text-low);
    }
  }

  .fap-axis__range {
    font-family: var(--hud-font-mono);
    font-size: 9px;
    letter-spacing: 1px;
    color: var(--hud-text-low);
  }

  .fap-axis__row {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  /* 读数：display 体大字重（极端对比的"重"端），静态辉光一次绘制 */
  .fap-axis__value {
    flex: none;
    min-width: 62px;
    text-align: right;
    font-family: var(--hud-font-display);
    font-size: 20px;
    font-weight: 700;
    letter-spacing: 1px;
    font-variant-numeric: tabular-nums;
    color: var(--hud-text-hi);
    text-shadow: 0 0 14px rgba(0, 229, 255, 0.45);
  }
}

/* 自绘滑杆（反模板味：中心零点卡位 + 菱形拇指呼应 timeline 指针母题） */
.fap-slider {
  position: relative;
  flex: 1;
  height: 24px;
  cursor: pointer;
  touch-action: none;

  .fap-slider__track {
    position: absolute;
    left: 0;
    right: 0;
    top: 50%;
    height: 2px;
    transform: translateY(-50%);
    background: var(--hud-line);
  }

  .fap-slider__tick {
    position: absolute;
    top: 50%;
    width: 1px;
    height: 6px;
    transform: translate(-50%, -50%);
    background: var(--hud-text-low);
    opacity: 0.55;
    pointer-events: none;
  }

  /* 中心零点凹口（卡位锚点） */
  .fap-slider__zero {
    position: absolute;
    left: 50%;
    top: 50%;
    width: 2px;
    height: 12px;
    transform: translate(-50%, -50%);
    background: var(--hud-line-strong);
    pointer-events: none;
  }

  .fap-slider__fill {
    position: absolute;
    top: 50%;
    height: 2px;
    transform: translateY(-50%);
    pointer-events: none;
  }

  .fap-slider__thumb {
    position: absolute;
    top: 50%;
    width: 10px;
    height: 10px;
    transform: translate(-50%, -50%) rotate(45deg);
    background: var(--hud-cyan);
    box-shadow: 0 0 6px rgba(0, 229, 255, 0.55);
    transition: box-shadow var(--hud-dur) var(--hud-ease);
    pointer-events: none;

    &.is-active {
      box-shadow: 0 0 12px rgba(0, 229, 255, 0.95);
    }
  }
}

/* 双轴姿态仪 + 键位提示 */
.fap-dial-wrap {
  display: flex;
  align-items: center;
  gap: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--hud-line);
}

.fap-dial {
  position: relative;
  flex: none;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: var(--hud-surface-3);
  border: 1px solid var(--hud-line);
  box-shadow: var(--hud-inset-glow);

  .fap-dial__cross {
    position: absolute;
    background: var(--hud-line);
    pointer-events: none;

    &--h {
      left: 6px;
      right: 6px;
      top: 50%;
      height: 1px;
    }

    &--v {
      top: 6px;
      bottom: 6px;
      left: 50%;
      width: 1px;
    }
  }

  /* 指向映射点：transform-only 联动（连续滑杆输入零回流） */
  .fap-dial__dot {
    position: absolute;
    left: 50%;
    top: 50%;
    width: 6px;
    height: 6px;
    margin: -3px 0 0 -3px;
    border-radius: 50%;
    background: var(--hud-cyan);
    box-shadow: 0 0 8px rgba(0, 229, 255, 0.9);
    transition:
      transform 0.1s linear,
      opacity var(--hud-dur) var(--hud-ease);

    &.is-zero {
      opacity: 0.5;
      box-shadow: 0 0 4px rgba(0, 229, 255, 0.4);
    }
  }
}

.fap-hint {
  margin: 0;
  font-family: var(--hud-font-mono);
  font-size: 9px;
  line-height: 1.8;
  letter-spacing: 1px;
  color: var(--hud-text-low);
}
</style>
