<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  Monitor,
  Odometer,
  DataLine,
  Document,
  Medal,
  Setting,
  Notebook,
  Refresh,
  Clock,
  List,
  TrendCharts,
  Money,
  RefreshRight,
  Checked,
  Fold,
  Expand,
  Bell,
  Flag,
  ChatDotRound,
} from '@element-plus/icons-vue'
import { approvals } from '@/mock/data'

const route = useRoute()
const router = useRouter()
const collapsed = ref(false)

const isDark = computed(() => Boolean(route.meta.dark))
const pageTitle = computed(() => (route.meta.title as string) || '')
const pendingCount = approvals.length

const menus = [
  {
    title: '我的工作台',
    items: [
      { path: '/workbench', label: '我的工作台', icon: Monitor },
      { path: '/ai-assistant', label: 'AI智能助手', icon: ChatDotRound },
      { path: '/approvals', label: '审批中心', icon: Checked, badge: pendingCount },
    ],
  },
  {
    title: '经营看板',
    items: [
      { path: '/overview', label: '公司经营总览', icon: Odometer },
      { path: '/project-cockpit', label: '项目看板驾驶舱', icon: DataLine },
    ],
  },
  {
    title: '项目与合同管理',
    items: [
      { path: '/projects', label: '项目管理', icon: Document },
      { path: '/contracts', label: '合同与收付款管理', icon: Medal },
      { path: '/contract-node-history', label: '合同节点调整履历', icon: List },
      { path: '/progress', label: '项目进展上报', icon: Flag },
    ],
  },
  {
    title: '预算管理',
    items: [
      { path: '/budget/project', label: '项目预算', icon: Notebook },
      { path: '/budget/allocate', label: '调拨与履约', icon: Refresh },
    ],
  },
  {
    title: '工时管理',
    items: [
      { path: '/hours/mine', label: '我的工时', icon: Clock },
      { path: '/hours/query', label: '工时查询', icon: TrendCharts },
    ],
  },
  {
    title: '外部对接',
    items: [
      { path: '/finance', label: '财务支出', icon: Money },
      { path: '/sync-log', label: '同步日志', icon: RefreshRight },
    ],
  },
  {
    title: '系统配置',
    items: [
      { path: '/system/config', label: '基础配置', icon: Setting },
    ],
  },
]

function go(path: string) {
  router.push(path)
}

function isActive(path: string) {
  if (path === '/projects') return route.path === '/projects' || /^\/projects\/[^/]+$/.test(route.path)
  if (path === '/project-board') return route.path === '/project-board'
  if (path === '/project-cockpit') return route.path.startsWith('/project-cockpit')
  return route.path === path
}
</script>

<template>
  <div class="layout" :class="{ dark: isDark, collapsed }">
    <aside class="sidebar">
      <div class="brand">
        <div class="logo">生</div>
        <div v-if="!collapsed" class="brand-text">
          <div class="name">生产经营管理系统</div>
          <div class="tag">工时·预算·经费</div>
        </div>
      </div>

      <nav class="nav">
        <div v-for="group in menus" :key="group.title" class="nav-group">
          <div v-if="!collapsed" class="group-title">{{ group.title }}</div>
          <button
            v-for="item in group.items"
            :key="item.path"
            class="nav-item"
            :class="{ active: isActive(item.path) }"
            :title="item.label"
            @click="go(item.path)"
          >
            <el-icon :size="16"><component :is="item.icon" /></el-icon>
            <span v-if="!collapsed" class="label">{{ item.label }}</span>
            <span v-if="!collapsed && item.badge" class="badge">{{ item.badge }}</span>
          </button>
        </div>
      </nav>
    </aside>

    <div class="main">
      <header class="topbar">
        <div class="left">
          <el-button text @click="collapsed = !collapsed">
            <el-icon><Fold v-if="!collapsed" /><Expand v-else /></el-icon>
          </el-button>
          <span class="crumb">{{ pageTitle }}</span>
          <span class="period">当前周期范围：2026-10-26 ~ 2026-11-01</span>
          <span class="hint">截止报送：3天关闭本周报送</span>
        </div>
        <div class="right">
          <el-button text type="primary" @click="go('/approvals')">
            待我审批
            <span class="badge inline">{{ pendingCount }}</span>
          </el-button>
          <el-icon class="bell"><Bell /></el-icon>
          <div class="user">
            <div class="avatar">张</div>
            <div class="user-meta">
              <div>张伟（公司领导）</div>
              <div class="org">南京 · 总部</div>
            </div>
          </div>
        </div>
      </header>
      <main class="content" :class="{ cockpit: isDark }">
        <router-view />
      </main>
    </div>
  </div>
