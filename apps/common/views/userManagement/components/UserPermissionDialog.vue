<template>
  <div>
    <Dialog
      v-model:visible="visible"
      fullscreen
      destroy-on-close
      title="用户权限查看"
    >
      <div class="dialog-content">
        <!-- 用户信息栏 -->
        <div class="perm-header">
          <div class="perm-user">
            <span class="perm-user-avatar">{{ nickname.charAt(0) }}</span>
            <span class="perm-user-name">{{ nickname }}</span>
            <span class="perm-user-label">的权限视图</span>
          </div>
        </div>

        <!-- 加载状态 -->
        <div v-if="loading" class="perm-loading">
          <i class="el-icon-loading" />
          <span>加载权限数据中...</span>
        </div>

        <!-- 空状态 -->
        <div v-else-if="treeData.length === 0" class="perm-empty">
          <div class="perm-empty-icon">📋</div>
          <div class="perm-empty-text">暂无权限数据</div>
        </div>

        <!-- 权限内容区 -->
        <div v-else class="perm-body">
          <!-- 左侧锚点导航 -->
          <aside class="anchor-sidebar">
            <el-menu
              class="anchor-menu"
              :default-openeds="[]"
              @select="handleMenuSelect"
            >
              <template v-for="system in treeData" :key="system.v">
                <template v-for="menu in system.c" :key="menu.v">
                  <!-- 子节点仅 1 个时，直接展示父菜单名称 -->
                  <el-menu-item
                    v-if="menu.c?.length === 1"
                    :index="menu.c[0].v"
                  >
                    {{ menu.l }}
                  </el-menu-item>
                  <!-- 子节点多于 1 个时，展示可展开的子菜单 -->
                  <el-sub-menu v-else :index="menu.v">
                    <template #title>{{ menu.l }}</template>
                    <el-menu-item
                      v-for="res in menu.c"
                      :key="res.v"
                      :index="res.v"
                    >
                      {{ res.l }}
                    </el-menu-item>
                  </el-sub-menu>
                </template>
              </template>
            </el-menu>
          </aside>

          <!-- 右侧权限树 -->
          <div class="perm-tree-scroll-wrapper">
            <!-- 搜索输入框（固定在顶部，不参与滚动） -->
            <div class="perm-search">
              <el-input
                v-model="inputKeyword"
                placeholder="搜索页面、卫星、操作（支持拼音）"
                clearable
                prefix-icon="Search"
              />
            </div>
            <div class="perm-tree-scroll">
              <div
                v-if="renderList.length === 0 && searchKeyword"
                class="perm-no-result"
              >
                <div class="perm-empty-icon">🔍</div>
                <div class="perm-empty-text">未找到匹配的权限</div>
              </div>
              <div class="perm-tree">
                <template v-for="system in renderList" :key="system.v">
                  <!-- 系统节点 -->
                  <div class="tree-node node-system">
                    <span class="node-dot dot-system"></span>
                    <span
                      class="node-name name-system"
                      v-html="system._hl"
                    ></span>
                    <Tag severity="info" class="node-count">
                      {{ system.c?.length || 0 }} 个菜单
                    </Tag>
                  </div>

                  <!-- 菜单分组 -->
                  <div v-if="system.c" class="tree-children">
                    <template v-for="menu in system.c" :key="menu.v">
                      <div class="tree-node node-menu">
                        <span class="node-dot dot-menu"></span>
                        <span
                          class="node-name name-menu"
                          v-html="menu._hl"
                        ></span>
                        <span class="count-badge count-menu">
                          {{ menu.c?.length || 0 }} 个资源
                        </span>
                      </div>

                      <!-- 资源卡片 -->
                      <div v-if="menu.c" class="tree-children">
                        <div
                          v-for="res in menu.c"
                          :key="res.v"
                          :id="`perm-node-${res.v}`"
                          class="resource-card"
                        >
                          <div class="res-header">
                            <span class="node-dot dot-resource"></span>
                            <span class="res-name" v-html="res._hl"></span>
                          </div>
                          <div v-if="res.satNames?.length" class="res-sats">
                            <span class="field-label">🛰 卫星</span>
                            <span
                              v-for="(sat, si) in res.satNames"
                              :key="sat"
                              class="sat-chip"
                              v-html="res._hs?.[si]"
                            />
                          </div>
                          <div v-if="res.btnGroups?.length" class="res-ops">
                            <span class="field-label">⚡ 操作</span>
                            <!-- 无卫星关联：上方行内标签组 -->
                            <div
                              v-if="res.btnGroups.some((g) => !g.sats.length)"
                              class="op-inline-group"
                            >
                              <template
                                v-for="(group, gi) in res.btnGroups"
                                :key="`inline-${gi}`"
                              >
                                <div
                                  v-if="!group.sats.length"
                                  class="op-group-inline"
                                >
                                  <span
                                    class="op-title"
                                    v-html="res._ho?.[gi]?.op"
                                  ></span>
                                </div>
                              </template>
                            </div>
                            <!-- 有卫星关联：下方卡片网格布局 -->
                            <div
                              v-if="res.btnGroups.some((g) => g.sats.length)"
                              class="op-groups"
                            >
                              <template
                                v-for="(group, gi) in res.btnGroups"
                                :key="`card-${gi}`"
                              >
                                <div
                                  v-if="group.sats.length"
                                  class="op-group-card"
                                  :class="{
                                    'op-access': group.op === '页面访问',
                                    'op-favorite': group.op === '添加收藏',
                                  }"
                                >
                                  <div class="op-group-head">
                                    <span
                                      class="op-title"
                                      v-html="res._ho?.[gi]?.op"
                                    ></span>
                                    <span class="op-count-badge">
                                      {{ group.sats.length }}
                                    </span>
                                  </div>
                                  <div class="op-sats-grid">
                                    <span
                                      v-for="(sat, si) in group.sats"
                                      :key="si"
                                      class="op-sat-chip"
                                      :title="sat"
                                      v-html="res._ho?.[gi]?.sats?.[si]"
                                    />
                                  </div>
                                </div>
                              </template>
                            </div>
                          </div>
                        </div>
                      </div>
                    </template>
                  </div>
                </template>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <template #footer>
        <div class="dialog-footer">
          <Button type="info" @click="visible = false">关闭</Button>
        </div>
      </template>
    </Dialog>
  </div>
