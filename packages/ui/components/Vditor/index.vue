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

const vditor = shallowRef<any>(null)

const props = defineProps<{
  modelValue?: string // 新增：用于v-model绑定
  save?: () => void
  uploadFileApi?: (file: File) => Promise<{ status: boolean; info: any }>
  height?: number
  theme?: string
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
    mode: 'ir',
    // 新增：监听内容变化
    input: (value: string) => {
      emit('update:modelValue', value)
    },
    after: () => {
      // 初始化完成后设置初始值
      vditor.value?.setValue(props.modelValue)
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
    // 图片上传配置
    upload: {
      accept: 'image/*',
      max: 2 * 1024 * 1024, // 限制图片大小为2MB
      fieldName: 'file',
      url: '/dummy', // 这个URL不会被使用，因为我们使用handler来处理
      error(msg) {
        console.error('Upload error:', msg)
        ElMessage.error('图片上传失败')
      },
      handler: async (files: File[]) => {
        if (!props.uploadFileApi) {
          return '暂不支持上传'
        }

        try {
          const promises = files.map(async (file) => {
            return props.uploadFileApi?.(file) || ''
          })

          const urls = await Promise.all(promises)
          files.forEach((file, index) => {
            vditor.value?.insertValue(`![${file.name}](${urls[index]})`)
          })
          return '上传成功'
        } catch (error) {
          console.error('图片上传失败:', error)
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
  () => {
    vditor.value.setValue(props.modelValue || '')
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
