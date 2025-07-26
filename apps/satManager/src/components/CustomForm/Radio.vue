<template>
  <div
    class="radio flex items-center"
    @click="handleClick"
    :class="{ active: modelValue }"
  >
    <div class="radio-active"></div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'

interface Props {
  modelValue?: boolean
}
const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
})
const emit = defineEmits(['change', 'update:modelValue'])

const handleClick = () => {
  emit('update:modelValue', !props.modelValue)
  emit('change', !props.modelValue)
}
</script>

<style scoped lang="scss">
.radio {
  height: 18px;
  padding: 2px 10px;
  background: var(--label-switch-background);
  border-radius: 12px;
  transition: all 0.2s;

  .radio-active {
    position: relative;
    width: 10px;
    height: 10px;
    border: 1px solid #fff;
    border-radius: 50%;

    &::after {
      opacity: 0;
    }
  }

  &:hover {
    background: rgb(169 223 216 / 20%);
  }
}

.active {
  background: rgb(169 223 216 / 20%);
  transition: all 0.2s;

  .radio-active {
    border: 1px solid rgba(var(--primary-color), 0.5);

    &::after {
      position: absolute;
      top: 50%;
      left: 50%;
      width: 10px;
      height: 10px;
      content: '';
      background: var(--primary-color);
      border-radius: 50%;
      opacity: 1;
      transform: translate(-50%, -50%);
    }
  }
}
</style>
