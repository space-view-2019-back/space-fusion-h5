<template>
  <div class="h-full">
    <div class="h-full" v-if="showType === 'docx'">
      <DocxPreview :src="previewData" width="100%" height="100%" />
    </div>
    <div class="h-full" v-if="showType === 'pdf'">
      <PDFPreview
        page-scale="page-fit"
        width="100%"
        height="100%"
        theme="light"
        :src="previewData"
        @loaded="onLoaded"
      />
    </div>
    <div class="h-full" v-if="showType === 'excel'">
      <ExcelPreview :src="previewData" width="100%" height="100%" />
    </div>

    <div
      class="download absolute right-[10px] bottom-[1%] !z-[9999] cursor-pointer p-2"
      @click="download"
    >
      <svg-icon icon-class="下载" size="30px" color="#3f3f3f" />
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref } from 'vue'

import { useRoute } from 'vue-router'

import { SvgIcon } from '@monorepo/svgIcon'
import { DocxPreview, ExcelPreview, PDFPreview } from '@monorepo/ui'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false,
  },
})

const route = useRoute()

const previewData = ref('')
onMounted(() => {
  const { fileUrl } = route.query
  console.log(fileUrl, route)
  previewData.value = fileUrl as string
})

const download = () => {
  if (!previewData.value) return
  const link = document.createElement('a')
  link.href = previewData.value
  link.download = 'excel'
  link.click()
}

const emit = defineEmits(['update:visible'])

const showType = computed(() => {
  if (previewData.value.includes('.pdf')) {
    return 'pdf'
  }

  if (previewData.value.includes('.docx')) {
    return 'docx'
  }

  if (previewData.value.includes('.xlsx')) {
    return 'excel'
  }

  return ''
})

const loading = ref(true) // loading效果

// 判断文件加载完成
const onLoaded = (pdfApp: any) => {
  // console.log('文件加载完成', pdfApp);
  loading.value = false
}
</script>

<style lang="scss" scoped></style>

<style lang="scss">
.preview-pdf {
  .el-drawer__header {
    margin-bottom: 0;
  }
}

.preview-container {
  .el-overlay {
    z-index: 999999 !important;
  }
}

.download {
  &:hover {
    use {
      fill: #7c7c7c !important;
      transition: all 0.3s;
    }
  }
}
</style>