</template>

<script lang="ts" setup>
import { useElementSize } from '@vueuse/core'
import { debounce } from 'lodash-es'
import PinyinMatch from 'pinyin-match'
import { VxeTableInstance } from 'vxe-table'

import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { Button, Dialog, Tag } from '@monorepo/ui'

import {
  getUserPermissionsRES,
  UserPermissionMenuGroup,
  UserPermissionResource,
  UserPermissionSystem,
} from '../../../api/sat-basic/types/UserModelTypes'
import { getUserPermissions } from '../../../api/sat-basic/UserModel'
import { useAppStore } from '../../../store/modules/app'
import eventbus from '../../../utils/eventbus'

/** 节点类型 */
type NodeType = 'system' | 'menu' | 'resource'

/** 树节点定义 */
interface TreeNode {
  /** 显示名称 */
  l: string
  /** 唯一标识 */
  v: string
  /** 节点类型 */
  nt: NodeType
  /** 子节点 */
  c?: TreeNode[]
  /** 绑定的卫星中文名列表 */
  satNames?: string[]
  /** 按钮权限分组（按操作类型聚合） */
  btnGroups?: {
    /** 操作名，如"页面访问"、"添加收藏" */
    op: string
    /** 该操作关联的卫星名列表 */
    sats: string[]
    /** 是否为全局操作（无卫星绑定） */
    isGlobal?: boolean
  }[]
  /** 是否全局资源（不绑定卫星） */
  isGlobal?: boolean
  /** 预计算：节点名称高亮 HTML（非响应式，由 precomputeHighlightHTML 填充） */
  _hl?: string
  /** 预计算：卫星名高亮 HTML 数组 */
  _hs?: string[]
  /** 预计算：按钮分组高亮 HTML 数组 */
  _ho?: { op: string; sats: string[] }[]
}

// ======================== 状态 ========================

const visible = ref(false)
const nickname = ref('')
const userId = ref<string | number>('')

const appStore = useAppStore()
const tableContainer = ref<HTMLElement>()
const { height } = useElementSize(tableContainer)
const treeRef = ref<VxeTableInstance>()
const loading = ref(false)
const treeData = ref<TreeNode[]>([])
const searchKeyword = ref('')
const inputKeyword = ref('')

/** 拼音匹配缓存，每次 filterKeyword 变化时清空 */
let pinyinCache = new Map<string, ReturnType<typeof PinyinMatch.match>>()

