<template>
  <div class="relative h-full">
    <el-tabs
      :model-value="currentTab"
      @update:model-value="$emit('update:currentTab', $event)"
      class="project-auth-tabs"
    >
      <el-tab-pane name="0" v-if="currentTab === '0'">
        <template #label>
          {{ isSubGroup ? '创建子团队' : '创建团队' }}
        </template>
        <TabCreateProjectGroup />
      </el-tab-pane>
      <el-tab-pane name="1" v-if="currentTab === '1'">
        <template #label>
          {{ getTabLabel }}
        </template>
        <TabEditProjectGroup />
      </el-tab-pane>
      <el-tab-pane name="2" v-if="currentTab === '2'">
        <template #label>添加成员</template>
        <TabAddUser />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'

import { SubjectTypeEnum } from '@/api/sat-basic/types/TeamModelTypes'
import { useProject } from '@/store'

import TabAddUser from './TabAddUser.vue'
import TabCreateProjectGroup from './TabCreateProjectGroup.vue'
import TabEditProjectGroup from './TabEditProjectGroup.vue'

const props = defineProps({
  currentTab: {
    type: String,
    default: '0',
  },
})

const emit = defineEmits(['update:currentTab'])

const projectStore = useProject()

const isSubGroup = computed(() => !!projectStore.currentGroup)

const getTabLabel = computed(() => {
  const currentSubGroup = projectStore.currentSubGroup
  if (
    !currentSubGroup ||
    currentSubGroup.subjectType === SubjectTypeEnum.Team
  ) {
    return '编辑团队'
  } else if (currentSubGroup.assignFlag) {
    return '权限分配'
  } else {
    return '权限查看'
  }
})
</script>

<style lang="scss" scoped>
:deep(.round-button) {
  padding: 7px;
  background-color: #1c1e23 !important;
  border: 1px solid #1c1e23 !important;
  border-radius: 50%;
  transition: all 0.3s;

  &:hover {
    transform: scale(1.3);
  }
}

.project-auth-tabs {
  height: 100%;

  :deep(.el-tabs__header) {
    margin-bottom: 0;
    background-color: unset;
    border: none !important;

    .el-tabs__nav-wrap::after {
      display: none;
    }
  }

  :deep(.el-tabs__content) {
    height: calc(100% - 36px) !important;
    padding: 12px !important;
    background-color: #232227;
    border: 1px solid #565656 !important;
    border-top: unset !important;
    border-top-right-radius: 12px;
    border-bottom-right-radius: 12px;
    border-bottom-left-radius: 12px;

    .el-tab-pane {
      height: 100%;
      overflow: hidden;
      background: unset;
    }
  }

  :deep(.el-tabs__item) {
    padding: 8px 16px !important;
    margin-right: 8px;
    color: #8e8e8e;
    background: #1c1e23;
    border: 1px solid #565656 !important;
    border-bottom: 1px solid transparent !important;
    border-radius: 12px 12px 0 0;

    &:hover {
      color: var(--PrimaryTextColor) !important;
    }
  }

  :deep(.el-tabs__item.is-active) {
    position: relative;
    color: var(--PrimaryTextColor);
    border-bottom: 1px solid transparent;

    &::after {
      position: absolute;
      bottom: -1px;
      left: -1px;
      width: calc(100% + 2px);
      height: 2px;
      content: '';
      // 渐变
      background: linear-gradient(to right, #a9dfd8, #5c7975) !important;
    }
  }

  :deep(.el-tabs__active-bar) {
    display: none;
  }
}
</style>
