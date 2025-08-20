<template>
  <div class="relative" :style="{ height: height + 'px' }">
    <div id="vditor"></div>
    <div class="rigth-0 absolute top-[2px] right-4">
      <Button type="primary" size="default" @click="save">保存</Button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { uploadFileApi } from '@common/api/sat-basic/file'
import { getLogsApi, saveLogsUpdateApi } from '@common/api/sat-basic/System'
import { useAppStore, useThemeStore } from '@common/store'
import Vditor from 'vditor'
import 'vditor/dist/index.css'

import {
  computed,
  nextTick,
  onBeforeMount,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  watch,
} from 'vue'

import { ElMessage } from 'element-plus'

import { Button } from '@monorepo/ui'

const theme = useThemeStore()
const isDark = computed(() => theme.theme === 'dark')
const vditor = shallowRef<any>(null)
const appstore = useAppStore()

const height = computed(() => {
  return appstore.containerSize.height
})

// 新增一个ref存储初始内容
const initialContent = ref('')

onBeforeMount(async () => {
  const { status, info } = await getLogsApi()
  if (status) {
    // 将数据保存起来，等待组件挂载后再设置
    initialContent.value = info
  }
})

// 键盘事件处理函数
const handleKeyDown = (e: KeyboardEvent) => {
  // 检测是否为Ctrl+S
  if ((e.ctrlKey || e.metaKey) && e.key === 's') {
    e.preventDefault() // 阻止浏览器默认的保存行为
    save()
  }
}

