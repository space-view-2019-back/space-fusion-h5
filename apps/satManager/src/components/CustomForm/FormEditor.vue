<template>
  <div>
    <Editor
      v-model="_value"
      :editorStyle="editorStyle"
      :placeholder="placeholder"
      class="transition-all duration-300"
      id="Editor"
    >
      <template #toolbar>
        <slot name="toolbar"></slot>
      </template>
    </Editor>
  </div>
</template>

<script setup lang="ts">
import Editor from 'primevue/editor'

import { nextTick, onMounted, ref, watch } from 'vue'

type Props = {
  modelValue?: any
  editorStyle?: string
  placeholder?: string
  maxHeight?: number
  height?: number
}
const props = withDefaults(defineProps<Props>(), {
  editorStyle: '',
  placeholder: '',
  maxHeight: 0,
  height: 136,
})

const Emits = defineEmits(['update:modelValue', 'newTree'])

const _value = ref('')

watch(
  () => props.modelValue,
  (newValue) => {
    _value.value = newValue
    if (props.maxHeight) {
      nextTick(() => {
        adjustHeight()
      })
    }
  }
)

onMounted(() => {
  adjustHeight()
})

function adjustHeight() {
  const parent = document.getElementById('Editor')
  if (parent) {
    const content = document.querySelector('#Editor .ql-editor') as HTMLElement
    const toolbar = document.querySelector(
      '#Editor .p-editor-toolbar'
    ) as HTMLElement

    const editor = document.querySelector(
      '#Editor .p-editor-content'
    ) as HTMLElement

    const children = Array.from(parent.getElementsByTagName('p'))

    if (!content || !editor || !toolbar) {
      return setTimeout(() => {
        adjustHeight()
      }, 10)
    }

    let totalHeight = 0

    for (const child of children) {
      totalHeight += child.clientHeight
      // 如果总高度超过 props.height直接停止计算
      if (totalHeight > props.height) {
        break
      }
    }

    if (totalHeight > props.height * 0.8) {
      content.style.height = props.maxHeight + 'px'
      parent.style.height = props.maxHeight + toolbar.offsetHeight + 'px'
      editor.style.height = props.maxHeight + 'px'
    } else {
      editor.style.height = props.height + 'px'
      content.style.height = props.height + 'px'
      parent.style.height = props.height + toolbar.offsetHeight + 'px'
    }
  }
}

watch(_value, (newValue) => {
  Emits('update:modelValue', newValue)
})
</script>

<style scoped lang="scss">
:deep(.p-editor-content) {
  overflow: hidden;

  .ql-editor {
    img {
      width: 30%;
    }

    &::before {
      color: #8e8e8e;
    }
  }
}
</style>
