<template>
  <div class="flex h-full flex-col bg-(--fill-dark) px-[8px]">
    <!-- 消息显示区 -->
    <div
      class="messages-container mb-4 flex-1 space-y-2 overflow-y-auto rounded-lg bg-(--fill-blank) p-[44px]"
      ref="chatContainer"
    >
      <div
        v-for="(msg, idx) in messages"
        class="pb-[30px]"
        :key="msg.id + '-' + idx"
        :class="
          msg.role === 'user'
            ? 'relative flex justify-end'
            : 'relative flex justify-start'
        "
        @mouseenter="handleMouseEnter(msg, idx)"
        @mouseleave="handleMouseLeave(msg, idx)"
      >
        <Avatar
          label="AI"
          :size="30"
          v-if="msg.role === 'ai' || msg.role == 'assistant'"
          class="absolute top-0 left-0"
        />
        <div
          class="relative"
          :class="[
            'group flex min-h-[30px] min-w-[50px] items-center px-[10px] py-[6px]',
            msg.role === 'user' ? 'mr-[38px]' : 'ml-[38px]',

            appStore.isMobile ? 'max-w-[90%]' : 'max-w-[60%]',
          ]"
        >
          <div>
            <div
              v-if="getThink(msg.content)"
              class="rounded-lg px-[10px] py-[6px]"
            >
              <span class="text-(--text-placeholder)">
                {{ getThink(msg.content) }}
              </span>
            </div>
            <div
              class="rounded-lg bg-(--reply-color) px-[10px] py-[6px]"
              v-if="getContent(msg.content)"
              :id="`content-${msg.id}`"
              style="white-space: pre-wrap"
              :style="{
                'white-space': msg.role == 'user' ? 'normal' : 'pre-line',
              }"
              v-html="getContent(msg.content)"
              :components="componentMap"
            ></div>

            <div
              v-if="
                (msg.role == 'ai' || msg.role == 'assistant') &&
                !getThink(msg.content) &&
                !getContent(msg.content)
              "
            >
              <el-icon class="animate-spin"><Loading /></el-icon>
            </div>
          </div>

          <div
            v-if="msg.isHover"
            class="btns absolute bottom-[-30px] w-full min-w-[100px]"
            :class="{
              'right-0 flex justify-end': msg.role == 'user',
              'left-0': msg.role == 'ai',
            }"
          >
            <Button
              type="info"
              size="small"
              text
              @click="handleRefresh(msg, idx)"
              v-if="msg.role == 'ai' || msg.role == 'assistant'"
            >
              <svg-icon
                icon-class="refresh"
                size="16"
                color="var(--icon-primary)"
              />
            </Button>

            <Button type="info" size="small" text @click="copyToClipboard(msg)">
              <svg-icon
                icon-class="copy3"
                size="14"
                color="var(--icon-primary)"
              />
            </Button>

            <Button
              type="info"
              size="small"
              text
              v-if="msg.role == 'user'"
              @click="handleRefresh(msg, idx)"
            >
              <svg-icon
                icon-class="refresh"
                size="16"
                color="var(--icon-primary)"
              />
            </Button>
          </div>
        </div>
        <Avatar
          :label="User.userInfo?.nickname"
          :size="30"
          :src="User.userInfo?.avatar"
          v-if="msg.role === 'user'"
          class="absolute top-0 right-0"
        />
      </div>
    </div>
    <!-- 输入区 -->
    <div class="send-bar relative flex items-center space-x-2">
      <!-- 上传面板 -->
      <div
        class="upload-panel absolute top-0 left-0 w-full translate-y-[-100%] bg-(--fill-dark)"
        v-if="uploadVisible"
      >
        <div
          class="max-h-[500px] w-full overflow-hidden rounded-t-[8px] border border-b-0 border-(--border-dark)"
        >
          <div
            class="flex items-center justify-between bg-(--fill-light) px-[16px] py-[8px]"
          >
            <span>上传文件</span>

            <Button size="small" text circle @click="uploadVisible = false">
              <el-icon><Close /></el-icon>
            </Button>
          </div>

          <!-- 文件列表 -->
          <div>
            <Form
              :model="form"
              label-width="auto"
              label-position="left"
              ref="uploadFileRef"
            >
              <FormItem
                label=""
                prop="fileList"
                show-type="dialog"
                class="upload-file"
                id="upload-file"
              >
                <UploadList
                  v-model:file-list="form.fileList"
                  tip="请上传docx/excel/pdf文件"
                />
              </FormItem>
            </Form>
          </div>
        </div>
      </div>

      <Button
        class="absolute top-1/2 left-[10px] z-50 -translate-y-1/2 rounded-lg bg-blue-500 text-center text-white transition hover:bg-blue-600"
        @click="handleUpload"
        link
      >
        <svg-icon
          icon-class="linkoutlined"
          size="16"
          color="var(--icon-primary)"
        />
      </Button>

      <Input
        v-model="input"
        @keyup.enter="sendMessage"
        type="textarea"
        show-word-limit
        :autosize="{ minRows: 1, maxRows: 10 }"
        placeholder="用户输入内容..."
        size="large"
        class="flex-1 rounded-lg"
        :class="{ 'show-upload': uploadVisible }"
      />

      <Button
        class="absolute top-1/2 right-[60px] -translate-y-1/2 rounded-lg bg-blue-500 text-center text-white transition hover:bg-blue-600"
        @click="handleClear"
        circle
      >
        <svg-icon icon-class="扫把" size="16" color="var(--icon-primary)" />
      </Button>

      <Button
        class="absolute top-1/2 right-[20px] -translate-y-1/2 rounded-lg bg-blue-500 text-center text-white transition hover:bg-blue-600"
        @click="sendMessage"
        circle
      >
        <svg-icon
          icon-class="top"
          size="16"
          color="var(--icon-primary)"
          v-if="!loading"
        />
        <el-icon class="animate-spin" v-else><Loading /></el-icon>
      </Button>
    </div>

    <textarea
      v-model="copyText"
      rows="5"
      cols="5"
      ref="copyTextarea"
      class="fixed top-9999 left-9999"
    ></textarea>
  </div>