/** 防抖定时器 */
let searchDebounceTimer: ReturnType<typeof setTimeout> | null = null

/**
 * 输入关键词变化时防抖更新过滤关键词，
 * 清空时立即响应（无需等待防抖）
 */
watch(inputKeyword, (val) => {
  if (searchDebounceTimer) {
    clearTimeout(searchDebounceTimer)
    searchDebounceTimer = null
  }
  if (!val) {
    searchKeyword.value = ''
    return
  }
  searchDebounceTimer = setTimeout(() => {
    searchKeyword.value = val
  }, 250)
})

/**
 * 关键词匹配：支持中文子串 + 拼音首字母/全拼（pinyin-match）
 * 使用缓存避免同一过滤周期内重复拼音计算
 */
const matchKeyword = (text: string): boolean => {
  const kw = searchKeyword.value.trim()
  if (!kw) return true
  if (text.toLowerCase().includes(kw.toLowerCase())) return true
  const cacheKey = `${text}\0${kw}`
  if (!pinyinCache.has(cacheKey)) {
    pinyinCache.set(cacheKey, PinyinMatch.match(text, kw))
  }
  return Boolean(pinyinCache.get(cacheKey))
}

/**
 * 预计算所有节点的高亮 HTML，存入非响应式属性
 * 避免 v-html 在每次渲染时重复调用 highlightText 函数
 */
const precomputeHighlightHTML = (nodes: TreeNode[]): void => {
  for (const system of nodes) {
    system._hl = highlightText(system.l)
    if (!system.c) continue
    for (const menu of system.c) {
      menu._hl = highlightText(menu.l)
      if (!menu.c) continue
      for (const res of menu.c) {
        res._hl = highlightText(res.l)
        if (res.satNames) {
          res._hs = res.satNames.map((s) => highlightText(s))
        }
        if (res.btnGroups) {
          res._ho = res.btnGroups.map((g) => ({
            op: highlightText(g.op),
            sats: g.sats.map((s) => highlightText(s)),
          }))
        }
      }
    }
  }
}

/** 渐进式渲染：每批渲染数量，避免清空搜索时一次性挂载大量 DOM 导致卡顿 */
const RENDER_CHUNK = 30
const renderList = ref<TreeNode[]>([])
const displayCount = ref(0)
let rafId: number | null = null

const cancelProgressiveRender = () => {
  if (rafId !== null) {
    cancelAnimationFrame(rafId)
    rafId = null
  }
}

const progressiveRender = () => {
  if (displayCount.value >= filteredTreeData.value.length) return
  displayCount.value = Math.min(
    displayCount.value + RENDER_CHUNK,
    filteredTreeData.value.length
  )
  renderList.value = filteredTreeData.value.slice(0, displayCount.value)
  if (displayCount.value < filteredTreeData.value.length) {
    rafId = requestAnimationFrame(progressiveRender)
  } else {
    rafId = null
  }
}

/**
 * HTML 转义，防止 XSS
 */
const escapeHtml = (s: string): string =>
  s.replace(/[&<>"']/g, (c) => {
    const map: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }
    return map[c] || c
  })

/**
 * 高亮匹配关键词：将匹配的子串包裹在 <mark> 标签中
 * 支持中文子串匹配与拼音匹配（pinyin-match），使用缓存
 */
const highlightText = (text: string): string => {
  const kw = searchKeyword.value.trim()
  if (!kw) return escapeHtml(text)

  const escapedText = escapeHtml(text)
  const lower = text.toLowerCase()
  const kwLower = kw.toLowerCase()
  const idx = lower.indexOf(kwLower)

  if (idx >= 0) {
    return (
      escapeHtml(text.slice(0, idx)) +
      '<mark class="search-highlight">' +
      escapeHtml(text.slice(idx, idx + kw.length)) +
      '</mark>' +
      escapeHtml(text.slice(idx + kw.length))
    )
  }

  // 拼音匹配（使用缓存）：获取匹配位置信息
  const cacheKey = `${text}\0${kw}`
  if (!pinyinCache.has(cacheKey)) {
    pinyinCache.set(cacheKey, PinyinMatch.match(text, kw))
  }
  const matchResult = pinyinCache.get(cacheKey)
  if (matchResult) {
    if (Array.isArray(matchResult)) {
      const [start, end] = matchResult
      if (start !== undefined && end !== undefined) {
        return (
          escapeHtml(text.slice(0, start)) +
          '<mark class="search-highlight">' +
          escapeHtml(text.slice(start, end + 1)) +
          '</mark>' +
          escapeHtml(text.slice(end + 1))
        )
      }
    }
    // 全拼音匹配，无法精确定位，高亮整个文本
    return '<mark class="search-highlight">' + escapedText + '</mark>'
  }

  return escapedText
}

