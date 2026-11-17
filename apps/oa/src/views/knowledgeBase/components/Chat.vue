<template>
  <div class="flex h-full flex-col bg-(--fill-dark) px-[8px] pt-[12px]">
    <!-- 消息显示区 -->
    <div
      class="messages-container mb-4 flex-1 space-y-2 overflow-y-auto rounded-lg bg-(--fill-blank) p-[32px]"
      :class="{ '!p-[8px]': appStore.isMobile }"
      ref="chatContainer"
    >
      <div
        v-for="(msg, idx) in messages"
        :key="msg.id + '-' + idx"
        :class="{
          'text-right': msg.role == 'user',
        }"
      >
        <!-- 头像 复制 刷新 -->
        <div
          class="flex items-center"
          :class="
            msg.role === 'user'
              ? 'relative justify-end'
              : 'relative flex-wrap justify-start'
          "
        >
          <svg-icon
            icon-class="ai_avatar"
            size="36"
            color="var(--icon-primary)"
            class="mr-[12px]"
            v-if="msg.role === 'ai' || msg.role == 'assistant'"
          />
          <div class="flex items-center">
            <Button
              type="info"
              text
              size="small"
              @click="handleRefresh(msg, idx)"
              class="!p-[8px]"
              v-if="msg.role == 'ai' || msg.role == 'assistant'"
            >
              <svg-icon
                icon-class="refresh"
                size="16"
                color="var(--icon-primary)"
              />
            </Button>

            <Button
              type="info"
              size="small"
              text
              @click="copyToClipboard(msg)"
              class="!ml-0 !p-[8px]"
            >
              <svg-icon
                icon-class="copy3"
                size="14"
                color="var(--icon-primary)"
              />
            </Button>

            <Button
              type="info"
              size="small"
              class="!ml-0 !p-[8px]"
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
          <Avatar
            :label="User.userInfo?.nickname"
            :size="36"
            :src="User.userInfo?.avatar"
            v-if="msg.role === 'user'"
            class="ml-[12px] overflow-hidden !rounded-full"
          />
        </div>

        <!-- 内容 -->
        <div
          class="mt-[4px] inline-block"
          :class="[
            { 'ml-[48px]': msg.role === 'ai' || msg.role === 'assistant' },
            { 'mr-[48px] text-right': msg.role === 'user' },
            { '!m-0': appStore.isMobile },
          ]"
        >
          <div
            v-if="getThink(msg.content)"
            class="bg-(--fill-light) px-[10px]"
            :class="
              getContent(msg)
                ? 'rounded-t-lg pt-[12px]'
                : 'rounded-lg py-[12px]'
            "
          >
            <div
              class="border-l-[2px] border-(--border-lighter) pl-[10px] text-xs leading-[20px] text-(--text-regular)"
            >
              {{ getThink(msg.content) }}
            </div>
          </div>
          <div
            v-if="getContent(msg)"
            class="bg-(--fill-light) leading-[22px]"
            :class="[
              msg.role == 'user'
                ? 'rounded-lg px-[16px] py-[12px]'
                : 'rounded-b-lg p-[12px]',
              getThink(msg.content) ? 'chat-content' : 'rounded-lg',
              { 'pt-[12px]': msg.role != 'user' && !getThink(msg.content) },
            ]"
            :id="`content-${msg.id}`"
            v-html="getContent(msg, idx)"
          ></div>

          <div
            class="flex items-center justify-center rounded-lg bg-(--fill-light) px-[10px] py-[6px]"
            v-if="
              (msg.role == 'ai' || msg.role == 'assistant') &&
              !getThink(msg.content) &&
              !getContent(msg)
            "
          >
            <el-icon class="animate-spin"><Loading /></el-icon>
            <span class="ml-[6px]">知识库搜索中...</span>
          </div>
        </div>

        <!-- 文件列表 -->
        <div
          v-if="msg.role == 'ai' || msg.role == 'assistant'"
          class="mt-[12px] w-full pl-[48px]"
          :class="{ '!pl-0': appStore.isMobile }"
        >
          <div v-if="msg.reference && msg.reference.doc_aggs">
            <div
              class="mb-[12px] flex h-[56px] w-full items-center justify-between rounded-[8px] border border-(--border-dark) px-[16px] hover:text-(--primary-color)"
              v-for="(item, index) in msg.reference.doc_aggs"
              @click="handlePreview(item)"
              :key="item.doc_name + '-' + index"
            >
              <div class="flex max-w-[calc(100%-20px)] items-center">
                <svg-icon
                  :icon-class="getIcon(item.doc_name) || 'file'"
                  size="20"
                  color="var(--el-color-primary)"
                />
                <span
                  class="ml-[8px] w-full cursor-pointer overflow-hidden text-ellipsis whitespace-nowrap hover:text-(--primary-color)"
                >
                  {{ item.doc_name }}
                </span>
              </div>
              <div>
                <Button
                  class="rounded-lg text-center"
                  @click.stop="handleDownload(item)"
                  circle
                  text
                >
                  <el-icon><Download /></el-icon>
                </Button>
              </div>
            </div>
          </div>
        </div>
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

            <Button size="small" link circle @click="uploadVisible = false">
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
        class="absolute top-1/2 left-[10px] z-50 -translate-y-1/2 rounded-lg text-center transition"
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
        @keydown="handleKeyUp"
        type="textarea"
        show-word-limit
        :autosize="{ minRows: 1, maxRows: 10 }"
        placeholder="输入内容..."
        size="large"
        class="flex-1 rounded-lg"
        :class="{ 'show-upload': uploadVisible }"
      />

      <Button
        class="!hover:bg-(--bg-page) absolute top-1/2 right-[60px] -translate-y-1/2 rounded-lg !border-none text-center transition"
        @click="handleClear"
        circle
      >
        <svg-icon icon-class="扫把" size="16" color="var(--icon-primary)" />
      </Button>

      <Button
        class="!hover:bg-(--bg-page) absolute top-1/2 right-[20px] -translate-y-1/2 rounded-lg !border-none !bg-(--bg-page) text-center transition"
        @click="sendMessage"
        circle
        :disabled="!DataBaseStore.checkedDataIdList.length"
      >
        <svg-icon
          icon-class="top"
          size="16"
          :color="
            !DataBaseStore.checkedDataIdList.length
              ? 'var(--text-placeholder)'
              : 'var(--icon-primary)'
          "
          v-if="!loading"
        />
        <el-icon class="animate-spin" v-else><Loading /></el-icon>
      </Button>
    </div>

    <div
      class="chat-popover chat-content"
      :class="{ 'chat-popover-mobile': appStore.isMobile }"
      id="chat-popover"
      v-if="showPopover"
      @click.stop
    >
      <div v-html="popoverHtml"></div>
      <div class="flex items-center">
        <div
          class="mb-[12px] h-[56px] w-full rounded-[8px] border border-(--border-dark)"
        >
          <div
            class="ml-[8px] flex h-full flex-1 cursor-pointer items-center px-[16px] hover:text-(--primary-color)"
            @click="handlePreview(popoverData)"
          >
            <svg-icon
              :icon-class="getIcon(popoverData?.document_name) || 'file'"
              size="20"
              color="var(--el-color-primary)"
            />
            {{ popoverData.document_name }}
          </div>
        </div>
      </div>
    </div>

    <textarea
      v-model="copyText"
      rows="5"
      cols="5"
      ref="copyTextarea"
      class="fixed top-9999 left-9999"
    ></textarea>

    <!-- 预览 -->
    <Preview
      v-if="isChat"
      v-model:visible="previewVisible"
      :previewData="previewUrl"
      :defaultType="previewType"
      :title="previewTitle"
      show-watermark
    />
  </div>
