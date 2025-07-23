<template>
  <div class="ferry-progress">
    <div
      class="z-10 h-px bg-[#a9dfd8]"
      :style="{ width: `${Math.max(Math.min(progress, 1), 0) * 100}%` }"
    ></div>
    <img class="z-10 h-4 w-4" :src="ferry" alt="" />
    <div class="absolute h-px w-full bg-[#565656]"></div>
    <div class="triangle-right"></div>
  </div>
</template>

<script lang="ts" setup>
import ferry from '@/assets/images/ferry.png'

defineProps({
  progress: {
    type: Number,
    default: 0,
  },
})
</script>

<style lang="scss" scoped>
.ferry-progress {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;

  .triangle-right {
    position: absolute;
    right: -3px;
    width: 0;
    height: 0;
    border-top: 3px solid transparent;
    border-bottom: 3px solid transparent;
    border-left: 6px solid #565656;
  }
}
</style>
