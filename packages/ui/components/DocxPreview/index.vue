<template>
  <div class="doc-container h-full w-full">
    <vue-office-docx
      :src="previewSrc"
      :style="comStyle"
      @rendered="renderedHandler"
      @error="errorHandler"
    />
  </div>
</template>

<script lang="ts" setup>
//引入VueOfficeDocx组件相关
import VueOfficeDocx from '@vue-office/docx'
import '@vue-office/docx/lib/index.css'

import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    src: string
    width?: string
    height?: string
  }>(),
  {
    src: '',
    width: '100%',
    height: '100%',
  }
)

const previewSrc = computed(() => {
  return props.src
})

const comStyle = computed(() => {
  return {
    width: props.width,
    height: props.height,
  }
})

const renderedHandler = (e: any) => {
  console.log('renderedHandler', e)
}

const errorHandler = (e: any) => {
  console.log('errorHandler', e)
}
</script>

<style lang="scss">
.doc-container {
  width: 100vw; /* 适配移动端宽度 */
  overflow-x: auto; /* 允许横向滚动 */
  -webkit-overflow-scrolling: touch; /* 启用 iOS 惯性滚动 */
}
</style>
