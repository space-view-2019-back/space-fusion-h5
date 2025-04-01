<template>
  <div>
    <el-upload
      ref="fileupload"
      :auto-upload="false"
      :show-file-list="false"
      action=""
      accept=".svg"
      :limit="1"
      :on-change="onFileSelect"
      :multiple="false"
      :on-exceed="() => {}"
    >
      <template #trigger>
        <div style="display: none"></div>
      </template>
    </el-upload>
    <Button
      @click="handleUpload"
      :class="{
        'active-button': active,
      }"
      :disabled="disabled"
    >
      <div v-html="svgContent"></div>
    </Button>
  </div>
</template>

<script lang="ts" setup>
import { ref, watchEffect } from 'vue'

import { ElUpload } from 'element-plus'

import Button from '../Button/index.vue'

const props = defineProps({
  disabled: {
    type: Boolean,
    default: false,
  },
  icon: {
    type: String,
    default: `<svg width="15" height="13" viewBox="0 0 15 13" xmlns="http://www.w3.org/2000/svg">
      <path d="M14.169 6.23946L8.33028 0.601992C7.0871 -0.752489 5.91423 0.601992 5.91423 0.601992L0.0755147 6.03808C-0.367517 7.73512 1.28349 7.24615 1.28349 7.24615L6.1156 2.81677C7.23872 1.69424 8.12894 2.81677 8.12894 2.81677L13.1624 7.44751C14.6551 7.74791 14.169 6.23946 14.169 6.23946Z" />
      <path d="M7.92737 4.02276C7.92737 4.02276 7.025 3.25084 6.31679 4.02276L1.68604 8.25088V11.6736C1.68604 11.6736 1.89163 11.976 2.29002 12.0763C2.47761 12.0495 5.71278 12.0763 5.71278 12.0763V9.86158C5.71278 9.86158 5.68387 9.70308 5.91404 9.66021H8.33009C8.33009 9.66021 8.50748 9.53004 8.53146 9.86158V12.0763H11.7529C11.7529 12.0763 12.2767 12.1398 12.357 11.6735V8.25088L7.92737 4.02276Z" />
      </svg>
    `,
  },
  active: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['selectIcon'])

const fileupload = ref<any>(null)
const svgContent = ref<string>('') // 解析的 SVG 字符串内容

watchEffect(() => {
  svgContent.value = props.icon
})

const handleUpload = () => {
  // 获取el-upload组件内部的input元素并模拟点击
  const uploadEl = fileupload.value?.$el.querySelector('input[type="file"]')
  if (uploadEl) {
    uploadEl.click()
  }
}

// 处理文件选择
const onFileSelect = (file: any) => {
  // 检查文件类型
  if (file && file.raw.type === 'image/svg+xml') {
    // 检查文件大小（20KB限制）
    if (file.size > 1024 * 20) {
      console.error('文件大小不能超过20KB')
      return
    }

    const reader = new FileReader()
    reader.onload = (e) => {
      const rawSvg = e.target?.result as string // 获取文件内容
      svgContent.value = removeColors(rawSvg) // 删除颜色代码
      emit('selectIcon', svgContent.value) // 触发 selectIcon 事件
    }
    reader.readAsText(file.raw) // 读取文件内容为文本
  } else {
    svgContent.value = '' // 清空内容
    console.error('请选择一个有效的 SVG 文件') // 输出错误信息
  }
}

// 删除颜色代码的函数
const removeColors = (svg: string): string => {
  // 正则表达式删除 fill 和 stroke 属性及其值
  return svg.replace(
    /(fill\s*=\s*["'][^"']*["'])|(stroke\s*=\s*["'][^"']*["'])/g,
    ''
  )
}
</script>

<style lang="scss" scoped>
:deep(.el-upload) {
  display: none;
}

:deep(.el-button) {
  width: 32px;
  height: 32px;
  padding: 0;
  background-color: transparent !important;
  border-color: #565656 !important;
  border-radius: 50% !important;

  svg {
    fill: #8e8e8e;
  }
}

:deep(.active-button.el-button) {
  background-color: var(--primary-color) !important;
  border-color: var(--primary-color) !important;

  svg {
    fill: var(--fill-blank);
  }
}
</style>
