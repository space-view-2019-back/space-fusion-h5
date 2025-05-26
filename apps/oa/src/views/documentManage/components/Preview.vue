<template>
  <div class="preview-container">
    <Drawer :title="_title" v-model="_visible" class="preview-file !w-[100%]">
      <div class="h-full w-full" v-if="!isMobileDevice()">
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
        <div class="h-full" v-if="showType === 'docx'">
          <DocxPreview :src="previewData" width="100%" height="100%" />
        </div>

        <div class="h-full" v-if="showType === 'excel'">
          <ExcelPreview :src="previewData" width="100%" height="100%" />
        </div>
      </div>
      <div class="h-full w-full" v-else>
        <div class="h-full" v-if="showType === 'pdf'">
          <PDFPreview :src="previewData" width="100%" height="100%" />
        </div>
        <div class="h-full" v-if="showType === 'docx'">
          <DocxPreviewPhone :src="previewData" width="100%" height="100%" />
        </div>
        <div class="h-full" v-if="showType === 'excel'">
          <ExcelPreview :src="previewData" width="100%" height="100%" />
        </div>
      </div>
    </Drawer>
  </div>
</template>

<script lang="ts" setup>
import * as DD from 'dingtalk-jsapi'

import { computed, ref, watch } from 'vue'

import {
  DocxPreview,
  DocxPreviewPhone,
  Drawer,
  ExcelPreview,
  PDFPreview,
} from '@monorepo/ui'
import { isMobileDevice } from '@monorepo/utils'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false,
  },
  previewData: {
    type: String,
    default: '',
  },
  defaultType: {
    type: String,
    default: 'docx',
  },
  title: {
    type: String,
    default: '',
  },
})

const _visible = ref(props.visible)

watch(
  () => props.visible,
  (val) => {
    const userAgent = navigator.userAgent
    // 判断是否在手机端钉钉
    const isMobileDingTalk =
      /DingTalk/i.test(userAgent) && /Mobile/i.test(userAgent)
    if (isMobileDingTalk) {
      _visible.value = val
      return
    }

    // 判断是否在PC端钉钉
    const isPcDingTalk =
      /DingTalk/i.test(userAgent) && /Windows/i.test(userAgent)
    if (isPcDingTalk && !props.title) {
      previewPDF(props.previewData)
      return
    }

    _visible.value = val
  }
)

watch(
  () => _visible.value,
  (newVal) => {
    emit('update:visible', newVal)
  }
)

const emit = defineEmits(['update:visible'])

const showType = computed(() => {
  if (props.previewData.includes('.pdf')) {
    return 'pdf'
  }

  if (props.previewData.includes('.docx')) {
    return 'docx'
  }

  if (props.previewData.includes('.xlsx')) {
    return 'excel'
  }

  return props.defaultType
})

const _title = computed(() => {
  if (props.title) {
    return props.title
  }

  if (props.previewData.includes('blob')) {
    return props.defaultType + ' 在线预览'
  }

  return props.previewData + ' 在线预览'
})

const loading = ref(true) // loading效果

const previewPDF = async (url: string) => {
  try {
    DD.ready(() => {
      DD.biz.util.openLink({
        url: location.origin + '#/web/preview/file?fileUrl=' + url,
      })
    })
  } catch (err) {
    console.error('钉钉环境未初始化:', err)
    // 非钉钉环境降级处理（如使用 PDF.js）
  }
}

// 判断文件加载完成
const onLoaded = (pdfApp: any) => {
  loading.value = false
}
</script>

<style lang="scss" scoped></style>

<style lang="scss">
.preview-file {
  .el-drawer__header {
    padding: 10px;
    margin-bottom: 0;
    word-break: break-all;
    word-wrap: break-word;
    white-space: pre-wrap;
  }

  .el-drawer__body {
    padding: 0;
  }
}

.preview-container {
  .el-overlay {
    z-index: 999999 !important;
  }
}
</style>