</template>

<script setup lang="ts">
import { Close, Loading } from '@element-plus/icons-vue'
import { marked } from 'marked'

import {
  computed,
  defineEmits,
  defineExpose,
  nextTick,
  ref,
  unref,
  watch,
} from 'vue'

import { ElMessage } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import { Button, Input } from '@monorepo/ui'
import { Form, FormItem, UploadList } from '@monorepo/ui'

import Avatar from '@/components/Avatar.vue'

import { useAppStore, useUserStore } from '@/store'

import Popover from './Popover.vue'

interface Message {
  id: string
  role: 'user' | 'ai' | 'assistant'
  content: string
  isHover: boolean
  isEnd?: boolean
}

const props = defineProps<{
  msgs: Message[]
  selectedId: string
}>()

const emit = defineEmits<{
  (e: 'update:msgs', msgs: Message[]): void
  (e: 'sendMessage', content: string): void
  // @ts-ignore
  (e: 'refresh', { msg, index }: { msg?: Message; index?: number }): void
}>()

const appStore = useAppStore()
const User = useUserStore()
const input = ref('')
const messages = ref<Message[]>(props.msgs)
watch([() => props.msgs], () => {
  messages.value = props.msgs
})
watch([() => messages.value], () => {
  emit('update:msgs', messages.value)
})

const copyText = ref('')

const loading = computed(() => {
  console.log(props.msgs, 'props.msgs')

  if (props.msgs.length > 0) {
    const _msg = props.msgs[props.msgs.length - 1]
    if (_msg.role === 'ai' && !_msg?.isEnd) {
      return true
    } else {
      return false
    }
  }
  return true
})

const chatContainer = ref<HTMLElement | null>(null)

const uploadVisible = ref(false)

const form = ref({
  fileList: [],
})

