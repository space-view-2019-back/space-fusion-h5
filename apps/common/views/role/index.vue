<template>
  <div class="role-container">
    <div class="search-bar">
      <div class="search-form">
        <FormLabel
          label="角色名称 / 姓名"
          pickerLabelTextClass="w-[110px] !bg-(--text-white) !text-(--text-secondary)"
          pickerLabelClass="inline-block"
        >
          <Input
            v-model="keyword"
            placeholder="支持中文/拼音搜索"
            clearable
            style="width: 260px"
            size="small"
          />
        </FormLabel>
      </div>
    </div>

    <div class="main-content" v-loading="loading">
      <!-- 第一列：一级（角色组） -->
      <div class="group-pane">
        <div class="pane-header">
          <el-icon :size="18" color="var(--text-primary)">
            <HomeFilled />
          </el-icon>
        </div>
        <div class="group-list">
          <div
            v-for="group in displayData"
            :key="group.id"
            class="group-item"
            :class="{ 'is-active': group.id === currentGroupId }"
            @click="selectGroup(group)"
          >
            <div class="group-icon">
              <svg-icon
                icon-class="common-user"
                size="20px"
                :color="
                  group.id === currentGroupId
                    ? 'var(--primary-color)'
                    : 'var(--icon-regular)'
                "
              />
            </div>
            <div class="group-content">
              <div
                class="group-name"
                :class="{ 'is-active': group.id === currentGroupId }"
              >
                {{ group.groupName }}
                <span class="count-text">（{{ group.roles.length }}）</span>
              </div>
              <div
                class="group-desc"
                :class="{ 'is-active': group.id === currentGroupId }"
              >
                {{ group.description || '暂无描述' }}
              </div>
            </div>
          </div>
          <div
            v-if="currentGroupIndex >= 0"
            class="group-background"
            :style="{ top: `${currentGroupIndex * 104 + 8}px` }"
          >
            <div class="group-background-inner">
              <svg-icon
                icon-class="waterDropletArrow"
                class="group-arrow"
                size="22px"
                color="var(--fill-base)"
              />
            </div>
          </div>
          <div v-if="!displayData.length" class="empty-tip">暂无数据</div>
        </div>
      </div>

      <!-- 第二列：角色 -->
      <div class="role-pane">
        <div class="pane-header">
          <span class="pane-title">角色</span>
        </div>
        <div class="role-list">
          <div
            v-for="role in currentRoles"
            :key="role.id"
            class="role-item"
            :class="{ 'is-active': role.id === currentRoleId }"
            @click="selectRole(role)"
          >
            <div class="role-content">
              <div class="role-info">
                <span
                  class="status-badge"
                  :class="role.status === 1 ? 'is-on' : 'is-off'"
                >
                  {{ role.status === 1 ? '启用' : '停用' }}
                </span>
                <span v-if="role.isNecessary" class="necessary-tag">必要</span>
                <span
                  class="role-name"
                  :class="{ 'is-active': role.id === currentRoleId }"
                  :title="role.roleName"
                >
                  {{ role.roleName }}
                  <span class="count-text">（{{ role.users.length }}）</span>
                </span>
              </div>
            </div>
          </div>
          <div v-if="!currentRoles.length" class="empty-tip">暂无角色</div>
        </div>
      </div>

      <!-- 第三列：用户 -->
      <div class="user-pane">
        <div class="user-divider" />
        <div class="user-content">
          <div class="pane-header">
            <span class="pane-title">用户</span>
          </div>
          <div
            ref="userListRef"
            class="user-list"
            :class="{ 'is-filled': userListFilled }"
            :style="userListFilledStyle"
          >
            <div
              v-for="user in currentUsers"
              :key="user.id"
              class="user-item"
            >
              <img
                v-if="user.avatar"
                class="user-avatar"
                :src="user.avatar"
                :alt="user.nickname"
              />
              <span v-else class="user-avatar is-fallback">
                {{ (user.nickname || '?').charAt(0) }}
              </span>
              <span class="user-name">{{ user.nickname }}</span>
              <span
                v-if="displayUserField(user.department)"
                class="user-dept"
                :title="user.department"
              >
                {{ user.department }}
              </span>
              <span
                v-if="displayUserField(user.position)"
                class="user-position"
                :title="user.position"
              >
                {{ user.position }}
              </span>
            </div>
            <div v-if="!currentUsers.length" class="empty-tip">暂无成员</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import PinyinMatch from 'pinyin-match'

