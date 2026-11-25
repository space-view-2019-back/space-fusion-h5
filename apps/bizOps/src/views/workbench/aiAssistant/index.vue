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

    <div class="page-card chat">
      <iframe
        v-if="iframeSrc"
        :key="frameKey"
        class="chat-frame"
        :src="iframeSrc"
        title="经管助手"
        allow="microphone; clipboard-write"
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

import { ref } from 'vue'

import { useAiAssistant } from '@/hooks/useAiAssistant'

const { assistantBaseUrl, iframeSrc } = useAiAssistant()
const frameKey = ref(0)

const reloadChat = () => {
  frameKey.value += 1
}
</script>

<style lang="scss" scoped>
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
  position: relative;
  flex: 1 1 0;
  min-height: 0;
  overflow: hidden;
}

.chat-frame {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border: 0;
  background: var(--el-bg-color);
}

.chat-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 24px;
  color: var(--text-regular);
  font-size: 14px;
}
</style>