/**
 * 资源节点是否匹配筛选条件
 * 匹配维度：资源名称、卫星名称列表、操作名称列表
 */
const isResourceMatched = (res: TreeNode): boolean => {
  if (matchKeyword(res.l)) return true
  if (res.satNames?.some((name) => matchKeyword(name))) return true
  if (
    res.btnGroups?.some(
      (g) => matchKeyword(g.op) || g.sats.some((s) => matchKeyword(s))
    )
  )
    return true
  return false
}

/**
 * 筛选后的树数据计算属性
 * 保留所有包含匹配资源的系统/菜单节点（3 级过滤）
 */
const filteredTreeData = computed<TreeNode[]>(() => {
  const kw = searchKeyword.value.trim()
  if (!kw) return treeData.value

  return treeData.value
    .map((system) => {
      const filteredMenus = system.c
        ?.map((menu) => {
          const filteredResources = menu.c?.filter(isResourceMatched) || []
          if (filteredResources.length === 0) return null
          return { ...menu, c: filteredResources }
        })
        .filter(Boolean) as TreeNode[] | undefined

      if (!filteredMenus?.length) return null
      return { ...system, c: filteredMenus }
    })
    .filter(Boolean) as TreeNode[]
})

/**
 * 筛选结果变化时：预计算高亮 HTML + 渐进式渲染
 */
watch(filteredTreeData, (data) => {
  cancelProgressiveRender()
  pinyinCache.clear()
  precomputeHighlightHTML(data)
  displayCount.value = 0
  renderList.value = []
  if (data.length > 0) {
    rafId = requestAnimationFrame(progressiveRender)
  }
})

const handleMenuSelect = (index: string) => {
  scrollToNode(index)
}

const scrollToNode = (nodeV: string) => {
  const el = document.getElementById(`perm-node-${nodeV}`)
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    el.classList.add('resource-card--highlight')
    setTimeout(() => {
      el.classList.remove('resource-card--highlight')
    }, 1500)
  }
}

// ======================== 事件监听 ========================

const init = async (data: { userId: string | number; nickname: string }) => {
  visible.value = true
  nickname.value = data.nickname
  userId.value = data.userId
  treeData.value = []
  await loadPermissions()
}

onMounted(() => {
  eventbus.$on('openUserPermissionDialog', init)
})

onBeforeUnmount(() => {
  eventbus.$off('openUserPermissionDialog')
  cancelProgressiveRender()
  if (searchDebounceTimer) {
    clearTimeout(searchDebounceTimer)
    searchDebounceTimer = null
  }
  pinyinCache.clear()
})

// ======================== 数据加载 ========================

const loadPermissions = async () => {
  loading.value = true
  try {
    const { status, info } = await getUserPermissions(userId.value)
    if (status && info) {
      treeData.value = buildTree(info)
    }
  } finally {
    loading.value = false
  }
}

// ======================== 树构建逻辑 ========================

/**
 * 将接口返回数据转换为树形结构
 *
 * 层级关系：系统(System) → 菜单分组(MenuGroup, type=1) → 资源(Resource, type=0)
 *
 * 卫星授权（关系 2）：
 *   satellites[resourceId] → 授权卫星ID列表，["0"] 表示全局
 *
 * 卫星名称（关系 1）：
 *   satelliteNames[satId] → 中文名
 *
 * 按钮权限（关系 5）：
 *   buttons 的 key 含 ":" → 动作 + 卫星ID，需关联卫星名
 */
const buildTree = (data: getUserPermissionsRES): TreeNode[] => {
  return (data.menus || []).map((system: UserPermissionSystem) => ({
    l: system.systemName || `系统${system.systemId}`,
    v: `sys-${system.systemId}`,
    nt: 'system' as const,
    c: (system.resources || []).map((menuGroup: UserPermissionMenuGroup) =>
      buildMenuNode(menuGroup, data)
    ),
  }))
}

/**
 * 构建菜单分组节点（type=1，含嵌套资源）
 */
