<template>
  <div></div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'

const props = defineProps<{
  config: any
}>()

onMounted(() => {
  console.log(props.config, 'props.config')
})
</script>

<style scoped lang="scss"></style>
