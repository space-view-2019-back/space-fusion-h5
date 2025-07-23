<template>
  <div
    class="label-switch flex items-center rounded-[24px]"
    :style="{ width: width, height: height }"
    @click="change"
  >
    <div class="label text-left text-xxs" :class="{ 'show-label': isOpen }">
      {{ props.activeLabel }}
    </div>
    <div
      class="circle"
      :class="{ active: isOpen }"
      :style="{ backgroundColor: _circleColor }"
    ></div>
    <div class="label text-right text-xxs" :class="{ 'show-label': !isOpen }">
      {{ props.inactiveLabel }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'

type PropsType = {
  modelValue: boolean
  activeLabel?: string
  inactiveLabel?: string
  width?: string | number
  height?: string | number
  circleColor?: string
  defaultColor?: string
}

const props = withDefaults(defineProps<PropsType>(), {
  modelValue: true,
  activeLabel: '创建时间',
  inactiveLabel: '星上时间',
  width: '76px',
  height: '26px',
  circleColor: '#a9dfd8',
  defaultColor: '#ffffff',
})

const Emits = defineEmits(['update:modelValue'])

const isOpen = ref(true)

const change = () => {
  isOpen.value = !isOpen.value
  Emits('update:modelValue', isOpen.value)
}

const _circleColor = computed(() => {
  if (isOpen.value) return props.circleColor
  return props.defaultColor
})

watch(
  [() => props.modelValue],
  () => {
    isOpen.value = props.modelValue
  },
  { immediate: true }
)
</script>

<style scoped lang="scss">
.label-switch {
  position: relative;
  padding: 2px 6px;
  cursor: pointer;
  user-select: none;
  background-color: var(--label-switch-background);

  .circle {
    position: absolute;
    top: 50%;
    left: 4px;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    transition: all 0.3s ease;
    transform: translateY(-50%);
  }

  .active {
    left: calc(100% - 24px);
    transition: all 0.3s ease;
  }

  .label {
    width: 0;
    height: 0;
    min-height: 16px;
    overflow: hidden;
    opacity: 0;
    transition: opacity 1s ease;
  }

  .show-label {
    width: 100%;
    height: auto;
    overflow: hidden;
    // 禁止换行
    white-space: nowrap;
    opacity: 1;
    transition: opacity 1s ease;
  }
}
</style>
