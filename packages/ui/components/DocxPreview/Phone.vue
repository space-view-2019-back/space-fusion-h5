<template>
  <div class="phone-doc-container h-full w-full border">
    <div ref="docxDiv" class="docxDiv" id="docxDiv" v-loading="loading"></div>
  </div>
</template>

<script lang="ts" setup>
// docx
import { renderAsync } from 'docx-preview'

import { onMounted, ref } from 'vue'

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

onMounted(() => {
  previewfile()
})

const loading = ref(false)
const previewfile = () => {
  loading.value = true
  fetch(props.src)
    .then((response) => {
      let docData = response.blob()
      let docxDiv = document.getElementById('docxDiv')
      // @ts-ignore
      renderAsync(docData, docxDiv as HTMLElement, null, {
        inWrapper: true, // 启用围绕文档内容渲染包装器
        ignoreWidth: false, // 禁止页面渲染宽度
        ignoreHeight: false, // 禁止页面渲染高度
        ignoreFonts: false, // 禁止字体渲染
        breakPages: true, // 在分页符上启用分页
        ignoreLastRenderedPageBreak: true, //禁用lastRenderedPageBreak元素的分页
        experimental: false, //启用实验性功能（制表符停止计算）
        trimXmlDeclaration: true, //如果为真，xml声明将在解析之前从xml文档中删除
        debug: false,
      }).then((res) => {
        loading.value = false
        let timer = setInterval(() => {
          const $slides = document.querySelector('.docx-wrapper')
          if ($slides?.children.length) {
            const slidesWidth =
              $slides && $slides.children.length > 0
                ? Math.max(
                    // @ts-ignore
                    ...Array.from($slides.children).map((s) => s.offsetWidth)
                  )
                : 0
            const wrapper = document.querySelector(
              '.docx-wrapper'
            ) as HTMLElement
            const wrapperWidth = window.innerWidth
            const wrapperHeight = window.innerHeight

            const scaleFactor = wrapperWidth / slidesWidth
            wrapper.style.transform = `scale(${scaleFactor})`
            wrapper.style.transformOrigin = 'center top'
            wrapper.style.height = `${wrapperHeight * (1 / scaleFactor)}px`
            clearInterval(timer)
          }
        }, 100)
      })
    })
    .catch((error) => {
      console.log(error)
    })
}
</script>

<style lang="scss">
.phone-doc-container {
  .docx-wrapper {
    padding-top: 0;
    margin-top: 20px;
  }
}
</style>