</template>

<script setup lang="ts">
import { Close, Download, Loading } from '@element-plus/icons-vue'
import {
  accessRegDatasetFile,
  downloadRegDatasetFile,
  getFileIdByFileOutId,
} from '@oa/api/reg-dataset'
import Avatar from '@oa/components/Avatar.vue'
import { useAppStore, useDataBaseStore, useUserStore } from '@oa/store'
import eventbus from '@oa/utils/eventbus'
import { marked } from 'marked'

import { computed, nextTick, onMounted, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import { Button, Form, FormItem, Input, UploadList } from '@monorepo/ui'

import Preview from '../../documentManage/components/Preview.vue'
import { getIcon } from '../utils'

interface Message {
  id: string
  role: 'user' | 'ai' | 'assistant'
  content: string
  isHover: boolean
  isEnd?: boolean
  reference?: {
    doc_aggs?: any[]
    chunks?: any[]
  }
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
const DataBaseStore = useDataBaseStore()

const input = ref('')
const messages = ref<Message[]>(props.msgs)
watch([() => props.msgs], () => {
  messages.value = props.msgs
  console.log(messages.value, 'messages')
})
watch([() => messages.value], () => {
  emit('update:msgs', messages.value)
})

const isChat = ref(true)
onMounted(() => {
  eventbus.$on('tab-change', (tab: string) => {
    console.log(tab, 'tab')
    if (tab === 'chat') {
      isChat.value = true
    } else {
      isChat.value = false
    }
  })
})

const copyText = ref('')

const loading = computed(() => {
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
  if (!DataBaseStore.checkedDataIdList.length) {
    ElMessage.warning('请先选择知识库')
    return
  }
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

/**
 * 将引用标记转为可点击序号
 * 兼容旧格式 ##数字$$ 与新模型格式 [ID:数字]
 */
function removeReferences(text: string, index?: number): string {
  const toBtn = (_: string, id: string) =>
    `<span class="chat-popover-btn" onclick="handlePopover(${id}, ${index}, event)">${id}</span>`

  return text
    .replace(/##(\d+)\$\$/g, toBtn)
    .replace(/\[ID:(\d+)\]/gi, toBtn)
}

const popoverHtml = ref('')
const popoverData = ref<any>({})
const showPopover = ref(false)
// @ts-ignore
window.handlePopover = async (id, index, event, options = {}) => {
  const msg = props.msgs[index]
  if (!msg || loading.value) return
  showPopover.value = true
  // 文章上下文
  let content: any = ''

  try {
    if (Array.isArray(msg.reference)) {
      popoverData.value = msg.reference[id] || {}
      content = marked(msg.reference[id].content)
    } else {
      if (msg.reference?.chunks) {
        const chunks: any = msg.reference.chunks[id]
        popoverData.value = chunks || {}
        if (chunks?.content) {
          content = marked(chunks.content)
        } else {
          showPopover.value = false
          content = ''
          return
        }
      }
    }
    nextTick(() => {
      // @ts-ignore

      // 阻止默认行为和冒泡
      event.preventDefault()
      event.stopPropagation()

      // 获取触发元素
      const targetElement = event.target

      // 获取元素位置信息
      const rect = targetElement.getBoundingClientRect()

      // 1. 创建弹窗元素
      const popover = document.getElementById('chat-popover') as HTMLElement
      // @ts-ignore

      popoverHtml.value = `<pre>${content}</pre>`

      // 3. 添加默认样式
      Object.assign(popover.style, {
        position: 'fixed',
        backgroundColor: 'var(--fill-blank, var(--fill-dark))',
        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.18)',
        border: '1px solid var(--border-dark)',
        borderRadius: '8px',
        padding: '12px 16px',
        zIndex: '9999',
        maxWidth: '40%',
        maxHeight: '40%',
        whiteSpace: 'pre-wrap',
        overflowY: 'auto',
        color: 'var(--text-primary)',
        minWidth: '100px',
        transition: 'opacity 0.2s ease-in-out',
        opacity: '0',
        visibility: 'hidden',
      })

      // 5. 添加到body
      document.body.appendChild(popover)

      // 6. 计算并设置位置（居中在元素上方）
      const setPosition = () => {
        const popoverRect = popover.getBoundingClientRect()
        const top = rect.top - popoverRect.height - 10 // 距离元素顶部10px
        const left = rect.left + rect.width / 2 - popoverRect.width / 2

        // 确保弹窗不会超出视口边界
        const adjustedTop = Math.max(10, top)
        const adjustedLeft = Math.max(
          10,
          Math.min(left, window.innerWidth - popoverRect.width - 10)
        )

        popover.style.top = `${adjustedTop}px`
        popover.style.left = `${adjustedLeft}px`
      }
      setPosition()

      setTimeout(() => {
        setPosition()
      }, 10)

      // 添加小三角形指示
      const arrow = document.createElement('div')
      arrow.className = 'chat-popover-arrow'
      Object.assign(arrow.style, {
        position: 'absolute',
        bottom: '-6px',
        left: '50%',
        transform: 'translateX(-50%)',
        width: '0',
        height: '0',
        borderLeft: '6px solid transparent',
        borderRight: '6px solid transparent',
        borderTop: '6px solid var(--fill-blank, var(--fill-dark))',
      })
      popover.appendChild(arrow)

      // 7. 显示弹窗（使用延迟以确保过渡效果）
      setTimeout(() => {
        popover.style.visibility = 'visible'
        popover.style.opacity = '1'
      }, 10)

      // 8. 点击外部关闭弹窗
      const closePopover = (e: any) => {
        if (!popover.contains(e.target) && e.target !== targetElement) {
          popover.style.opacity = '0'

          // 等待过渡动画完成后移除元素
          setTimeout(() => {
            showPopover.value = false
          }, 200)
        }
      }

      // 延迟添加事件，避免立即触发
      setTimeout(() => {
        document.addEventListener('click', closePopover)
      }, 100)

      // 9. 添加关闭方法
      // @ts-ignore
      popover.close = () => {
        popover.style.opacity = '0'
        setTimeout(() => {
          showPopover.value = false
        }, 200)
      }
    })
  } catch (error) {
    console.log(error, 'error')
  }
}

const getContent = (msg: Message, index?: number) => {
  if (msg.role == 'user') {
    return msg.content
  }

  const cleanedText = msg.content.replace(/<think>[\s\S]*?<\/think>/g, '')
  if (cleanedText) {
    return marked(removeReferences(cleanedText, index))
  } else if (msg.content.includes('<think>')) {
    return ''
  }

  return marked(msg.content)
}

function handleRefresh(msg: Message, index: number) {
  if (!DataBaseStore.checkedDataIdList.length) {
    ElMessage.warning('请先选择知识库')
    return
  }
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

function handleKeyUp(e: KeyboardEvent) {
  // Shift + Enter 换行
  if (e.key === 'Enter' && e.shiftKey) {
    e.preventDefault()
    input.value += '\n'
    return
  }
  // Enter 发送消息
  if (e.key === 'Enter') {
    e.preventDefault()
    sendMessage()
  }
}

const handleDownload = async (item: any) => {
  const res: any = await downloadRegDatasetFile({
    fileOutId: item.doc_id,
  })
  const url = window.URL.createObjectURL(new Blob([res.data]))
  const a = document.createElement('a')
  a.href = url
  a.download = item.doc_name
  a.click()
}

const previewUrl = ref('')
const previewVisible = ref(false)
const previewType = ref('pdf')
const previewTitle = ref('')
const handlePreview = async (item: any) => {
  const type = getIcon(item.doc_name || item.document_name)
  if (!type) {
    ElMessage.info('该类型文件暂不支持预览')
    // handleDownload(item)
    return
  }
  const fileOutId = item.doc_id || item.document_id
  const fileIdRes: any = await getFileIdByFileOutId(fileOutId)
  const fileId = fileIdRes?.info
  if (!fileId) {
    ElMessage.warning('获取文件标识失败')
    return
  }

  const res: any = await accessRegDatasetFile(fileId)
  // @ts-ignore
  const url = window.URL.createObjectURL(new Blob([res.data]))
  previewUrl.value = url
  previewVisible.value = true

  previewType.value = type
  previewTitle.value = item.doc_name || item.document_name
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
    border-radius: 8px;
    background-color: var(--fill-base);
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

:deep(.chat-popover-btn) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 16px;
  height: 16px;
  padding: 0 5px;
  margin: 0 1px 0 4px;
  border: 1px solid color-mix(in srgb, var(--primary-color) 35%, transparent);
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  line-height: 1;
  vertical-align: 0.12em;
  color: var(--primary-color);
  background-color: color-mix(in srgb, var(--primary-color) 16%, transparent);
  cursor: pointer;
  user-select: none;
  transition:
    color 0.15s ease,
    border-color 0.15s ease,
    background-color 0.15s ease;

  &:hover {
    color: var(--text-white, #fff);
    border-color: var(--primary-color);
    background-color: var(--primary-color);
  }
}
</style>

<style lang="scss">
.chat-popover {
  color: var(--text-primary);

  * {
    color: inherit;
    white-space: pre-wrap;
    word-break: break-all;
    font-size: 13px;
    line-height: 1.6;
  }

  pre {
    margin: 0;
    font-family: inherit;
  }
}

.chat-popover-mobile {
  left: 10px !important;
  width: calc(100% - 20px) !important;
  max-width: calc(100% - 20px) !important;
}
</style>
