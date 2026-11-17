<script setup lang="ts">
withDefaults(
  defineProps<{
    /** 动画一圈时长（秒），越大越慢 */
    duration?: number
    /** down: 内容向下；up: 内容向上 */
    direction?: 'down' | 'up'
    height?: string
  }>(),
  {
    duration: 28,
    direction: 'down',
    height: '280px',
  }
)
</script>

<template>
  <div class="marquee" :style="{ height }" title="悬停暂停滚动">
    <div
      class="marquee-track"
      :class="direction"
      :style="{ animationDuration: `${duration}s` }"
    >
      <div class="marquee-group">
        <slot></slot>
      </div>
      <div class="marquee-group" aria-hidden="true">
        <slot></slot>
      </div>
    </div>
  </div>
</template>

<style scoped>
.marquee {
  overflow: hidden;
  position: relative;
  mask-image: linear-gradient(
    180deg,
    transparent 0,
    #000 16px,
    #000 calc(100% - 16px),
    transparent 100%
  );
}

.marquee-track {
  display: flex;
  flex-direction: column;
  width: 100%;
  will-change: transform;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
}

.marquee-track.down {
  animation-name: marquee-down;
}

.marquee-track.up {
  animation-name: marquee-up;
}

.marquee:hover .marquee-track {
  animation-play-state: paused;
}

.marquee-group {
  flex-shrink: 0;
  width: 100%;
}

@keyframes marquee-down {
  from {
    transform: translateY(-50%);
  }
  to {
    transform: translateY(0);
  }
}

@keyframes marquee-up {
  from {
    transform: translateY(0);
  }
  to {
    transform: translateY(-50%);
  }
}
</style>