function scrollToBottom() {
  nextTick(() => {
    if (chatContainer.value) {
      chatContainer.value.scrollTop = chatContainer.value.scrollHeight
    }
  })
}

const copyTextarea = ref(null)

function copyToClipboard(text: Message) {
  const targets = document.querySelectorAll(`#content-${text.id}`)
  console.log(targets, 'targets')
  // 2. 提取并处理文本内容
  const contents = Array.from(targets).map((element) => {
    // 使用 innerText 保留换行和格式
    return element.innerText.trim() // 移除首尾空白
  })
  // 3. 合并内容（段落间用两个换行分隔）
  const combinedText = contents.join('\n\n')

  copyText.value = combinedText
  if (copyTextarea.value) {
    // 选中输入框的内容
    // 执行复制命令
    nextTick(() => {
      copyTextarea.value.select()
    })
    setTimeout(() => {
      document.execCommand('copy')
    }, 300)
    // 从文档中移除临时输入框
  }
  ElMessage.success('复制成功')
}

function sendMessage() {
  const content = input.value.trim()
  if (!content || loading.value) return
  emit('sendMessage', content)
  input.value = ''
  scrollToBottom()
}

const getThink = (text: string) => {
  // 使用正则表达式匹配<think>与</think>之间的内容
  const thinkRegex = /<think>([\s\S]*?)<\/think>/
  const match = text.match(thinkRegex)

  // 如果找到匹配，返回第一个捕获组（即标签之间的内容）
  if (match && match[1]) {
    return match[1]
  }

  // 没有找到匹配，返回null
  return null
}

// 组件映射表
const componentMap = {
  Popover: Popover,
}

/**
 * 移除字符串中所有以 ## 开头、以 $$ 结尾的引用标记
 * @param text 需要处理的字符串
 * @returns 移除了引用标记的字符串
 */
function removeReferences(text: string): string {
  // 正则表达式匹配 ##数字$$ 模式
  const referencePattern = /##\d+\$\$/g

  // 使用空字符串替换所有匹配项
  return text.replace(referencePattern, '')

  // 使用正则表达式匹配 ##数字$$ 模式
  // const regex = /##(\d+)\$\$/g

  // // 替换为 <span>数字</span>
  // return text.replace(
  //   regex,
  //   // '<span id="chat-popover-$1" class="chat-popover-btn" onclick="handlePopover($1)">$1</span>'
  //   '<span  ref="testRef"  v-click-outside="onClickOutside">$1</span>'
  // )
}

// // @ts-ignore
// window.handlePopover = function (id, event) {
//   // 阻止事件冒泡
//   if (event) {
//     event.preventDefault()
//     event.stopPropagation()
//   }

//   // 移除之前可能存在的弹窗
//   const existingPopover = document.getElementById('chat-popover')
//   if (existingPopover) {
//     document.body.removeChild(existingPopover)
//     return // 如果点击同一个元素，则只是关闭弹窗
//   }

//   const target = document.getElementById(`chat-popover-${id}`)
//   if (!target) return

//   // 创建弹窗元素
//   const popover = document.createElement('div')
//   popover.id = 'chat-popover'
//   popover.style.position = 'absolute'
//   popover.style.backgroundColor = 'white'
//   popover.style.border = '1px solid #ddd'
//   popover.style.borderRadius = '12px'
//   popover.style.padding = '8px'
//   popover.style.boxShadow = '0 2px 10px rgba(0,0,0,0.2)'
//   popover.style.zIndex = '1000'
//   popover.style.minWidth = '150px'
//   popover.style.maxWidth = '300px'
//   popover.style.textAlign = 'center'
//   popover.innerHTML = `<div>ID: ${id} 的弹窗内容</div>`

//   // 添加到body
//   document.body.appendChild(popover)

//   // 计算位置 - 在元素的中上方
//   const rect = target.getBoundingClientRect()

//   // 先添加到DOM，这样才能获取其实际宽度
//   document.body.appendChild(popover)
//   const popoverWidth = popover.offsetWidth
//   const popoverHeight = popover.offsetHeight