import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  shallowRef,
  watch,
} from 'vue'

import { HomeFilled } from '@element-plus/icons-vue'
import { FormLabel, Input } from '@monorepo/ui'

import {
  getRoleTreeListApi,
  type RoleItem,
  type RoleTreeItem,
  type RoleUser,
} from '../../api/sat-basic/role'

interface RoleView extends Omit<RoleItem, 'users'> {
  users: RoleUser[]
}

interface GroupView extends Omit<RoleTreeItem, 'roles'> {
  roles: RoleView[]
}

const keyword = shallowRef('')
const loading = shallowRef(false)
const treeData = shallowRef<GroupView[]>([])
const currentGroupId = shallowRef('')
const currentRoleId = shallowRef('')
const USER_ITEM_BASIS = 400
const userListRef = shallowRef<HTMLElement | null>(null)
/** 一行最多可放几个（按 400px 基准计算） */
const userPerRow = shallowRef(1)
/** 是否已占满至少一整行（需要按列均分宽度） */
const userListFilled = shallowRef(false)
const pinyinCache = new Map<string, boolean>()
let userListObserver: ResizeObserver | null = null

const userListFilledStyle = computed(() => {
  if (!userListFilled.value) return undefined
  return {
    gridTemplateColumns: `repeat(${userPerRow.value}, minmax(0, 1fr))`,
  }
})

const updateUserListLayout = () => {
  const el = userListRef.value
  if (!el) {
    userPerRow.value = 1
    userListFilled.value = false
    return
  }
  const itemCount = el.querySelectorAll('.user-item').length
  const style = getComputedStyle(el)
  const gap = Number.parseFloat(style.columnGap || style.gap) || 0
  const padding =
    (Number.parseFloat(style.paddingLeft) || 0) +
    (Number.parseFloat(style.paddingRight) || 0)
  const contentWidth = el.clientWidth - padding
  const perRow = Math.max(
    1,
    Math.floor((contentWidth + gap) / (USER_ITEM_BASIS + gap))
  )
  userPerRow.value = perRow
  // 只有人数超过一行最大容量（已经换行）时，才按每行列数均分宽度；
  // 当前行未满（人数 <= 一行最大数）时保持 400px，不自适应拉宽
  userListFilled.value = itemCount > perRow
}

const displayUserField = (value?: string) => {
  const text = value?.trim()
  return Boolean(text) && text !== '无'
}

const normalizeUsers = (users?: (RoleUser | null)[]): RoleUser[] => {
  if (!users?.length) return []
  return users.filter((user): user is RoleUser => Boolean(user?.id))
}

const normalizeTree = (list: RoleTreeItem[] = []): GroupView[] => {
  return list.map((group) => ({
    ...group,
    groupName: group.groupName || '',
    roles: (group.roles || []).map((role) => ({
      ...role,
      roleName: role.roleName || '',
      users: normalizeUsers(role.users),
    })),
  }))
}

const matchKeyword = (text: string, kw: string): boolean => {
  if (!kw) return true
  if (!text) return false
  if (text.toLowerCase().includes(kw.toLowerCase())) return true
  const cacheKey = `${text}__${kw}`
  if (!pinyinCache.has(cacheKey)) {
    pinyinCache.set(cacheKey, Boolean(PinyinMatch.match(text, kw)))
  }
  return pinyinCache.get(cacheKey) as boolean
}

const filterTree = (groups: GroupView[], query: string): GroupView[] => {
  const kw = query.trim()
  if (!kw) return groups

  return groups.reduce<GroupView[]>((acc, group) => {
    const groupMatched = matchKeyword(group.groupName || '', kw)
    const filteredRoles = group.roles
      .map((role) => {
        if (matchKeyword(role.roleName, kw)) return role
        const matchedUsers = role.users.filter((user) =>
          matchKeyword(user.nickname || '', kw)
        )
        if (matchedUsers.length) {
          return { ...role, users: matchedUsers }
        }
        return null
      })
      .filter((role): role is RoleView => Boolean(role))

    if (groupMatched || filteredRoles.length) {
      acc.push({
        ...group,
        roles:
          groupMatched && !filteredRoles.length ? group.roles : filteredRoles,
      })
    }
    return acc
  }, [])
}

const displayData = computed(() => filterTree(treeData.value, keyword.value))