const buildMenuNode = (
  menuGroup: UserPermissionMenuGroup,
  data: getUserPermissionsRES
): TreeNode => ({
  l: menuGroup.name,
  v: `menu-${menuGroup.systemId}-${menuGroup.name}`,
  nt: 'menu' as const,
  c: (menuGroup.resources || []).map((r: UserPermissionResource) =>
    buildResourceNode(r, data)
  ),
})

/**
 * 构建资源节点（type=0，叶子节点）
 *
 * 解析逻辑：
 * 1. 关系 2：通过 satellites[resource.id] 获取授权卫星列表
 *    - ["0"] → 全局资源，标记 isGlobal
 *    - 其他  → 通过关系 1 翻译为中文名
 * 2. 关系 5：遍历 buttons Record
 *    - key 不含 ":" → 全局按钮，直接显示 value
 *    - key 含 ":"   → 拆分为 动作:卫星ID，追加卫星中文名
 */
const buildResourceNode = (
  resource: UserPermissionResource,
  data: getUserPermissionsRES
): TreeNode => {
  // 关系 2：查询该资源绑定的卫星ID列表
  const satIds = data.satellites?.[resource.id] || []
  const isGlobal = satIds.length === 1 && satIds[0] === '0'

  // 关系 1：卫星ID → 中文名
  const satNames: string[] = []

  if (!isGlobal) {
    for (const id of satIds) {
      const name = data.satelliteNames?.[id]
      if (name) {
        satNames.push(name)
      }
    }
  }

  // 关系 5：解析按钮权限，按操作类型分组
  // key 不含 ":" → 全局操作（无卫星绑定）
  // key 含 ":"   → 拆分为 动作:卫星ID，归入对应操作分组
  const opMap = new Map<string, { sats: string[]; isGlobal: boolean }>()
  if (resource.buttons) {
    for (const [key, value] of Object.entries(resource.buttons)) {
      if (key.includes(':')) {
        const satId = key.split(':')[1]
        const satName = data.satelliteNames?.[satId] || satId
        const group = opMap.get(value) || { sats: [], isGlobal: false }
        group.sats.push(satName)
        opMap.set(value, group)
      } else {
        const group = opMap.get(value) || { sats: [], isGlobal: false }
        group.isGlobal = true
        opMap.set(value, group)
      }
    }
  }
  const btnGroups = Array.from(opMap.entries()).map(
    ([op, { sats, isGlobal }]) => ({
      op,
      sats,
      isGlobal: isGlobal || undefined,
    })
  )

  return {
    l: resource.name,
    v: resource.id,
    nt: 'resource',
    isGlobal: isGlobal || undefined,
    satNames: satNames.length > 0 ? satNames : undefined,
    btnGroups: btnGroups.length > 0 ? btnGroups : undefined,
  }
}

// 窗口变化时重算表格布局
watch(
  () => appStore.containerSize.width,
  debounce(() => {
    treeRef.value?.recalculate(true)
  }, 100)
)
</script>

<style lang="scss" scoped>
:deep(.el-dialog) {
  .dialog-content {
    display: flex;
    height: 100%;
    flex-direction: column;
  }

  .dialog-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.5rem 2rem 0 2rem;
  }

  .user-info {
    font-size: 14px;
    font-weight: 500;
    color: var(--text-primary);
  }

  .legend {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .legend-text {
    font-size: 12px;
    color: var(--text-placeholder, #909399);
    margin-right: 4px;
  }

  .table-container {
    margin-top: 0.5rem;
    margin-bottom: 0.5rem;
    margin-right: 2rem;
    flex: 1 1 0%;
    overflow-y: auto;
    background-color: var(--bg-page);
  }

  .permission-table {
    padding-left: 0.75rem;
    padding-right: 0.75rem;
  }

  .dialog-footer {
    display: flex;
    justify-content: flex-end;
  }
}

/* ========== 权限树 ========== */

.perm-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 1.5rem;
  margin-bottom: 0.75rem;
  flex-shrink: 0;
}

