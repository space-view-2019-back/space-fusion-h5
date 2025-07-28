<template>
  <span ref="el" class="flash-text">{{ value }}</span>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  value: [String, Number],
  color: { type: String, default: 'var(--success-color)' },
})

const el = ref()

watch(
  () => props.value,
  (newVal, oldVal) => {
    if (!el.value) {
      console.log('闪烁dom未找到')
      return
    }

    if (newVal !== oldVal && el.value) {
      el.value.style.background = props.color
      setTimeout(() => {
        if (!el.value) {
          console.log('闪烁dom未找到')
          return
        }

        el.value.style.background = ''
      }, 300)
    }
  }
)
</script>

<style scoped>
.flash-text {
  transition: background-color 0.2s;
  padding: 2px 4px;
  border-radius: 4px;
}
</style>
