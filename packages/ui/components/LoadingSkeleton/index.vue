<template>
  <div class="loading-skeleton" :style="{ height: `${height}px` }">
    <div class="skeleton-content">
      <span v-if="content">{{ content }}</span>
      <slot v-else></slot>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps({
  height: {
    type: Number,
    default: 36,
  },
  content: {
    type: String,
    default: '',
  },
})
</script>

<style scoped lang="scss">
.loading-skeleton {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  background: linear-gradient(
    90deg,
    var(--fill-light) 70%,
    var(--fill-light) 75%,
    var(--fill-light) 80%
  );
  background-size: 200% 100%;
  border-radius: 4px;
  overflow: hidden;

  .skeleton-content {
    position: relative;
    z-index: 1;
    color: var(--text-primary);
    font-size: 14px;
    // animation: content-fade-down 1.5s ease-in-out infinite;
  }

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(
      90deg,
      transparent,
      var(--fill-dark),
      transparent
    );
    animation: skeleton-shimmer 2s ease-in-out infinite;
  }
}

@keyframes skeleton-shimmer {
  0% {
    left: -100%;
  }
  100% {
    left: 100%;
  }
}

@keyframes content-fade-down {
  0% {
    transform: translateY(0);
    opacity: 1;
  }
  70% {
    opacity: 0.3;
  }
  100% {
    transform: translateY(20px);
    opacity: 0;
  }
}
</style>