//   // 计算居中位置
//   let leftPos = rect.left + rect.width / 2 - popoverWidth / 2
//   let topPos = rect.top - popoverHeight - 10 // 在元素上方10px

//   // 确保弹窗不会超出视口边界
//   if (leftPos < 10) leftPos = 10
//   if (leftPos + popoverWidth > window.innerWidth - 10) {
//     leftPos = window.innerWidth - popoverWidth - 10
//   }

//   // 如果上方空间不足，则显示在元素下方
//   if (topPos < 10) {
//     topPos = rect.bottom + 10
//   }

//   popover.style.left = `${leftPos}px`
//   popover.style.top = `${topPos}px`

//   // 添加小箭头指向目标元素
//   const arrow = document.createElement('div')
//   arrow.style.position = 'absolute'
//   arrow.style.width = '12px'
//   arrow.style.height = '12px'
//   arrow.style.backgroundColor = 'white'
//   arrow.style.transform = 'rotate(45deg)'
//   arrow.style.boxShadow = '1px 1px 1px rgba(0,0,0,0.1)'

//   // 箭头位置根据弹窗在元素上方还是下方决定
//   if (topPos <= rect.top) {
//     // 弹窗在上方，箭头在下方
//     arrow.style.bottom = '-6px'
//     arrow.style.left = `${popoverWidth / 2 - 6}px`
//     arrow.style.boxShadow = '1px 1px 1px rgba(0,0,0,0.1)'
//   } else {
//     // 弹窗在下方，箭头在上方
//     arrow.style.top = '-6px'
//     arrow.style.left = `${popoverWidth / 2 - 6}px`
//     arrow.style.boxShadow = '-1px -1px 1px rgba(0,0,0,0.1)'
//   }

//   popover.appendChild(arrow)

//   // 点击其他地方关闭弹窗
//   const closePopover = function (e: any) {
//     const popoverElement = document.getElementById('chat-popover')
//     if (
//       popoverElement &&
//       !popoverElement.contains(e.target) &&
//       e.target.id !== `chat-popover-${id}`
//     ) {
//       document.body.removeChild(popoverElement)
//       document.removeEventListener('click', closePopover)
//     }
//   }

//   // 延迟添加事件监听，以防止立即触发
//   setTimeout(() => {
//     document.addEventListener('click', closePopover)
//   }, 1000)
// }

// const str = cleanedText.replace(
//   /##0\$\$/g,
//   "[component:Popover data={id:123, name:'高级笔记本', price:9999, features:['8GB内存','512GB存储']} inStock=true]"
// )
const getContent = (content: string) => {
  const cleanedText = content.replace(/<think>[\s\S]*?<\/think>/g, '')
  if (cleanedText) {
    return marked(removeReferences(cleanedText))
  } else if (content.includes('<think>')) {
    return ''
  }

  return marked(content)
}
function handleMouseEnter(msg: Message, idx: number) {
  msg.isHover = true
}

function handleMouseLeave(msg: Message, idx: number) {
  msg.isHover = false
}

function handleRefresh(msg: Message, index: number) {
  emit('refresh', {
    msg,
    index,
  })
}

function handleUpload() {
  // uploadVisible.value = !uploadVisible.value
  ElMessage.warning('功能开发中...')
}

function handleClear() {
  input.value = ''
}

defineExpose({
  scrollToBottom,
})
</script>

<style scoped lang="scss">
.messages-container {
  border-radius: 8px;
  border: 1px solid var(--border-dark);
}

:deep(.btns) {
  button {
    margin-left: 0;
  }
}

:deep(.send-bar) {
  .el-textarea__inner {
    padding: 15px;
    min-height: 50px !important;
    padding-left: 35px;
    box-shadow: none !important;
    border: 1px solid var(--border-dark);
  }
}

:deep(.el-textarea) {
  margin-right: 0 !important;
}

:deep(.show-upload) {
  .el-textarea__inner {
    border-top-right-radius: 0 !important;
    border-top-left-radius: 0 !important;
  }
}
</style>
