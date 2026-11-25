<template>
  <div class="meeting-minutes relative" ref="meetingMinutesRef">
    <!-- 导出Word按钮 - 固定在右上角 -->
    <div
      v-if="!isShare && meetingSummaryMd && !appStore.isMobile"
      class="absolute top-2 right-2 z-50"
    >
      <Button
        type="primary"
        size="small"
        :disabled="!meetingSummaryMd || !vditor"
        @click="exportToWord"
      >
        <el-icon><Document /></el-icon>
        导出Word
      </Button>
    </div>

    <!-- Vditor加载中状态 -->
    <div v-if="vditorLoading" class="vditor-loading">
      <div class="loading-content">
        <el-icon class="loading-icon"><Loading /></el-icon>
        <p>编辑器加载中...</p>
      </div>
    </div>

    <!-- Vditor加载失败状态 -->
    <div v-else-if="vditorLoadError" class="vditor-error">
      <div class="error-content">
        <el-icon class="error-icon"><Warning /></el-icon>
        <p>编辑器加载失败</p>
        <Button type="primary" size="small" @click="retryLoadVditor">
          重新加载
        </Button>
      </div>
    </div>

    <div id="vditor" v-show="!vditorLoading && !vditorLoadError"></div>
  </div>
</template>

<script setup lang="ts">
import { Document, Loading, Warning } from '@element-plus/icons-vue'
import { saveMeetingSummaryMdApi } from '@oa/api/space-cloud-office-platform/aiMeeting'
// 引入本地国际化文件
import { useAppStore, useThemeStore, useUserStore } from '@oa/store'
import { useElementSize } from '@vueuse/core'
import { debounce } from 'lodash-es'
import Vditor from 'vditor'
import 'vditor/dist/index.css'

import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  watch,
} from 'vue'

import { ElIcon, ElMessage } from 'element-plus'

import { Button } from '@monorepo/ui'

const meetingMinutesRef = ref<HTMLDivElement>()
// 获取父容器的高度，而不是当前元素的高度
const parentElement = computed(() => meetingMinutesRef.value?.parentElement)
const { height } = useElementSize(parentElement)

const props = defineProps<{
  meetingSummaryMd: string
  record: any
  isShare?: boolean
}>()

const theme = useThemeStore()
const userStore = useUserStore()
const appStore = useAppStore()

const vditor = shallowRef<any>(null)
const isDark = computed(() => theme.theme === 'dark')
const exportLoading = ref(false)
const vditorLoading = ref(false)
const vditorLoadError = ref(false)
let vditorInitTimer: number | null = null
const isComponentMounted = ref(false) // 标记组件是否已挂载
const isInitializing = ref(false) // 标记是否正在初始化，防止重复初始化