const currentGroupIndex = computed(() =>
  displayData.value.findIndex((item) => item.id === currentGroupId.value)
)

const currentRoles = computed(() => {
  const group = displayData.value.find((item) => item.id === currentGroupId.value)
  return group?.roles || []
})

const currentUsers = computed(() => {
  const role = currentRoles.value.find((item) => item.id === currentRoleId.value)
  return role?.users || []
})

const selectGroup = (group: GroupView) => {
  if (group.id === currentGroupId.value) return
  currentGroupId.value = group.id
  currentRoleId.value = group.roles[0]?.id || ''
}

const selectRole = (role: RoleView) => {
  if (role.id === currentRoleId.value) return
  currentRoleId.value = role.id
}

const syncSelection = () => {
  const groups = displayData.value
  if (!groups.length) {
    currentGroupId.value = ''
    currentRoleId.value = ''
    return
  }

  const group =
    groups.find((item) => item.id === currentGroupId.value) || groups[0]
  currentGroupId.value = group.id

  const roles = group.roles || []
  const role =
    roles.find((item) => item.id === currentRoleId.value) || roles[0]
  currentRoleId.value = role?.id || ''
}

const fetchRoleTree = async () => {
  loading.value = true
  try {
    const { status, info } = await getRoleTreeListApi()
    if (status) {
      treeData.value = normalizeTree(info || [])
      pinyinCache.clear()
      syncSelection()
    }
  } finally {
    loading.value = false
  }
}

watch(displayData, () => {
  syncSelection()
})

watch(currentUsers, async () => {
  await nextTick()
  updateUserListLayout()
})

onMounted(() => {
  fetchRoleTree()
  nextTick(() => {
    const el = userListRef.value
    if (el && typeof ResizeObserver !== 'undefined') {
      userListObserver = new ResizeObserver(() => updateUserListLayout())
      userListObserver.observe(el)
    }
    updateUserListLayout()
  })
})

onBeforeUnmount(() => {
  userListObserver?.disconnect()
  userListObserver = null
})
</script>

<style scoped lang="scss">
.role-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  gap: 8px;
}

.search-bar {
  display: flex;
  align-items: center;
  padding: 8px 16px;
  border-radius: 8px;
  background-color: var(--fill-dark);
}

.search-form {
  display: flex;
  align-items: center;
  gap: 16px;
}

.main-content {
  display: flex;
  flex: 1;
  overflow: hidden;
  border-radius: 1rem;
  background-color: var(--bg-page);
  padding: 0.75rem 0 0 0;
}

.pane-header {
  margin: 0.5rem 0.75rem;
  display: flex;
  height: 2.5rem;
  align-items: center;

  .pane-title {
    font-size: var(--text-14);
    line-height: 1.5rem;
    color: var(--text-primary);
  }
}

.group-pane {
  display: flex;
  width: 360px;
  flex-shrink: 0;
  flex-direction: column;
}

.group-list {
  position: relative;
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 8px;
  overflow-y: auto;
  padding: 8px;
}

.group-item {
  position: relative;
  z-index: 10;
  margin-right: 0.5rem;
  display: flex;
  height: 96px;
  flex: none;
  cursor: pointer;
  align-items: center;
  border-radius: 1rem;

  &:hover,
  &.is-active {
    background-color: var(--fill-base);
  }
}

.group-icon {
  margin-left: 1rem;
  display: flex;
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background-color: var(--fill-light);
}

.group-content {
  display: flex;
  height: 4rem;
  flex: 1 1 0%;
  flex-direction: column;
  justify-content: center;
  gap: 8px;
  padding: 0 1rem;
  min-width: 0;
}

.group-name {
  overflow: hidden;
  font-size: var(--text-12);
  line-height: 1.25rem;
  letter-spacing: 0.05em;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--text-regular);

  &.is-active {
    color: var(--text-primary);
  }
}

.group-desc {
  overflow: hidden;
  font-size: var(--text-12);
  line-height: 1rem;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--text-regular);

  &.is-active {
    color: var(--text-primary);
  }
}

.group-background {
  position: absolute;
  z-index: 1;
  margin-right: 0.5rem;
  display: flex;
  height: 96px;
  width: calc(100% - 16px);
  border-radius: 1rem;
  background-color: var(--fill-base);
  transition: all 0.3s;
  pointer-events: none;
}

