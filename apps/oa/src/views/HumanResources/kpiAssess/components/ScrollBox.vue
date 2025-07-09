<template>
  <div
    class="scroll-box"
    :class="[center]"
    :style="{ maxHeight: maxHeight + 'px' }"
  >
    <slot></slot>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    center?: 'left' | 'right' | 'center' | 'sa'
    maxHeight?: number
  }>(),
  {
    center: 'left',
    maxHeight: 40,
  }
)
</script>

<style scoped lang="scss">
.scroll-box {
  display: flex;
  flex-wrap: wrap;
  overflow-y: scroll;
  gap: 5px;

  &::-webkit-scrollbar {
    width: 0;
    height: 0;
  }
}

.left {
  justify-content: flex-start;
}

.right {
  justify-content: flex-end;
}

.center {
  justify-content: center;
}
.bt {
  justify-content: space-around;
}
</style>
