<template>
  <div class="h-full w-full">
    <div class="loading-bar-background">
      <div class="loading-bar" :style="{ width: `${progress}%` }">
        <div class="white-bars-container">
          <div v-for="i in 10" :key="i" class="white-bar"></div>
        </div>
      </div>
    </div>
    <!-- <div class="loading-text">Loading{{ dots }}</div> -->
  </div>
</template>

<script>
import { ref, watch } from 'vue'

export default {
  name: 'LoadingBar',
  props: {
    modelValue: {
      type: Number,
      default: 0,
    },
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    const progress = ref(props.modelValue)
    const dots = ref('')

    watch(
      () => props.modelValue,
      (newValue) => {
        progress.value = newValue
      }
    )

    watch(progress, (newValue) => {
      emit('update:modelValue', newValue)
    })

    setInterval(() => {
      dots.value = dots.value.length < 3 ? dots.value + '.' : ''
    }, 500)

    return {
      progress,
      dots,
    }
  },
}
</script>

<style scoped>
.loading-text {
  margin-left: 10px;
  font-size: 14pt;
  font-weight: 600;
  color: white;
}

.loading-bar-background {
  --height: 32px;

  box-sizing: border-box;
  display: flex;
  align-items: center;
  width: 200px;
  height: var(--height);
  padding: 0;
  background-color: #212121;
  border-radius: calc(var(--height) / 2);
  box-shadow: #0c0c0c -2px 2px 4px 0 inset;
}

.loading-bar {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: center;
  height: var(--height);
  overflow: hidden;
  background: linear-gradient(0deg, rgb(17 194 193) 0%, rgb(162 184 181) 100%);
  border-radius: calc(var(--height) / 2);
  transition: width 0.3s ease-out;

  --height: 20px;
}

.white-bars-container {
  position: absolute;
  display: flex;
  gap: 18px;
  align-items: center;
}

.white-bar {
  width: 10px;
  height: 45px;
  background: rgb(255 255 255);
  background: linear-gradient(
    -45deg,
    rgb(255 255 255 / 100%) 0%,
    rgb(255 255 255 / 0%) 70%
  );
  opacity: 0.4;
  rotate: 45deg;
}
</style>
