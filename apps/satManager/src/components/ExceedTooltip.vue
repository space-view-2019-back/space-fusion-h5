<template>
  <div v-if="hoverText">
    <Tooltip
      ref="tooltipRef"
      :visible="textVisible"
      append-to="body"
      placement="top"
      :popper-options="{
        modifiers: [
          {
            name: 'computeStyles',
            className: 'exceed-tooltip',
            options: {
              adaptive: false,
              enabled: false,
            },
          },
        ],
        className: 'exceed-tooltip',
      }"
      popperClass="exceed-tooltip"
      :virtual-ref="textRef"
      virtual-triggering
    >
      <template #content>
        <span>{{ hoverText }}</span>
      </template>
    </Tooltip>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'

import { Tooltip } from '@monorepo/ui'

import Bus from '@/utils/eventbus'

const textVisible = ref(false)
const textRef = ref()

const hoverText = ref<any>(null)

/**
  @param e: 触发事件的元素
  @param text: 触发事件文字
  @param fontSize: 触发事件文字的字体大小
*/
const handleMouseOver = ({
  e,
  text,
  fontSize = 14,
}: {
  e: any
  text: any
  fontSize?: number
}) => {
  // 检测是否溢出
  const element = document.createElement('span')
  element.textContent = text
  element.style.whiteSpace = 'nowrap'
  element.style.visibility = 'hidden'
  element.style.fontSize = `${fontSize}px`
  document.body.appendChild(element)
  const isTruncated = element.offsetWidth > e.target.offsetWidth

  if (isTruncated) {
    textVisible.value = true
    textRef.value = e.target
    hoverText.value = text
  }

  nextTick(() => {
    element.remove()
  })
}

const handleMouseLeave = () => {
  textVisible.value = false
  hoverText.value = null
}

Bus.$on('exceed-tooltip', handleMouseOver)
Bus.$on('exceed-tooltip-leave', handleMouseLeave)

onBeforeUnmount(() => {
  Bus.$off('exceed-tooltip')
  Bus.$off('exceed-tooltip-leave')
})
</script>

<style lang="scss">
.exceed-tooltip {
  z-index: 99999 !important;
}
</style>
