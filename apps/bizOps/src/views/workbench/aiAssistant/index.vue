<template>
  <div class="ai-page">
    <div class="page-card head">
      <div class="head-left">
        <div class="icon-wrap">
          <el-icon :size="22"><ChatDotRound /></el-icon>
        </div>
        <div>
          <div class="eyebrow">我的工作台</div>
          <h2 class="page-title">AI 智能助手</h2>
          <p class="muted">经管助手 · 可咨询经营、项目、审批等问题</p>
        </div>
      </div>
      <el-button
        :icon="RefreshRight"
        :disabled="!iframeSrc"
        @click="reloadChat"
      >
        刷新会话
      </el-button>
    </div>

    <div ref="chatRef" class="chat" :style="chatStyle">
      <iframe
        v-if="iframeSrc"
        :key="frameKey"
        ref="frameRef"
        class="chat-frame"
        :src="iframeSrc"
        title="经管助手"
        allow="microphone; clipboard-write"
        @load="applyAgentEmbedStyle"
      ></iframe>
      <div v-else class="chat-empty">
        {{
          assistantBaseUrl
            ? '登录后可使用经管助手'
            : '未配置经管助手地址（VITE_AI_ASSISTANT_BIZ_OPS_URL）'
        }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ChatDotRound, RefreshRight } from '@element-plus/icons-vue'

import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

import { useAiAssistant } from '@/hooks/useAiAssistant'

const { assistantBaseUrl, iframeSrc } = useAiAssistant()
const frameKey = ref(0)

const reloadChat = () => {
  frameKey.value += 1
}

/** 嵌入式 agent 应用的容器查询断点，内部视口跨过这些宽度会切换布局档位 */
const AGENT_LAYOUT_BREAKPOINTS = [1600, 1024, 560]
const MAX_CHAT_ZOOM = 1.15

/**
 * 缩放后 iframe 内部视口等于容器宽除以倍率，一旦跨过 agent 的断点，agent 会切到
 * 更窄的布局档位，卡片反而比不缩放时更小，因此倍率上限取容器宽与档位阈值的比值。
 */
const calcChatZoom = (containerWidth: number) => {
  const breakpoint = AGENT_LAYOUT_BREAKPOINTS.find(
    (value) => containerWidth >= value
  )
  if (!breakpoint) return 1
  return Math.min(
    MAX_CHAT_ZOOM,
    Math.max(1, (containerWidth / breakpoint) * 0.99)
  )
}

const chatRef = ref<HTMLElement>()
const chatZoom = ref(1)
const chatStyle = computed(() => ({ '--chat-zoom': String(chatZoom.value) }))

let chatObserver: ResizeObserver | undefined

onMounted(() => {
  if (!chatRef.value) return
  chatObserver = new ResizeObserver(([entry]) => {
    const width = entry?.contentRect.width ?? 0
    if (width > 0) chatZoom.value = calcChatZoom(width)
  })
  chatObserver.observe(chatRef.value)
})

onBeforeUnmount(() => {
  chatObserver?.disconnect()
})

/**
 * 嵌入模式样式：把 agent 应用壳层的灰底换成白底，去掉卡片描边与阴影让白卡铺满，
 * 输入框单独加宽；卡片内部的消息区底色与列宽保持 agent 原样。
 */
const AGENT_EMBED_CSS = `
.cs-shell {
  background: #fff !important;
}
.cs-widget {
  max-width: none !important;
  border: 0 !important;
  border-radius: 0 !important;
  box-shadow: none !important;
}
.cs-composer {
  max-width: none !important;
}
.cs-footer {
  padding-left: 0 !important;
  padding-right: 0 !important;
}
`

const frameRef = ref<HTMLIFrameElement>()

/**
 * 仅当 bizOps 与 agent 同源时才能写入 agent 文档；dev 环境 agent 在其它端口，
 * 跨源时 contentDocument 为 null，样式自动跳过。
 */
const applyAgentEmbedStyle = () => {
  const head = frameRef.value?.contentDocument?.head
  if (!head) return
  if (head.querySelector('style[data-agent-embed]')) return
  const style = head.ownerDocument.createElement('style')
  style.dataset.agentEmbed = 'true'
  style.textContent = AGENT_EMBED_CSS
  head.appendChild(style)
}
</script>

<style lang="scss" scoped>
/** 聊天区底色与 agent 应用的白卡保持一致，去掉外圈灰底后白底能连到边缘 */
$chat-surface: #fff;
$chat-muted: #5f6670;

.ai-page {
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  color: var(--text-primary);
  font-family: 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.page-card {
  background: var(--fill-dark);
  border: 1px solid var(--border-dark);
  border-radius: 10px;
}

.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-shrink: 0;
  padding: 16px 18px;
}

.head-left {
  display: flex;
  gap: 14px;
  align-items: center;
  min-width: 0;
}

.icon-wrap {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  color: var(--text-white);
  background: linear-gradient(
    135deg,
    var(--el-color-primary),
    var(--el-color-primary-light-3)
  );
}

.eyebrow {
  color: var(--el-color-primary);
  font-size: 12px;
  font-weight: 650;
}

.page-title {
  margin: 4px 0;
  font-size: 20px;
  font-weight: 650;
  color: var(--text-primary);
}

.muted {
  margin: 0;
  color: var(--text-regular);
  font-size: 12px;
}

.chat {
  --chat-zoom: 1;
  position: relative;
  flex: 1 1 0;
  min-height: 0;
  overflow: hidden;
  background: $chat-surface;
}

.chat-frame {
  position: absolute;
  top: 0;
  left: 0;
  width: calc(100% / var(--chat-zoom));
  height: calc(100% / var(--chat-zoom));
  transform: scale(var(--chat-zoom));
  transform-origin: top left;
  border: 0;
  background: $chat-surface;
}

.chat-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 24px;
  color: $chat-muted;
  font-size: 14px;
}
</style>