onMounted(() => {
  vditor.value = new Vditor('vditor', {
    height: '100%',
    width: '100%',
    theme: isDark.value ? 'dark' : 'classic',
    mode: 'ir',
    // 大纲
    outline: {
      enable: true,
      position: 'left',
    },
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
        try {
          const promises = files.map(async (file) => {
            const result: any = await uploadFileApi(
              appstore.systemId || '',
              file
            )
            if (result.status) {
              return result.info
            } else {
              throw new Error('图片上传失败')
            }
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
    // toolbarConfig: {
    //   hide: true,
    // },
    // toolbar: [
    //   'emoji',
    //   'headings',
    //   'bold',
    //   'italic',
    //   'strike',
    //   'link',
    //   '|',
    //   'list',
    //   'ordered-list',
    //   'check',
    //   'outdent',
    //   'indent',
    //   '|',
    //   'quote',
    //   'line',
    //   'code',
    //   'inline-code',
    //   'insert-before',
    //   'insert-after',
    //   '|',
    //   'upload',
    //   'table',
    //   '|',
    //   'undo',
    //   'redo',
    //   '|',
    //   'fullscreen',
    //   'edit-mode',
    //   {
    //     name: 'more',
    //     toolbar: [
    //       'code-theme',
    //       'content-theme',
    //       'export',
    //       'outline',
    //       'preview',
    //       'devtools',
    //       'info',
    //       'help',
    //     ],
    //   },
    //   {
    //     name: '保存',
    //     tipPosition: 's',
    //     tip: '保存',
    //     className: 'right',
    //     icon: '<svg t="1589994565028" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2808" width="32" height="32"><path d="M506.6 423.6m-29.8 0a29.8 29.8 0 1 0 59.6 0 29.8 29.8 0 1 0-59.6 0Z" fill="#0F0F0F" p-id="2809"></path><path d="M717.8 114.5c-83.5 0-158.4 65.4-211.2 122-52.7-56.6-127.7-122-211.2-122-159.5 0-273.9 129.3-273.9 288.9C21.5 562.9 429.3 913 506.6 913s485.1-350.1 485.1-509.7c0.1-159.5-114.4-288.8-273.9-288.8z" fill="#FAFCFB" p-id="2810"></path><path d="M506.6 926c-22 0-61-20.1-116-59.6-51.5-37-109.9-86.4-164.6-139-65.4-63-217.5-220.6-217.5-324 0-81.4 28.6-157.1 80.6-213.1 53.2-57.2 126.4-88.8 206.3-88.8 40 0 81.8 14.1 124.2 41.9 28.1 18.4 56.6 42.8 86.9 74.2 30.3-31.5 58.9-55.8 86.9-74.2 42.5-27.8 84.3-41.9 124.2-41.9 79.9 0 153.2 31.5 206.3 88.8 52 56 80.6 131.7 80.6 213.1 0 103.4-152.1 261-217.5 324-54.6 52.6-113.1 102-164.6 139-54.8 39.5-93.8 59.6-115.8 59.6zM295.4 127.5c-72.6 0-139.1 28.6-187.3 80.4-47.5 51.2-73.7 120.6-73.7 195.4 0 64.8 78.3 178.9 209.6 305.3 53.8 51.8 111.2 100.3 161.7 136.6 56.1 40.4 88.9 54.8 100.9 54.8s44.7-14.4 100.9-54.8c50.5-36.3 108-84.9 161.7-136.6 131.2-126.4 209.6-240.5 209.6-305.3 0-74.9-26.2-144.2-73.7-195.4-48.2-51.9-114.7-80.4-187.3-80.4-61.8 0-127.8 38.5-201.7 117.9-2.5 2.6-5.9 4.1-9.5 4.1s-7.1-1.5-9.5-4.1C423.2 166 357.2 127.5 295.4 127.5z" fill="#141414" p-id="2811"></path><path d="M353.9 415.6m-33.8 0a33.8 33.8 0 1 0 67.6 0 33.8 33.8 0 1 0-67.6 0Z" fill="#0F0F0F" p-id="2812"></path><path d="M659.3 415.6m-33.8 0a33.8 33.8 0 1 0 67.6 0 33.8 33.8 0 1 0-67.6 0Z" fill="#0F0F0F" p-id="2813"></path><path d="M411.6 538.5c0 52.3 42.8 95 95 95 52.3 0 95-42.8 95-95v-31.7h-190v31.7z" fill="#5B5143" p-id="2814"></path><path d="M506.6 646.5c-59.6 0-108-48.5-108-108v-31.7c0-7.2 5.8-13 13-13h190.1c7.2 0 13 5.8 13 13v31.7c0 59.5-48.5 108-108.1 108z m-82-126.7v18.7c0 45.2 36.8 82 82 82s82-36.8 82-82v-18.7h-164z" fill="#141414" p-id="2815"></path><path d="M450.4 578.9a54.7 27.5 0 1 0 109.4 0 54.7 27.5 0 1 0-109.4 0Z" fill="#EA64F9" p-id="2816"></path><path d="M256 502.7a32.1 27.5 0 1 0 64.2 0 32.1 27.5 0 1 0-64.2 0Z" fill="#EFAFF9" p-id="2817"></path><path d="M703.3 502.7a32.1 27.5 0 1 0 64.2 0 32.1 27.5 0 1 0-64.2 0Z" fill="#EFAFF9" p-id="2818"></path></svg>',
    //     click() {
    //       save()
    //     },
    //   },
    // ],
  })

  // 添加键盘事件监听器
  document.addEventListener('keydown', handleKeyDown)

  // 确保vditor完全初始化后再设置内容
  nextTick(() => {
    if (initialContent.value) {
      setValue(initialContent.value)
    }
  })
})

// 在组件卸载前移除事件监听器
onBeforeUnmount(() => {
  document.removeEventListener('keydown', handleKeyDown)
})

const save = async () => {
  const { status } = await saveLogsUpdateApi(getValue())
  if (status) {
    ElMessage.success('保存成功')
  }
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

watch(isDark, () => {
  vditor.value?.setTheme(isDark.value ? 'dark' : 'classic')
})
</script>

<style lang="scss" scoped>
:deep(.vditor-reset) {
  color: var(--text-primary);
  &[contenteditable='false'] {
    opacity: 1 !important;
    cursor: default !important;
  }
}
</style>
