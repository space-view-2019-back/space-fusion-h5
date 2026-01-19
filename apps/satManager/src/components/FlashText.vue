<template>
  <span ref="el" class="flash-text">{{ value }}</span>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'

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
      return
    }

    console.log(newVal, oldVal, 'newVal, oldVal')

    if (newVal !== oldVal && el.value) {
      console.log('触发闪烁 -----')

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

onMounted(() => {
  console.log('el.value ---------------------')
})
</script>

<style scoped>
.flash-text {
  transition: background-color 0.5s;
  padding: 2px 4px;
  border-radius: 4px;
}
</style>