// 导出Word（使用简化版本，避免依赖问题）
const exportToWord = async () => {
  if (!vditor.value) {
    ElMessage.warning('编辑器未初始化')
    return
  }

  exportLoading.value = true

  try {
    const markdownText = vditor.value.getValue()

    if (!markdownText.trim()) {
      ElMessage.warning('内容为空，无法导出')
      return
    }
    // 获取渲染后的HTML内容
    const htmlContent = vditor.value.getHTML()

    // 创建完整的HTML文档用作Word导出
    const fullHtml = `
<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head>
    <meta charset="UTF-8">
    <meta name="ProgId" content="Word.Document">
    <meta name="Generator" content="Microsoft Word 15">
    <meta name="Originator" content="Microsoft Word 15">
    <title>会议纪要</title>
    <!--[if gte mso 9]>
    <xml>
        <w:WordDocument>
            <w:View>Print</w:View>
            <w:Zoom>90</w:Zoom>
            <w:DoNotPromptForConvert/>
            <w:DoNotShowRevisions/>
            <w:DoNotPrintRevisions/>
            <w:DoNotShowMarkup/>
            <w:DoNotShowComments/>
            <w:DoNotShowInsertionsAndDeletions/>
            <w:DoNotShowPropertyChanges/>
            <w:ValidateAgainstSchemas/>
            <w:SaveIfXMLInvalid>false</w:SaveIfXMLInvalid>
            <w:IgnoreMixedContent>false</w:IgnoreMixedContent>
            <w:AlwaysShowPlaceholderText>false</w:AlwaysShowPlaceholderText>
            <w:DoNotUnderlineInvalidXML/>
            <w:DoNotPromoteQF/>
            <w:LidThemeOther>EN-US</w:LidThemeOther>
            <w:LidThemeAsian>ZH-CN</w:LidThemeAsian>
            <w:LidThemeComplexScript>X-NONE</w:LidThemeComplexScript>
            <w:Compatibility>
                <w:BreakWrappedTables/>
                <w:SnapToGridInCell/>
                <w:WrapTextWithPunct/>
                <w:UseAsianBreakRules/>
                <w:DontGrowAutofit/>
                <w:SplitPgBreakAndParaMark/>
                <w:DontVertAlignCellWithSp/>
                <w:DontBreakConstrainedForcedTables/>
                <w:DontVertAlignInTxbx/>
                <w:Word11KerningPairs/>
                <w:CachedColBalance/>
                <w:UseFELayout/>
            </w:Compatibility>
        </w:WordDocument>
    </xml>
    <![endif]-->
    <style>
        @page {
            margin: 1in;
            mso-header-margin: 0.5in;
            mso-footer-margin: 0.5in;
        }
        body {
            font-family: "PingFang SC", "Source Han Sans SC", "Noto Sans CJK SC", Arial, sans-serif;
            font-size: 12pt;
            line-height: 1;
            margin: 0;
            padding: 15pt;
            color: #333;
            mso-line-height-rule: auto;
            letter-spacing: normal;
            word-spacing: normal;
        }
        h1, h2, h3, h4, h5, h6 {
            color: #2c3e50;
            margin-top: 18pt;
            margin-bottom: 12pt;
            font-weight: bold;
            page-break-after: avoid;
            line-height: 1;
            letter-spacing: normal;
        }
        h1 { font-size: 18pt; }
        h2 { font-size: 16pt; }
        h3 { font-size: 14pt; }
        h4 { font-size: 13pt; }
        h5 { font-size: 12pt; }
        h6 { font-size: 11pt; }
        p {
            margin: 8pt 0;
            text-align: justify;
            text-justify: inter-ideograph;
            line-height: 1;
            text-indent: 2em;
        }
        table {
            border-collapse: collapse;
            width: 100%;
            margin: 12pt 0;
            border: 1pt solid #000;
            mso-table-layout-alt: fixed;
            mso-border-alt: solid #000 0.5pt;
        }
        th, td {
            border: 1pt solid #000;
            padding: 6pt 10pt;
            text-align: left;
            vertical-align: top;
            mso-border-alt: solid #000 0.5pt;
            line-height: 1;
        }
        th {
            background-color: #f5f5f5;
            font-weight: bold;
            mso-shading: white;
            mso-pattern: gray-5 auto;
        }
        blockquote {
            border-left: 3pt solid #3498db;
            margin: 10pt 0;
            padding: 8pt 12pt;
            color: #555;
            font-style: italic;
            line-height: 1;
            background-color: #f8f9fa;
        }
        code {
            background-color: #f1f2f6;
            padding: 2pt 4pt;
            font-family: "Consolas", "Courier New", monospace;
            color: #e74c3c;
            font-size: 11pt;
        }
        pre {
            background-color: #f8f9fa;
            padding: 8pt;
            margin: 10pt 0;
            border: 1pt solid #e9ecef;
            font-family: "Consolas", "Courier New", monospace;
            font-size: 10pt;
            overflow: visible;
            white-space: pre-wrap;
            line-height: 1;
        }
        ul, ol {
            margin: 10pt 0;
            padding-left: 24pt;
            line-height: 1;
        }
        li {
            margin: 3pt 0;
            line-height: 1;
        }
        strong {
            font-weight: bold;
        }
        em {
            font-style: italic;
        }
        img {
            max-width: 100%;
            height: auto;
        }
    </style>
</head>
<body>
    <div style="mso-element:para-border-div;border:none;border-bottom:solid windowtext 1.0pt;mso-border-bottom-alt:solid windowtext .5pt;padding:0in 0in 1.0pt 0in;">
        <h1 style="text-align:center;border:none;mso-border-bottom-alt:solid windowtext .5pt;padding:0in;mso-padding-alt:0in 0in 1.0pt 0in;">会议纪要</h1>
    </div>
    <p style="text-align:right;margin-bottom:24pt;"><span style="font-size:10pt;color:#666;">生成时间: ${new Date().toLocaleDateString(
      'zh-CN',
      {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }
    )}</span></p>
    ${htmlContent}
</body>
</html>`

    // 创建Blob并下载
    const blob = new Blob([fullHtml], {
      type: 'application/msword;charset=utf-8',
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `会议纪要_${new Date().toISOString().split('T')[0]}.doc`

    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    URL.revokeObjectURL(url)
    ElMessage.success('Word文档导出成功')
  } catch (error) {
    console.error('Word导出失败:', error)
    ElMessage.error('导出失败，请重试')
  } finally {
    exportLoading.value = false
  }
}

// 清理编辑器的辅助函数
const destroyVditor = () => {
  if (vditor.value) {
    try {
      vditor.value.destroy()
    } catch (error) {
      console.warn('销毁编辑器失败:', error)
    }
    vditor.value = null
  }
}

// 创建防抖函数，避免频繁重新初始化编辑器
const debouncedInitVditor = debounce((newHeight: number) => {
  // 只有在组件已挂载且高度有效时才初始化
  if (!isComponentMounted.value || newHeight <= 0) {
    return
  }

  // 如果正在初始化，取消本次调用
  if (isInitializing.value) {
    return
  }

  // 销毁当前编辑器
  destroyVditor()

  nextTick(() => {
    // 再次检查组件是否仍然挂载
    if (isComponentMounted.value && newHeight > 0 && !isInitializing.value) {
      initVditor()
    }
  })
}, 300) // 300ms 防抖延迟

// 监听高度变化，当高度大于0时初始化编辑器
watch(height, (newHeight) => {
  debouncedInitVditor(newHeight)
})

// 监听主题变化，重新初始化编辑器
watch(isDark, () => {
  // 只有在组件已挂载、高度有效且不在初始化中时才重新初始化
  if (!isComponentMounted.value || height.value <= 0 || isInitializing.value) {
    return
  }

  if (vditor.value) {
    // 销毁当前编辑器
    destroyVditor()

    // 重新初始化
    nextTick(() => {
      if (
        isComponentMounted.value &&
        height.value > 0 &&
        !isInitializing.value
      ) {
        initVditor()
      }
    })
  }
})

const isEdit = computed(() => {
  return props.record?.createBy == userStore.userInfo?.userId
})

const initVditor = () => {
  // 检查组件是否已挂载
  if (!isComponentMounted.value) {
    console.warn('组件未挂载，取消编辑器初始化')
    return
  }

  // 防止重复初始化
  if (vditor.value || isInitializing.value) {
    return
  }

  // 检查 DOM 元素是否存在
  const vditorElement = document.getElementById('vditor')
  if (!vditorElement) {
    console.warn('未找到 #vditor 元素，取消初始化')
    vditorLoadError.value = true
    vditorLoading.value = false
    return
  }

  // 标记正在初始化
  isInitializing.value = true
  vditorLoading.value = true
  vditorLoadError.value = false

  // 设置超时处理，如果15秒内编辑器没有初始化完成，显示错误
  if (vditorInitTimer) {
    clearTimeout(vditorInitTimer)
  }

  vditorInitTimer = window.setTimeout(() => {
    if (vditorLoading.value && isComponentMounted.value) {
      vditorLoading.value = false
      vditorLoadError.value = true
      isInitializing.value = false
      ElMessage.error('编辑器加载超时，请检查网络连接')
    }
  }, 15000)

  try {
    vditor.value = new Vditor('vditor', {
      height: '100%',
      width: '100%',
      theme: isDark.value ? 'dark' : 'classic',
      mode: 'ir', // 使用即时渲染模式，只显示渲染后的内容
      cdn:
        window.location.origin + window.location.pathname
          ? window.location.pathname.slice(0, -1)
          : '',
      toolbarConfig: {
        hide: !isEdit.value,
      },
      // 编辑器配置
      preview: {
        markdown: {
          toc: true, // 启用目录
        },
      },
      // 禁用上传功能
      upload: {
        handler: () => {
          return ''
        },
      },
      // 禁用部分功能
      counter: {
        enable: false,
      },
      // 编辑器准备就绪后的回调
      after: () => {
        // 检查组件是否仍然挂载
        if (!isComponentMounted.value) {
          console.warn('组件已卸载，取消编辑器初始化完成回调')
          // 清理编辑器
          if (vditor.value) {
            try {
              vditor.value.destroy()
            } catch (error) {
              console.warn('清理编辑器失败:', error)
            }
            vditor.value = null
          }
          isInitializing.value = false
          return
        }

        // 清除超时定时器
        if (vditorInitTimer) {
          clearTimeout(vditorInitTimer)
          vditorInitTimer = null
        }

        // 重置初始化标志
        isInitializing.value = false

        // 隐藏加载状态
        vditorLoading.value = false

        nextTick(() => {
          // 再次检查组件是否仍然挂载
          if (!isComponentMounted.value) {
            return
          }

          // 检查实例是否仍然有效
          if (vditor.value && typeof vditor.value.disabled === 'function') {
            try {
              // 非创建者 或者 分享页面 设置编辑器为只读模式
              if (!isEdit.value || props.isShare) {
                vditor.value.disabled()
              }

              if (props.meetingSummaryMd && vditor.value) {
                setValue(props.meetingSummaryMd)
              }
            } catch (error) {
              console.warn('设置编辑器只读模式失败:', error)
            }
          }
        })
      },
      blur(md) {
        if (props.record?.id) {
          saveMeetingSummaryMdApi(props.record.id, md)
            .then((res) => {
              console.log(res)
            })
            .catch((error) => {
              console.warn('保存会议纪要失败:', error)
            })
        }
      },
    })
  } catch (error) {
    // 清除超时定时器
    if (vditorInitTimer) {
      clearTimeout(vditorInitTimer)
      vditorInitTimer = null
    }

    // 重置初始化标志
    isInitializing.value = false

    // 只有在组件仍然挂载时才显示错误
    if (isComponentMounted.value) {
      console.error('Vditor初始化失败:', error)
      vditorLoading.value = false
      vditorLoadError.value = true
      ElMessage.error('编辑器初始化失败')
    }
  }
}

onMounted(async () => {
  isComponentMounted.value = true
  await nextTick()
  if (height.value > 0 && isComponentMounted.value) {
    initVditor()
  }
})

// 内容监听 - 添加 null 检查
watch(
  [() => props.meetingSummaryMd, () => props.record?.id],
  () => {
    // 只有在组件已挂载时才处理内容变化
    if (!isComponentMounted.value) {
      return
    }

    if (props.record?.id) {
      // 检查编辑器是否就绪
      if (
        vditor.value &&
        vditor.value.vditor &&
        vditor.value.vditor.currentMode
      ) {
        setValue(props.meetingSummaryMd)
      }
    }
  },
  { immediate: true }
)

const setValue = (value: string, retryCount = 0) => {
  // 检查组件是否已挂载
  if (!isComponentMounted.value) {
    return
  }

  // 更严格的实例检查，添加 props.record 的检查
  if (
    !props.record?.id ||
    !vditor.value ||
    typeof vditor.value.setValue !== 'function' ||
    !vditor.value.vditor ||
    !vditor.value.vditor.currentMode
  ) {
    // 只在重试次数为0且组件仍挂载时尝试初始化
    if (retryCount === 0 && props.record?.id && isComponentMounted.value) {
      // 避免在正在初始化时重复初始化
      if (!isInitializing.value && height.value > 0) {
        initVditor()
        // 使用更短的延迟，并检查组件是否仍然挂载
        setTimeout(() => {
          if (isComponentMounted.value && retryCount < 2) {
            setValue(value, retryCount + 1)
          }
        }, 300)
      }
    }
    return
  }

  nextTick(() => {
    // 再次检查组件是否仍然挂载
    if (!isComponentMounted.value) {
      return
    }

    try {
      // 再次检查实例是否仍然有效
      if (vditor.value && typeof vditor.value.setValue === 'function') {
        vditor.value.setValue(value, true)
      }
    } catch (error) {
      console.warn('设置编辑器内容失败:', error)
    }
  })
}

const retryLoadVditor = () => {
  // 检查组件是否已挂载
  if (!isComponentMounted.value) {
    return
  }

  // 清理之前的编辑器实例
  destroyVditor()

  // 清除定时器
  if (vditorInitTimer) {
    clearTimeout(vditorInitTimer)
    vditorInitTimer = null
  }

  // 重置状态
  isInitializing.value = false
  vditorLoadError.value = false
  vditorLoading.value = false

  nextTick(() => {
    if (isComponentMounted.value && height.value > 0) {
      initVditor()
    }
  })
}

// 组件卸载时的清理工作
onBeforeUnmount(() => {
  // 标记组件已卸载
  isComponentMounted.value = false

  // 取消防抖函数的未完成调用
  debouncedInitVditor.cancel()

  // 清理 Vditor 编辑器实例
  destroyVditor()

  // 清理初始化定时器
  if (vditorInitTimer) {
    clearTimeout(vditorInitTimer)
    vditorInitTimer = null
  }

  // 重置初始化标志
  isInitializing.value = false
})

// 暴露方法给父组件使用
defineExpose({
  exportToWord,
})
</script>

<style scoped lang="scss">
.meeting-minutes {
  height: 100%;
  overflow: hidden;
  position: relative;
}

#vditor {
  height: 100%;
}

// 设置 Vditor 背景为透明
.meeting-minutes {
  :deep(.vditor) {
    background-color: transparent !important;

    // 覆盖 Vditor 内部的面板背景色变量
    --panel-background-color: transparent !important;
  }

  :deep(.vditor-content) {
    background-color: transparent !important;
  }

  :deep(.vditor-ir) {
    background-color: transparent !important;
  }

  :deep(.vditor-reset) {
    color: var(--text-primary);
    background-color: transparent !important;
    &[contenteditable='false'] {
      opacity: 1 !important;
      cursor: default !important;
    }

    // 修复列表样式问题 - 确保有序列表和无序列表正常显示
    ol,
    ul {
      margin: 1em 0;
      padding-left: 2em;
      list-style: revert; // 恢复默认的列表样式
    }

    ol {
      list-style-type: decimal; // 确保有序列表显示数字序号
    }

    ul {
      list-style-type: disc; // 确保无序列表显示圆点
    }

    li {
      margin: 0.5em 0;
      padding: 0;
      list-style: inherit; // 继承父元素的列表样式
    }
    p {
      text-indent: 2em;
      line-height: 30px;
    }

    // 修复黑暗模式下表格显示问题
    table {
      border-collapse: collapse;
      margin: 1em 0;
      width: 100%;
      background-color: transparent;

      th,
      td {
        padding: 8px 12px;
        text-align: left;
        border: 1px solid var(--border-dark);
        background-color: transparent;
        color: var(--text-primary);
      }

      th {
        font-weight: 600;
        background-color: var(--fill-light);
        color: var(--text-primary);
      }

      tbody tr:nth-child(even) td {
        background-color: var(--fill-light);
      }

      tbody tr:nth-child(odd) td {
        background-color: transparent;
      }
    }
  }
}

// 确保在黑暗主题下表格样式正确应用
:root.dark {
  .meeting-minutes {
    :deep(.vditor) {
      background-color: transparent !important;
      --panel-background-color: transparent !important;
    }

    :deep(.vditor-content) {
      background-color: transparent !important;
    }

    :deep(.vditor-ir) {
      background-color: transparent !important;
    }

    :deep(.vditor-reset) {
      background-color: transparent !important;

      table {
        th {
          background-color: var(--fill-dark);
          color: var(--text-primary);
          border-color: var(--border-dark);
        }

        td {
          color: var(--text-primary);
          border-color: var(--border-dark);
        }

        tbody tr:nth-child(even) td {
          background-color: var(--fill-dark);
        }

        tbody tr:nth-child(odd) td {
          background-color: var(--fill-blank);
        }
      }
    }
  }
}

.vditor-loading,
.vditor-error {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: color-mix(in srgb, var(--fill-base) 80%, transparent);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1001;

  .loading-content,
  .error-content {
    text-align: center;
    padding: 20px;
    border-radius: 8px;
    background-color: var(--bg-page);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);

    .loading-icon {
      font-size: 24px;
      margin-bottom: 10px;
      color: var(--color-primary);
      animation: rotate 1s linear infinite;
    }

    .error-icon {
      font-size: 24px;
      margin-bottom: 10px;
      color: var(--error-color);
    }

    p {
      margin: 0 0 15px 0;
      color: var(--text-primary);
      font-size: 14px;
    }
  }
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

// 暗黑模式适配
:root.dark {
  .vditor-loading,
  .vditor-error {
    background-color: rgba(0, 0, 0, 0.7);
  }
}
</style>
