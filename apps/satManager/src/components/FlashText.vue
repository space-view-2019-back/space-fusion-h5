<template>
  <span ref="el" class="flash-text" :class="{ flashing: isFlashing }">
    {{ value }}
  </span>
</template>

<script setup>
import { onUnmounted, ref, watch } from 'vue'

const props = defineProps({
  value: [String, Number],
  color: { type: String, default: 'var(--success-color)' },
  textColor: { type: String, default: 'var(--text-primary)' },
  duration: { type: Number, default: 3000 },
  enabled: { type: Boolean, default: true },
})

const isFlashing = ref(false)

let timer

// 随机闪烁触发
const flash = () => {
  isFlashing.value = true
  clearTimeout(timer)
  timer = setTimeout(() => {
    isFlashing.value = false
    scheduleNextFlash()
  }, props.duration)
}

let intervalTimer
const scheduleNextFlash = () => {
  const randomDelay = Math.random() * 2000 // 0-10秒随机
  clearTimeout(intervalTimer)
  intervalTimer = setTimeout(flash, randomDelay)
}

// 启动随机闪烁
// scheduleNextFlash()

onUnmounted(() => {
  clearTimeout(timer)
  clearTimeout(intervalTimer)
})

const el = ref()

let flag = true
watch(
  () => props.value,
  (newVal, oldVal) => {
    // 闪烁功能禁用时直接返回
    if (!props.enabled) {
      return
    }

    if (!el.value) {
      console.log('闪烁dom未找到')
      return
    }

    if (flag) {
      flag = false
      return
    }

    if (newVal !== oldVal && el.value) {
      isFlashing.value = true

      clearTimeout(timer)
      timer = setTimeout(() => {
        isFlashing.value = false
      }, props.duration)
    }
  }
)
</script>

<style scoped>
.flash-text {
  transition: background-color 0.1s;
  padding: 2px 4px;
  border-radius: 4px;
}

.flash-text.flashing {
  background-color: v-bind(color);
  color: v-bind(textColor);
}
</style>