.perm-user {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.perm-user-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: linear-gradient(
    135deg,
    var(--el-color-primary, #409eff) 0%,
    #79bbff 100%
  );
  color: var(--text-white, #fff);
  font-size: 13px;
  font-weight: 600;
  flex-shrink: 0;
}

.perm-user-name {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary, #303133);
}

.perm-user-label {
  font-size: 13px;
  color: var(--text-placeholder, #909399);
}

.perm-legend {
  display: flex;
  align-items: center;
  gap: 12px;
}

.legend-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--text-placeholder, #909399);
}

.legend-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 2px;
}

.perm-loading,
.perm-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  gap: 0.5rem;
  color: var(--text-placeholder, #909399);
  font-size: 14px;
}

.perm-empty-icon {
  font-size: 40px;
  opacity: 0.5;
}

.perm-body {
  display: flex;
  flex: 1;
  overflow: hidden;
}

/* ========== 锚点侧边栏 ========== */

.anchor-sidebar {
  display: flex;
  flex-direction: column;
  width: 200px;
  flex-shrink: 0;
  border-right: 1px solid var(--border-dark);
  overflow: hidden;
}

.anchor-menu {
  flex: 1;
  overflow-y: auto;
  border-right: none !important;
  font-size: 12px;

  :deep(.el-sub-menu__title) {
    height: 40px;
    line-height: 40px;
    font-size: 12px;
    padding-left: 36px !important;
  }

  :deep(.el-sub-menu) {
    .el-menu-item {
      margin-left: 12px;
    }
  }

  :deep(.el-menu-item) {
    height: 40px;
    line-height: 40px;
    font-size: 12px;
    padding-left: 36px !important;
  }
}

/* ========== 权限树搜索栏 ========== */

.perm-tree-scroll-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: 0 1.5rem 1rem;
}

.perm-search {
  padding-bottom: 0.75rem;
  flex-shrink: 0;
}

.perm-no-result {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 1rem;
}

/* ========== 权限树滚动区 ========== */

.perm-tree-scroll {
  flex: 1;
  overflow-y: auto;
}

.perm-tree {
  padding-bottom: 1rem;
}

.tree-node {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 6px;
  transition: background-color 0.15s ease;

  &:hover {
    background-color: rgba(var(--el-color-primary-rgb, 64, 158, 255), 0.04);
  }
}

