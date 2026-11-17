<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ChatDotRound, Promotion, Delete } from '@element-plus/icons-vue'
import { overviewKpi, projects, risks, approvals, contracts } from '@/mock/data'

interface ChatMsg {
  id: number
  role: 'user' | 'assistant'
  content: string
  time: string
}

const router = useRouter()
const input = ref('')
const sending = ref(false)
const listRef = ref<HTMLElement | null>(null)
let seq = 1

const suggestions = [
  '公司经营总览情况如何？',
  '当前有哪些风险项目？',
  '待我审批有几条？',
  '帮我打开项目看板驾驶舱',
]

const messages = ref<ChatMsg[]>([
  {
    id: seq++,
    role: 'assistant',
    content:
      '你好，我是生产经营管理系统的 AI 智能助手（演示版）。\n可询问经营总览、风险项目、待办审批、合同节点等；也可说“打开××页面”帮你跳转。',
    time: now(),
  },
])

function now() {
  const d = new Date()
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

async function scrollBottom() {
  await nextTick()
  if (listRef.value) listRef.value.scrollTop = listRef.value.scrollHeight
}

function clearChat() {
  messages.value = [
    {
      id: seq++,
      role: 'assistant',
      content: '会话已清空。有什么可以帮你的？',
      time: now(),
    },
  ]
}

function useSuggestion(text: string) {
  input.value = text
  send()
}

function replyOf(q: string): string {
  const text = q.trim()
  const lower = text.toLowerCase()

  if (/打开|进入|跳转/.test(text)) {
    if (/总览|经营/.test(text)) {
      router.push('/overview')
      return '已为你打开「公司经营总览」。'
    }
    if (/驾驶舱/.test(text)) {
      router.push('/project-cockpit')
      return '已为你打开「项目看板驾驶舱」。'
    }
    if (/看板/.test(text)) {
      router.push('/project-board')
      return '已为你打开「项目看板」。'
    }
    if (/审批/.test(text)) {
      router.push('/approvals')
      return '已为你打开「审批中心」。'
    }
    if (/进展/.test(text)) {
      router.push('/progress')
      return '已为你打开「项目进展上报」。'
    }
    if (/合同/.test(text)) {
      router.push('/contracts')
      return '已为你打开「合同与收付款管理」。'
    }
  }

  if (/总览|经营|kpi|指标/.test(text) || lower.includes('overview')) {
    return [
      '【公司经营总览 · 模拟数据】',
      `· 正式在研：${overviewKpi.formalActive}`,
      `· 开拓在跑：${overviewKpi.exploreRunning}`,
      `· 转换率：${overviewKpi.conversionRate}%`,
      `· 合同总额：${overviewKpi.contractTotal} 万`,
      `· 预算风险项目：${overviewKpi.budgetRiskCount}`,
    ].join('\n')
  }

  if (/风险/.test(text)) {
    if (!risks.length) return '当前模拟数据中暂无风险项目。'
    const lines = risks.slice(0, 6).map((r) => `· [${r.level}] ${r.projectName} — ${r.metric}`)
    return ['【风险项目速览】', ...lines, '', '可点击左侧「项目管理」查看详情。'].join('\n')
  }

  if (/审批|待办/.test(text)) {
    if (!approvals.length) return '当前没有待审批事项。'
    const lines = approvals.map((a) => `· ${a.title}（${a.time}）`)
    return [`【待我审批 · ${approvals.length} 条】`, ...lines].join('\n')
  }

  if (/合同/.test(text)) {
    if (!contracts.length) return '暂无合同模拟数据。'
    const lines = contracts.slice(0, 5).map((c) => `· ${c.project} / ${c.type}（${c.status}）`)
    return ['【合同摘录】', ...lines].join('\n')
  }

  if (/项目/.test(text)) {
    const formal = projects.filter((p) => p.type === '正式').length
    const explore = projects.filter((p) => p.type === '开拓').length
    const sample = projects.slice(0, 5).map((p) => `· ${p.name}（${p.type} · ${p.status}）`)
    return [
      `当前模拟项目共 ${projects.length} 个（正式 ${formal} / 开拓 ${explore}）。`,
      '示例：',
      ...sample,
    ].join('\n')
  }

  if (/你好|您好|hi|hello/.test(text) || lower === 'hi') {
    return '你好！可以问我经营指标、风险项目、待办审批，或者说“打开公司经营总览”。'
  }

  return [
    '演示版助手暂未接入大模型，已按关键词做本地应答。',
    '试试：',
    '· 公司经营总览情况如何？',
    '· 当前有哪些风险项目？',
    '· 待我审批有几条？',
    '· 打开项目看板驾驶舱',
  ].join('\n')
}

async function send() {
  const text = input.value.trim()
  if (!text || sending.value) return
  messages.value.push({ id: seq++, role: 'user', content: text, time: now() })
  input.value = ''
  sending.value = true
  await scrollBottom()

  await new Promise((r) => setTimeout(r, 420))
  messages.value.push({ id: seq++, role: 'assistant', content: replyOf(text), time: now() })
  sending.value = false
  await scrollBottom()
}
</script>

<template>
  <div class="ai-page">
    <div class="page-card head">
      <div class="head-left">
        <div class="icon-wrap">
          <el-icon :size="22"><ChatDotRound /></el-icon>
        </div>
        <div>
          <div class="eyebrow">我的工作台</div>
          <h2>AI 智能助手</h2>
          <p class="muted">演示版 · 基于本地模拟数据应答，可快捷跳转业务页面</p>
        </div>
      </div>
      <el-button :icon="Delete" @click="clearChat">清空会话</el-button>
    </div>

    <div class="page-card chat">
      <div ref="listRef" class="messages">
        <div v-for="m in messages" :key="m.id" class="row" :class="m.role">
          <div class="bubble">
            <pre>{{ m.content }}</pre>
            <span class="time">{{ m.time }}</span>
          </div>
        </div>
        <div v-if="sending" class="row assistant">
          <div class="bubble typing">正在思考…</div>
        </div>
      </div>

      <div class="suggest">
        <button v-for="s in suggestions" :key="s" type="button" class="chip" @click="useSuggestion(s)">{{ s }}</button>
      </div>

      <div class="composer">
        <el-input
          v-model="input"
          type="textarea"
          :rows="2"
          resize="none"
          placeholder="输入问题，回车发送（Shift+Enter 换行）"
          @keydown.enter.exact.prevent="send"
        />
        <el-button type="primary" :icon="Promotion" :loading="sending" @click="send">发送</el-button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ai-page {
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: calc(100vh - var(--header-height) - 40px);
  min-height: 520px;
}
.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-shrink: 0;
}
.head-left {
  display: flex;
  gap: 14px;
  align-items: center;
}
.icon-wrap {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  color: #fff;
  background: linear-gradient(135deg, #2f6bff, #22d3ee);
}
.eyebrow {
  color: var(--brand);
  font-size: 12px;
  font-weight: 650;
}
h2 {
  margin: 4px 0;
  font-size: 20px;
}
.chat {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  padding: 0;
  overflow: hidden;
}
.messages {
  flex: 1;
  overflow: auto;
  padding: 18px 20px;
  background: linear-gradient(180deg, #f8fafc, #fff 40%);
}
.row {
  display: flex;
  margin-bottom: 14px;
}
.row.user {
  justify-content: flex-end;
}
.bubble {
  max-width: min(720px, 86%);
  padding: 12px 14px;
  border-radius: 12px;
  border: 1px solid var(--border);
  background: #fff;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
}
.row.user .bubble {
  background: #2f6bff;
  border-color: #2f6bff;
  color: #fff;
}
.bubble pre {
  margin: 0;
  white-space: pre-wrap;
  word-break: break-word;
  font-family: inherit;
  font-size: 14px;
  line-height: 1.55;
}
.time {
  display: block;
  margin-top: 6px;
  font-size: 11px;
  opacity: 0.65;
}
.typing {
  color: var(--text-sub);
  font-size: 13px;
}
.suggest {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 10px 16px;
  border-top: 1px solid var(--border);
  background: #fff;
}
.chip {
  border: 1px solid #dbe4f3;
  background: #f3f7ff;
  color: #1e3a8a;
  border-radius: 999px;
  padding: 6px 12px;
  font-size: 12px;
  cursor: pointer;
}
.chip:hover {
  border-color: var(--brand);
  color: var(--brand);
}
.composer {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 10px;
  align-items: end;
  padding: 12px 16px 16px;
  border-top: 1px solid var(--border);
  background: #fff;
}
</style>
