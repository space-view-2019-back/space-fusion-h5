<template>
  <Transition name="fade-scale">
    <div v-if="show" class="animated-container min-w-0">
      <slot></slot>
    </div>
  </Transition>
</template>

<script>
export default {
  name: 'AnimatedContainer',
  props: {
    show: {
      type: Boolean,
      default: true,
    },
  },
}
</script>

<style scoped>
.animated-container {
  max-height: 1000px; /* Adjust this value based on your maximum expected content height */
  transition: max-height 0.3s ease-in-out;
}

.fade-scale-enter-active,
.fade-scale-leave-active {
  transition: all 0.3s ease-in-out;
}

.fade-scale-enter-from,
.fade-scale-leave-to {
  opacity: 0;
  transform: scale(0.999);
}

.fade-scale-enter-to,
.fade-scale-leave-from {
  opacity: 1;
  transform: scale(1);
}

/* Subtle fade and scale effect */
.fade-scale-leave-active {
  position: absolute;
  width: 100%;
  opacity: 0;
  transition:
    opacity 0.2s ease-out,
    transform 0.3s ease-in-out;
  transform: scale(1);
}
</style>