.node-dot {
  display: inline-block;
  flex-shrink: 0;

  &.dot-system {
    width: 14px;
    height: 14px;
    border-radius: 3px;
    background: linear-gradient(
      135deg,
      var(--el-color-primary, #409eff) 0%,
      #79bbff 100%
    );
  }

  &.dot-menu {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: linear-gradient(
      135deg,
      var(--warning-color, #e6a23c) 0%,
      #f3d19e 100%
    );
  }

  &.dot-resource {
    width: 7px;
    height: 7px;
    border-radius: 2px;
    background: var(--fill-darker, #c0c4cc);
  }
}

.node-name {
  &.name-system {
    font-size: 14px;
    font-weight: 600;
    color: var(--text-primary, #303133);
  }

  &.name-menu {
    font-size: 13px;
    font-weight: 500;
    color: var(--text-primary, #303133);
  }
}

.count-badge {
  display: inline-block;
  padding: 0 6px;
  font-size: 11px;
  line-height: 18px;
  border-radius: 9px;
  white-space: nowrap;

  &.count-menu {
    background: var(--warning-color-9, #fdf6ec);
    color: var(--warning-color, #e6a23c);
  }
}

.node-count {
  font-size: 11px;
  opacity: 0.7;
}

.global-badge {
  display: inline-block;
  padding: 0 8px;
  font-size: 11px;
  line-height: 20px;
  border-radius: 4px;
  background: var(--tag-bg-success-9, #f0f9eb);
  color: var(--success-color, #67c23a);
  font-weight: 500;
  white-space: nowrap;
}

.tree-children {
  padding-left: 1.25rem;
  border-left: 1px dashed var(--border-dark, #e4e7ed);
  margin-left: 10px;
  margin-top: 2px;
}

.resource-card {
  margin: 6px 0;
  padding: 10px 12px;
  background: var(--fill-base);
  border: 1px solid var(--border-lighter, #ebeef5);
  border-radius: 8px;
  transition: box-shadow 0.15s ease;

  &:hover {
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  }

  &--highlight {
    box-shadow: 0 0 0 2px var(--el-color-primary, #409eff);
  }
}

.res-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.res-name {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-regular, #606266);
}

.res-sats {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 6px;
  padding-left: 15px;
}

.res-ops {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 8px;
  padding-left: 15px;
}

.op-inline-group {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.op-groups {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 8px;
  flex: 1;
}

.op-group-card {
  border: 1px solid var(--border-lighter, #ebeef5);
  border-radius: 8px;
  padding: 8px 10px;
  background: var(--fill-light, #fafafa);
  transition: all 0.2s ease;

  &:hover {
    border-color: var(--border-dark, #d9d9d9);
    background: var(--fill-darker, #f5f5f5);
  }

  &.op-global {
    border-color: var(--tag-border-success, #b7eb8f);
    background: var(--tag-bg-success-9, #f6ffed);
  }

  &.op-access {
    border-left: 3px solid var(--el-color-primary, #409eff);
  }
}

.op-group-inline {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 10px;
  background: var(--tag-bg-success-9, #f0f9eb);
  border: 1px solid var(--tag-border-success, #b7eb8f);
  border-radius: 12px;
  width: fit-content;
}

.op-group-head {
  display: flex;
  align-items: center;
  gap: 6px;
}

.op-title {
  font-size: 12px;
  font-weight: 500;
  color: var(--text-primary, #202d40);
}

.op-count-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  font-size: 11px;
  font-weight: 600;
  color: var(--warning-color, #e6a23c);
  background: var(--warning-color-9, #fdf6ec);
  border-radius: 9px;
}

.op-global-tag {
  display: inline-block;
  padding: 0 6px;
  font-size: 10px;
  line-height: 16px;
  border-radius: 3px;
  background: var(--tag-bg-success-9, #f0f9eb);
  color: var(--success-color, #67c23a);
  font-weight: 500;
}

.op-sats-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 6px;
  padding-top: 6px;
  border-top: 1px dashed var(--border-lighter, #ebeef5);
}

.op-sat-chip {
  display: inline-block;
  padding: 2px 8px;
  color: var(--text-primary);
  font-size: 11px;
  border-radius: 10px;
  white-space: nowrap;
  border: 1px solid var(--border-dark, #e4e7ed);
  cursor: default;
  transition: all 0.15s ease;

  &:hover {
    background: var(--primary-color-9, #e8f4ff);
    color: var(--el-color-primary, #409eff);
    border-color: var(--primary-color-8, #b3d8ff);
  }
}

.field-label {
  font-size: 11px;
  color: var(--text-placeholder, #909399);
  margin-right: 4px;
  flex-shrink: 0;
}

/* 搜索高亮关键词 */
:deep(.search-highlight),
.search-highlight {
  background-color: var(--warning-color-9, #fff3cd);
  color: var(--warning-color, #856404);
  border-radius: 2px;
  padding: 0 2px;
  font-weight: 600;
}

.sat-chip {
  display: inline-block;
  padding: 1px 8px;
  background: var(--primary-color-9, #e8f4ff);
  color: var(--el-color-primary, #409eff);
  font-size: 11px;
  border-radius: 10px;
  white-space: nowrap;
}

:deep(.el-dialog__body) {
  height: calc(100vh - 120px);
  overflow: hidden;
}

:deep(.vxe-table) {
  background-color: transparent !important;

  .vxe-header--row {
    background-color: transparent !important;
  }

  .vxe-table--border-line {
    border-color: transparent !important;
  }

  .vxe-table--render-wrapper {
    background-color: transparent !important;
    border-color: transparent !important;

    .vxe-table--body {
      background-color: transparent !important;
      border-color: transparent !important;
    }
  }
}

/* 节点内容布局 */
.node-content {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 2px;
  padding: 2px 0;
}

/* 节点标签 */
.node-label {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  white-space: nowrap;

  &.system {
    font-weight: 600;
    font-size: 14px;
    color: var(--el-color-primary);
  }

  &.menu {
    font-weight: 500;
    font-size: 13px;
    color: var(--text-primary);
  }

  &.resource {
    font-size: 13px;
    color: var(--text-regular);
  }
}

/* 节点图标（用 CSS 绘制简单图标） */
.node-icon {
  display: inline-block;
  width: 14px;
  height: 14px;
  border-radius: 2px;
  flex-shrink: 0;

  &.icon-system {
    background: linear-gradient(
      135deg,
      var(--el-color-primary, #409eff) 0%,
      #79bbff 100%
    );
    border-radius: 3px;
  }

  &.icon-menu {
    background: linear-gradient(
      135deg,
      var(--warning-color, #e6a23c) 0%,
      #f3d19e 100%
    );
    border-radius: 50%;
  }

  &.icon-resource {
    background: var(--fill-darker, #dcdfe6);
    border-radius: 2px;
    width: 12px;
    height: 12px;
  }
}

.ml-2 {
  margin-left: 8px;
}

.ml-1 {
  margin-left: 4px;
}
</style>
