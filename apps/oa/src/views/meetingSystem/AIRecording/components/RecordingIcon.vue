<template>
  <div id="wave-container"></div>
</template>

<script setup lang="ts">
import SiriWave from 'siriwave'

import { defineProps, onBeforeUnmount, onMounted, shallowRef, watch } from 'vue'

const props = defineProps({
  isRecording: {
    type: Boolean,
    default: false,
  },
})

const wave = shallowRef<SiriWave | null>(null)

watch(
  () => props.isRecording,
  (newVal) => {
    if (newVal) {
      wave.value?.start()
    } else {
      wave.value?.stop()
    }
  }
)

onMounted(() => {
  const waveContainer = document.getElementById('wave-container')
  wave.value = new SiriWave({
    container: waveContainer!,
    style: 'ios9',
    amplitude: 3,
    width: 120,
    height: 48,
  })
  wave.value!.stop()
})

onBeforeUnmount(() => {
  wave.value?.stop()
})
</script>

<style lang="scss" scoped>
.recording-icon {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  border: 2px solid var(--border-dark);
  overflow: hidden;
}

.recording-text {
  font-size: 14px;
  color: var(--text-color-primary);
}

.wave-container {
  width: 120px;
  height: 100%;
  overflow: hidden;
}

@keyframes pulse {
  0% {
    opacity: 1;
  }
  50% {
    opacity: 0.4;
  }
  100% {
    opacity: 1;
  }
}

@keyframes wave {
  0% {
    transform: translateX(0);
  }
  100% {
    transform: translateX(-40px);
  }
}

.animate-wave {
  animation: wave 2s linear infinite;
}
</style>
