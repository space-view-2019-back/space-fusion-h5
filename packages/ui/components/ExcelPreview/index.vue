<template>
  <div class="excel-container h-full w-full">
    <vue-office-excel
      :src="previewSrc"
      :style="comStyle"
      @rendered="renderedHandler"
      @error="errorHandler"
    />
  </div>
</template>
<script setup lang="ts">
//引入VueOfficeExcel组件相关
import VueOfficeExcel from '@vue-office/excel'
import '@vue-office/excel/lib/index.css'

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
.excel-container {
  width: 100vw; /* 适配移动端宽度 */
  overflow-x: auto; /* 允许横向滚动 */
  -webkit-overflow-scrolling: touch; /* 启用 iOS 惯性滚动 */

  .x-spreadsheet-scrollbar.horizontal {
    &::-webkit-scrollbar {
      width: 10px !important;
      height: 10px !important;
      // background-color: var(--base-bg-color);
    }

    &::-webkit-scrollbar-thumb {
      background: #b2b2b2 !important;
      border-radius: 10px;
    }

    &::-webkit-scrollbar-track {
      border-radius: 10px;
      // -webkit-box-shadow: inset 0 0 5px #f5f5f5 !important;
    }
  }
}
</style>
