<template>
  <!-- 移动端：卡片列表 -->
  <div v-if="isMobile" class="mobile-group-list">
    <div v-for="(item, index) in data" :key="item.id" class="group-card">
      <div class="group-card-header">
        <span class="group-index">{{ index + 1 }}</span>
        <span class="group-name">{{ item.groupName }}</span>
        <Tag
          :type="item.viewType === ViewTypeEnum.PUBLIC ? 'success' : 'warning'"
          effect="plain"
          size="small"
        >
          {{ item.viewType === ViewTypeEnum.PUBLIC ? '所有人' : '个人' }}
        </Tag>
      </div>

      <div class="group-card-body">
        <div class="group-members">
          <span class="label">参与成员：</span>
          <div class="member-tags">
            <Tag
              v-for="userId in item.groupUserIdList"
              :key="userId"
              type="primary"
              effect="plain"
              size="small"
            >
              {{ meetingSystemStore.userNicknameMap[userId] }}
            </Tag>
          </div>
        </div>

        <div class="group-meta">
          <span>
            创建人：{{ meetingSystemStore.userNicknameMap[item.createBy] }}
          </span>
          <span>{{ item.createAt }}</span>
        </div>
      </div>

      <div class="group-card-footer" v-if="item.createBy === currentUserId">
        <Button type="primary" size="small" @click="emit('edit', item)">
          编辑
        </Button>
        <Button type="danger" size="small" @click="emit('delete', item)">
          删除
        </Button>
      </div>
    </div>

    <div v-if="data.length === 0" class="empty-tip">暂无群组数据</div>
  </div>

  <!-- PC端：vxe-table -->
  <div v-else class="group-list-container" ref="containerRef">
    <vxe-table
      :height="tableHeight"
      :data="data"
      :row-config="{ isHover: true }"
    >
      <vxe-column type="seq" title="序号" width="80" align="center" />
      <vxe-column field="groupName" title="群组名称" />

      <vxe-column field="groupUserIdList" title="参与成员">
        <template #default="{ row }">
          <div class="flex flex-wrap items-center gap-2.5">
            <Tag
              v-for="item in row.groupUserIdList"
              :key="item"
              type="primary"
              effect="plain"
              size="small"
            >
              {{ meetingSystemStore.userNicknameMap[item] }}
            </Tag>
          </div>
        </template>
      </vxe-column>

      <vxe-column field="viewType" title="查看类型" width="100" align="center">
        <template #default="{ row }">
          <Tag
            :type="row.viewType === ViewTypeEnum.PUBLIC ? 'success' : 'warning'"
            effect="plain"
            size="small"
          >
            {{ row.viewType === ViewTypeEnum.PUBLIC ? '所有人' : '个人' }}
          </Tag>
        </template>
      </vxe-column>
      <vxe-column field="createBy" title="创建人" width="120" align="center">
        <template #default="{ row }">
          {{ meetingSystemStore.userNicknameMap[row.createBy] }}
        </template>
      </vxe-column>
      <vxe-column
        field="createAt"
        title="创建时间"
        width="180"
        align="center"
      />
      <vxe-column field="action" title="操作" width="140" align="center">
        <template #default="{ row }">
          <Button
            type="primary"
            size="small"
            :disabled="row.createBy !== currentUserId"
            @click="emit('edit', row)"
          >
            编辑
          </Button>
          <Button
            type="danger"
            size="small"
            v-if="row.createBy == currentUserId"
            @click="emit('delete', row)"
          >
            删除
          </Button>
        </template>
      </vxe-column>
    </vxe-table>
  </div>
</template>

<script setup lang="ts">
import { ViewTypeEnum } from '@oa/api/space-cloud-office-platform/meetingRoom'
import type { ListPageMeetingUserGroupType } from '@oa/api/space-cloud-office-platform/meetingRoom'
import { useAppStore, useMeetingSystemStore, useUserStore } from '@oa/store'
import { useElementSize } from '@vueuse/core'

import { computed, ref } from 'vue'

import { Button, Tag } from '@monorepo/ui'

const appStore = useAppStore()
const isMobile = computed(() => appStore.isMobile)

const meetingSystemStore = useMeetingSystemStore()
const userStore = useUserStore()
const currentUserId = computed(() => userStore.userInfo!.userId)

const containerRef = ref<HTMLDivElement>()
const { height: tableHeight } = useElementSize(containerRef)

defineProps<{
  data: ListPageMeetingUserGroupType[]
}>()

const emit = defineEmits<{
  (e: 'edit', row: ListPageMeetingUserGroupType): void
  (e: 'delete', row: ListPageMeetingUserGroupType): void
}>()
</script>

<style lang="scss" scoped>
.group-list-container {
  height: 100%;
  overflow: hidden;
  border: 1px solid var(--border-dark);
  border-top: 0;
  border-radius: 0 0 var(--tab-radius) var(--tab-radius);
  background-color: var(--fill-dark);
}

:deep(.vxe-table--header) {
  border-bottom: 1px solid var(--border-dark) !important;
}

:deep(.vxe-header--row) {
  background-color: var(--fill-dark) !important;
}

:deep(.vxe-table--body-inner-wrapper) {
  background-color: var(--fill-dark) !important;
}

.mobile-group-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
  background-color: var(--fill-dark);
  border: 1px solid var(--border-dark);
  border-top: 0;
  border-radius: 0 0 var(--tab-radius) var(--tab-radius);
}

.group-card {
  background-color: var(--bg-page);
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 8px;
}

.group-card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.group-index {
  color: var(--text-regular);
  font-size: 12px;
}

.group-name {
  font-weight: bold;
  color: var(--text-primary);
  font-size: 16px;
}

.group-card-body {
  margin-bottom: 0;
}

.group-members {
  margin-bottom: 8px;
}

.group-members .label {
  color: var(--text-regular);
  font-size: 13px;
}

.member-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 4px;
}

.group-meta {
  display: flex;
  justify-content: space-between;
  color: var(--text-regular);
  font-size: 12px;
}

.group-card-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--border-dark);
}

.empty-tip {
  text-align: center;
  color: var(--text-placeholder);
  padding: 40px 0;
}
</style>
