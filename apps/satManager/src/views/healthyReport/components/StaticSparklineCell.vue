<template>
  <div class="static-sparkline-cell" v-html="svgMarkup"></div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

import { buildSparklineSvgMarkup } from '../utils/sparkline'

const props = withDefaults(
  defineProps<{
    values?: number[]
    color?: string
    width?: number
    height?: number
    minValue?: number
    maxValue?: number
  }>(),
  {
    values: () => [],
    color: '#2f8cff',
    width: 170,
    height: 40,
    minValue: undefined,
    maxValue: undefined,
  }
)

const svgMarkup = computed(() =>
  buildSparklineSvgMarkup(props.values, {
    width: props.width,
    height: props.height,
    color: props.color,
    minLineValue: props.minValue,
    maxLineValue: props.maxValue,
  })
)
</script>

<style scoped>
.static-sparkline-cell {
  width: 100%;
  min-height: 40px;
  display: flex;
  align-items: center;
  pointer-events: none;
}

.static-sparkline-cell :deep(svg) {
  display: block;
  width: 100%;
  height: 40px;
}
</style>
