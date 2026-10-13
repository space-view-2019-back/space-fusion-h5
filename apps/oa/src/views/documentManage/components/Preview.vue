<template>
  <div class="preview-container">
    <Drawer :title="_title" v-model="_visible" class="preview-file !w-[100%]">
      <el-watermark
        class="h-full w-full"
        :class="{ 'preview-protect': showWatermark }"
        :content="watermarkContent"
        :font="watermarkFont"
        :gap="[100, 80]"
        :rotate="-12"
        :z-index="11"
        @copy.capture="forbidClipboard"
        @cut.capture="forbidClipboard"
        @paste.capture="forbidClipboard"
        @contextmenu.capture="forbidClipboard"
      >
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
            <PDFPreview
              :src="previewData"
              width="100%"
              height="100%"
              @loaded="onLoaded"
            />
          </div>
          <div class="h-full" v-if="showType === 'docx'">
            <DocxPreviewPhone :src="previewData" width="100%" height="100%" />
          </div>
          <div class="h-full" v-if="showType === 'excel'">
            <ExcelPreview :src="previewData" width="100%" height="100%" />
          </div>
        </div>
      </el-watermark>
    </Drawer>
  </div>
</template>

<script lang="ts" setup>
import * as DD from 'dingtalk-jsapi'
import { useUserStore } from '@oa/store'

import { computed, onBeforeUnmount, ref, watch } from 'vue'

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
  /** 是否显示用户水印（知识库预览开启） */
  showWatermark: {
    type: Boolean,
    default: false,
  },
})

const userStore = useUserStore()

/** 三行合并：公司 / 版权声明 / 部门+姓名，水平无倾斜 */
const watermarkContent = computed(() => {
  if (!props.showWatermark) return ''
  const department = userStore.userInfo?.department || ''
  const userName =
    userStore.userInfo?.nickname || userStore.userInfo?.username || ''
  const userLine = [department, userName].filter(Boolean).join(' ')
  return [
    '© 深圳航天东方红卫星有限公司 版权所有',
    '未经许可不得翻印盗图',
    userLine,
  ].filter(Boolean)
})

const watermarkFont = {
  color: 'rgba(0, 0, 0, 0.18)',
  fontSize: 13,
}

const forbidClipboard = (e: Event) => {
  if (!props.showWatermark) return
  e.preventDefault()
  e.stopPropagation()
}

const forbidHotkeys = (e: KeyboardEvent) => {
  if (!_visible.value) return
  const key = e.key.toLowerCase()
  const withMod = e.ctrlKey || e.metaKey
  // 预览时禁止浏览器保存（Ctrl/Cmd + S）
  if (withMod && key === 's') {
    e.preventDefault()
    e.stopPropagation()
    return
  }
  // 水印预览时额外禁止复制相关快捷键
  if (props.showWatermark && withMod && ['c', 'x', 'v', 'a'].includes(key)) {
    e.preventDefault()
    e.stopPropagation()
  }
}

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
    if (newVal) {
      document.addEventListener('keydown', forbidHotkeys, true)
    } else {
      document.removeEventListener('keydown', forbidHotkeys, true)
    }
  }
)

onBeforeUnmount(() => {
  document.removeEventListener('keydown', forbidHotkeys, true)
})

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

  .preview-protect,
  .preview-protect * {
    user-select: none !important;
    -webkit-user-select: none !important;
  }
}

.preview-container {
  .el-overlay {
    z-index: 999999 !important;
  }
}
</style>
