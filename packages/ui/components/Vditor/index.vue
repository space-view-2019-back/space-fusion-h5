<template>
  <div class="vditor-container" :style="{ height: height + 'px' }">
    <div id="vditor"></div>
  </div>
</template>

<script setup lang="ts">
import Vditor from 'vditor'
import 'vditor/dist/index.css'

import { nextTick, onBeforeUnmount, onMounted, shallowRef, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { uploadFileApi } from '../../../../apps/common/api/sat-basic/file'

const vditor = shallowRef<any>(null)

const props = defineProps<{
  modelValue?: string // 新增：用于v-model绑定
  save?: () => void
  height?: number
  theme?: string
  systemId?: string
  disabled?: boolean
}>()

// 新增：定义emit事件
const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

// 键盘事件处理函数
const handleKeyDown = (e: KeyboardEvent) => {
  // 检测是否为Ctrl+S
  if ((e.ctrlKey || e.metaKey) && e.key === 's') {
    e.preventDefault() // 阻止浏览器默认的保存行为
    props.save && props.save()
  }
}

onMounted(() => {
  vditor.value = new Vditor('vditor', {
    height: '100%',
    width: '100%',
    theme: props.theme === 'dark' ? 'dark' : 'classic',
    // 设置语言为中文
    lang: 'zh_CN',
    // 新增：监听内容变化
    input: (value: string) => {
      emit('update:modelValue', value)
    },
    toolbarConfig: {
      hide: props.disabled,
    },
    after: () => {
      // 初始化完成后设置初始值
      vditor.value?.setValue(props.modelValue || '')

      nextTick(() => {
        // 检查实例是否仍然有效
        if (vditor.value && typeof vditor.value.disabled === 'function') {
          try {
            // 非创建者 或者 分享页面 设置编辑器为只读模式
            if (props.disabled) {
              vditor.value.disabled()
            }
          } catch (error) {
            console.warn('设置编辑器只读模式失败:', error)
          }
        }
      })
    },
    // 大纲
    outline: {
      enable: false,
      position: 'left',
    },
    cdn:
      window.location.origin + window.location.pathname
        ? window.location.pathname.slice(0, -1)
        : '',
    // 工具栏配置，只保留图片上传
    toolbar: [
      'emoji',
      'headings',
      'bold',
      'italic',
      'strike',
      'link',
      '|',
      'list',
      'ordered-list',
      'check',
      'outdent',
      'indent',
      '|',
      'quote',
      'line',
      'code',
      'inline-code',
      'insert-before',
      'insert-after',
      '|',
      {
        name: 'upload',
        tipPosition: 's',
        tip: '上传图片',
      },
      'table',
      '|',
      'undo',
      'redo',
      '|',
      'fullscreen',
      'edit-mode',
      {
        name: 'more',
        toolbar: [
          'both',
          'code-theme',
          'content-theme',
          'export',
          'outline',
          'preview',
          'devtools',
          'info',
          'help',
        ],
      },
    ],
    // 图片上传配置，限制只能上传图片
    upload: {
      accept: 'image/*', // 只接受图片文件
      max: 5 * 1024 * 1024, // 限制图片大小为5MB
      fieldName: 'file',
      url: '/dummy', // 这个URL不会被使用，因为我们使用handler来处理
      error(msg) {
        console.error('Upload error:', msg)
        ElMessage.error('图片上传失败')
      },
      handler: async (files: File[]) => {
        // 验证文件类型，确保只上传图片
        const imageFiles = files.filter((file) =>
          file.type.startsWith('image/')
        )
        if (imageFiles.length !== files.length) {
          ElMessage.error('请上传图片文件')
          return '请上传图片文件'
        }

        try {
          const promises = imageFiles.map(async (file) => {
            return uploadFileApi(props.systemId || '', file)
          })

          const urls = await (
            await Promise.all(promises)
          ).map((item) => item.info)

          imageFiles.forEach((file, index) => {
            if (urls[index]) {
              vditor.value?.insertValue(`![${file.name}](${urls[index]})`)
            }
          })
          ElMessage.success('图片上传成功')
          return '上传成功'
        } catch (error) {
          console.error('图片上传失败:', error)
          ElMessage.error('图片上传失败')
          return '上传失败'
        }
      },
    },
  })
  // 添加键盘事件监听器
  document.addEventListener('keydown', handleKeyDown)
})

// 在组件卸载前移除事件监听器
onBeforeUnmount(() => {
  document.removeEventListener('keydown', handleKeyDown)
  vditor.value?.destroy()
})

// 新增：监听modelValue变化
watch(
  () => props.modelValue,
  (newValue) => {
    // 只有当新值与当前编辑器内容不同时才更新，避免光标跳转
    if (vditor.value && vditor.value.getValue() !== (newValue || '')) {
      vditor.value.setValue(newValue || '')
    }
  }
)

const save = async () => {
  props.save?.()
}

const getValue = () => {
  return vditor.value?.getValue()
}

const setValue = (value: string) => {
  // 确保vditor实例已经完全初始化
  if (vditor.value && typeof vditor.value.setValue === 'function') {
    nextTick(() => {
      vditor.value.setValue(value)
    })
  }
}

const setToolbarConfig = (hide: boolean) => {
  nextTick(() => {
    vditor.value?.updateToolbarConfig({
      hide,
    })
  })
}

const setEditorDisabled = (disabled: boolean) => {
  nextTick(() => {
    if (disabled) {
      vditor.value?.disabled()
    } else {
      vditor.value?.enable()
    }
  })
}

watch(
  () => props.theme,
  () => {
    vditor.value?.setTheme(props.theme === 'dark' ? 'dark' : 'classic')
  }
)

// 导出方法供父组件调用
defineExpose({
  getValue,
  setValue,
  setToolbarConfig,
  setEditorDisabled,
  save,
})
</script>

<style lang="scss" scoped>
.vditor-container {
  position: relative;
  width: 100%;
  height: 100%;
}

:deep(.vditor-reset) {
  color: var(--text-primary);
  &[contenteditable='false'] {
    opacity: 1 !important;
    cursor: default !important;
  }
}
</style>