.group-background-inner {
  position: relative;
  height: 100%;
  width: 100%;
}

.group-arrow {
  position: absolute;
  top: 50%;
  right: -14px;
  z-index: 10;
  transform: translateY(-50%);
}

.role-pane {
  margin-left: -0.5rem;
  display: flex;
  width: 420px;
  flex-shrink: 0;
  flex-direction: column;
  gap: 0.5rem;
  border-top-left-radius: 1rem;
  border-bottom-left-radius: 1rem;
  background-color: var(--fill-base);
  padding: 0.5rem;
}

.role-list {
  display: flex;
  flex: 1 1 0%;
  flex-direction: column;
  gap: 0.75rem;
  overflow-y: auto;
  padding: 0.5rem;
}

.role-item {
  display: flex;
  flex: none;
  cursor: pointer;
  align-items: center;
  border-radius: 1rem;
  padding: 0.75rem 1rem;

  &:hover,
  &.is-active {
    background-color: var(--bg-page);
  }
}

.role-content {
  display: flex;
  flex: 1 1 0%;
  flex-direction: column;
  min-width: 0;
}

.role-info {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  width: 100%;
}

.role-name {
  margin-left: auto;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-align: right;
  color: var(--text-regular);

  &.is-active {
    color: var(--text-primary);
  }
}

.user-pane {
  display: flex;
  flex: 1 1 0%;
  min-width: 0;
  border-top-right-radius: 1rem;
  border-bottom-right-radius: 1rem;
  background-color: var(--fill-base);
}

.user-divider {
  margin: 0.5rem 0;
  height: calc(100% - 16px);
  width: 0.25rem;
  background-color: var(--bg-page);
}

.user-content {
  flex: 1 1 0%;
  min-width: 0;
  padding: 0.5rem;
  display: flex;
  flex-direction: column;
}

.user-list {
  display: flex;
  flex: 1;
  flex-wrap: wrap;
  align-content: flex-start;
  gap: 8px;
  overflow-y: auto;
  padding: 0.5rem;

  &.is-filled {
    display: grid;
    align-content: start;
  }
}

.user-item {
  display: flex;
  flex: 0 1 400px;
  align-items: center;
  width: 400px;
  max-width: 100%;
  min-width: 0;
  min-height: 40px;
  padding: 6px 12px;
  border-radius: 8px;
  box-sizing: border-box;
  background-color: var(--bg-page);
  gap: 10px;

  &:hover {
    background-color: var(--fill-light);
  }
}

.user-list.is-filled .user-item {
  width: auto;
  max-width: none;
  flex: unset;
}

.user-list.is-filled .empty-tip {
  grid-column: 1 / -1;
}

.user-avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;

  &.is-fallback {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    color: var(--text-white);
    background: linear-gradient(
      135deg,
      var(--el-color-primary),
      color-mix(in srgb, var(--el-color-primary) 65%, #6b8cae)
    );
  }
}

.user-name {
  min-width: 72px;
  font-size: 13px;
  color: var(--text-primary);
  flex-shrink: 0;
}

.user-dept,
.user-position {
  flex: 0 1 auto;
  min-width: 0;
  font-size: 12px;
  color: var(--text-regular);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-align: right;
}

.user-dept,
.user-name + .user-position {
  margin-left: auto;
}

.status-badge {
  flex-shrink: 0;
  padding: 0 6px;
  height: 20px;
  line-height: 20px;
  border-radius: 4px;
  font-size: 12px;
  border: 1px solid transparent;

  &.is-on {
    color: var(--success-color);
    background-color: var(--tag-bg-success-9);
    border-color: var(--tag-border-success);
  }

  &.is-off {
    color: var(--error-color);
    background-color: color-mix(in srgb, var(--error-color) 12%, transparent);
    border-color: color-mix(in srgb, var(--error-color) 35%, transparent);
  }
}

.necessary-tag {
  flex-shrink: 0;
  padding: 0 6px;
  height: 18px;
  line-height: 18px;
  border-radius: 4px;
  font-size: 11px;
  color: var(--el-color-primary);
  background-color: var(--primary-color-9);
  border: 1px solid var(--primary-color-8);
}

.count-text {
  margin-left: 2px;
  color: var(--text-regular);
  font-size: 12px;
}

.empty-tip {
  width: 100%;
  padding: 16px;
  font-size: 13px;
  color: var(--text-placeholder);
  text-align: center;
}
</style>
