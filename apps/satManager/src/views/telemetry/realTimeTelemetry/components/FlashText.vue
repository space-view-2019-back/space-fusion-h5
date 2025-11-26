<template>
  <span ref="el" class="flash-text">{{ value }}</span>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  value: [String, Number],
  color: { type: String, default: 'var(--success-color)' },
  textColor: { type: String, default: 'var(--text-primary)' },
})

const el = ref()

let timer
let flag = true
watch(
  () => props.value,
  (newVal, oldVal) => {
    if (!el.value) {
      console.log('闪烁dom未找到')
      return
    }

    if (flag) {
      flag = false
      console.log('初始化 ===================');
      
      return
    }

    if (newVal !== oldVal && el.value) {
      el.value.style.background = props.color
      el.value.style.color = props.textColor
      clearTimeout(timer)
      timer = setTimeout(() => {
        if (!el.value) {
          console.log('闪烁dom未找到')
          return
        }

        el.value.style.background = ''
        el.value.style.color = ''
      }, 3000)
    }
  }
)
</script>

<style scoped>
.flash-text {
  transition: background-color 0.5s;
  padding: 2px 4px;
  border-radius: 4px;
}
</style>