</template>

<style scoped>
.layout {
  display: flex;
  height: 100%;
  min-height: 100vh;
  background: var(--bg-page);
}

.sidebar {
  width: var(--sidebar-width);
  flex-shrink: 0;
  background: #fff;
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  transition: width 0.2s ease;
}

.collapsed .sidebar {
  width: 68px;
}

.brand {
  height: 64px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 14px;
  border-bottom: 1px solid var(--border);
}

.logo {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: linear-gradient(135deg, #2f6bff, #1d4ed8);
  color: #fff;
  display: grid;
  place-items: center;
  font-weight: 700;
  flex-shrink: 0;
}

.brand-text .name {
  font-size: 14px;
  font-weight: 700;
  line-height: 1.2;
}

.brand-text .tag {
  margin-top: 2px;
  font-size: 11px;
  color: var(--text-sub);
}

.nav {
  flex: 1;
  overflow: auto;
  padding: 10px 8px 18px;
}

.group-title {
  margin: 12px 10px 6px;
  font-size: 11px;
  color: #9aa3af;
  letter-spacing: 0.04em;
}

.nav-item {
  width: 100%;
  border: 0;
  background: transparent;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 10px;
  border-radius: 8px;
  color: #374151;
  cursor: pointer;
  margin-bottom: 2px;
  position: relative;
}

.nav-item:hover {
  background: #f3f6fb;
}

.nav-item.active {
  background: var(--brand-soft);
  color: var(--brand);
  font-weight: 600;
}

.nav-item .label {
  flex: 1;
  text-align: left;
  font-size: 13px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.badge {
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 999px;
  background: var(--brand);
  color: #fff;
  font-size: 11px;
  display: inline-grid;
  place-items: center;
}

.badge.inline {
  margin-left: 6px;
}

.main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.topbar {
  height: var(--header-height);
  background: #fff;
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 14px 0 6px;
  gap: 12px;
}

.left,
.right {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.crumb {
  font-weight: 650;
  font-size: 14px;
}

.period,
.hint {
  font-size: 12px;
  color: var(--text-sub);
}

.hint {
  color: #c2410c;
  background: #fff7ed;
  padding: 2px 8px;
  border-radius: 999px;
}

.bell {
  font-size: 18px;
  color: #6b7280;
  cursor: pointer;
}

.user {
  display: flex;
  align-items: center;
  gap: 8px;
}

.avatar {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: #dbeafe;
  color: #1d4ed8;
  display: grid;
  place-items: center;
  font-weight: 700;
  font-size: 13px;
}

.user-meta {
  font-size: 12px;
  line-height: 1.25;
}

.user-meta .org {
  color: var(--text-sub);
}

.content {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: 16px;
}

.content.cockpit {
  padding: 0;
  background: var(--cockpit-bg);
}

.layout.dark .topbar {
  background: #0a1b31;
  border-bottom-color: rgba(61, 139, 255, 0.2);
  color: #dbeafe;
}

.layout.dark .crumb,
.layout.dark .period {
  color: #bfdbfe;
}

.layout.dark .hint {
  background: rgba(245, 166, 35, 0.15);
  color: #fbbf24;
}

@media (max-width: 1100px) {
  .period,
  .hint,
  .user-meta {
    display: none;
  }
}
</style>
