<template>
  <div class="instruction-group-container">
    <div class="group-title">指令分组</div>
    <div
      class="group-content-container"
      :style="{ height: `${getHeight}px`, 'overflow-y': 'auto' }"
    >
      <div
        v-for="item in groupList"
        :key="item.id"
        class="group-content"
        :class="{ '--active': activeGroupId === item.id }"
        @click="activeGroup(item.id)"
      >
        <div class="group-content-btns">
          <el-popover
            placement="top"
            :title="item.groupInfo"
            width="200"
            trigger="hover"
            :content="item.description"
          >
            <template #reference>
              <el-icon class="icon-info"><InfoFilled /></el-icon>
            </template>
          </el-popover>
          <el-button
            link
            :icon="Edit"
            v-auth="['新增或编辑指令分组', route, satellite?.id]"
            @click.stop="addOrEditGroup(item)"
          />
        </div>
        <div class="group-content-title">{{ item.groupInfo }}</div>
      </div>
      <div class="group-content add-group">
        <el-button
          link
          :icon="CirclePlus"
          @click="addOrEditGroup({})"
          v-auth="['新增或编辑指令分组', route, satellite?.id]"
        >
          添加分组
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { CirclePlus, Edit, InfoFilled } from '@element-plus/icons-vue'

import { computed, onMounted, onUnmounted, ref, watch } from 'vue'

import { useRoute } from 'vue-router'

import { storeToRefs } from 'pinia'

import { useAppStore, useInstructionManagementStore } from '@/store'
import eventbus from '@/utils/eventbus'
import { instructionGroupApi } from '@/utils/generatedRequest'

import type { InstructionGroup } from '../types'

const appStore = useAppStore()
const instructionManagementStore = useInstructionManagementStore()
const { satellite } = storeToRefs(appStore)
const route = useRoute()
const groupList = computed(() => instructionManagementStore.groupList)
const activeGroupId = computed(() => instructionManagementStore.activeGroupId)

// 计算表格高度
const getHeight = computed(() => {
  return appStore.containerSize.height - 55
})

/**
 * 添加或编辑分组
 */
const addOrEditGroup = (row: Partial<InstructionGroup>) => {
  eventbus.$emit('addOrEditGroup', row)
}

/**
 * 获取分组列表
 */
const getGroupList = async (satelliteId: string) => {
  try {
    const response =
      await instructionGroupApi.instructionGroupControllerGetList({
        satelliteId,
      })
    if (response.data.status && response.data.info) {
      instructionManagementStore.setGroupList(
        response.data.info as InstructionGroup[]
      )

      if (groupList.value.length === 0) {
        instructionManagementStore.setActiveGroupId('')
        return
      }

      if (!activeGroupId.value) {
        // 默认激活第一个
        instructionManagementStore.setActiveGroupId(
          groupList.value[0]?.id || ''
        )
        eventbus.$emit('updateInsTable', activeGroupId.value)
      } else {
        // 激活之前选中的分组
        eventbus.$emit('updateInsTable', null)
      }
    }
  } catch (error) {
    console.error('获取分组列表失败:', error)
  }
}

/**
 * 激活分组
 */
const activeGroup = (groupId?: string) => {
  if (!groupId) return
  instructionManagementStore.setActiveGroupId(groupId)
  eventbus.$emit('updateInsTable', groupId)
}

/**
 * 更新分组列表的事件处理
 */
const handleUpdateGroupList = async (payload: {
  mode: 'saveOrUpdate' | 'remove' | 'batchAddIns'
  groupId?: string
}) => {
  const satId = satellite.value?.id
  if (!satId) return

  const { mode, groupId } = payload

  if (mode === 'saveOrUpdate') {
    await getGroupList(satId)
  } else if (mode === 'remove') {
    if (activeGroupId.value === groupId) {
      // 删除的是当前组，切换到前一个或后一个
      const currentGroupIndex = groupList.value.findIndex(
        (e) => e.id === groupId
      )
      if (currentGroupIndex === 0) {
        // 删除第1个，激活后一个
        instructionManagementStore.setActiveGroupId(
          groupList.value[1]?.id || ''
        )
      } else {
        // 删除前2-n个，激活前一个
        instructionManagementStore.setActiveGroupId(
          groupList.value[currentGroupIndex - 1]?.id || ''
        )
      }
    }
    await getGroupList(satId)
  } else if (mode === 'batchAddIns') {
    // 批量添加指令
    await getGroupList(satId)
  }
}

/**
 * 更新分组（添加指令后）
 */
const handleUpdateGroupByAddIns = async (groupId?: string) => {
  // groupId 有值时，为添加指令，否则为校对指令
  activeGroup(groupId || activeGroupId.value)
}

// 监听卫星变化
watch(
  () => satellite.value,
  async (newSat) => {
    if (!newSat || !newSat.id) return
    instructionManagementStore.setActiveGroupId('')
    await getGroupList(newSat.id)
  },
  { immediate: true }
)

onMounted(() => {
  eventbus.$on('updateGroupList', handleUpdateGroupList)
  eventbus.$on('updateGroupByAddIns', handleUpdateGroupByAddIns)
})

onUnmounted(() => {
  eventbus.$off('updateGroupList')
  eventbus.$off('updateGroupByAddIns')
})
</script>

<style scoped lang="scss">
.instruction-group-container {
  width: 230px;
  background-color: var(--fill-dark);
  border: 1px solid var(--border-dark);

  .group-title {
    height: 55px;
    line-height: 55px;
    text-align: center;
    font-size: var(--text-14);
    color: var(--text-regular);
    font-weight: 500;
  }

  .group-content-container {
    padding: 10px 0;
    .group-content {
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      color: var(--text-primary);
      cursor: pointer;
      transition: background-color 0.2s;
      border-right: 2px solid transparent;
      padding: 0 8px;

      &:hover {
        background-color: var(--fill-light);
      }

      .group-content-title {
        font-size: 12px;
        flex: 1;
        text-align: center;
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
        line-clamp: 2;
        overflow: hidden;
        text-overflow: ellipsis;
        word-break: break-all;
        color: var(--text-regular);
      }

      .group-content-btns {
        display: flex;
        align-items: center;
        gap: 8px;

        .icon-info {
          font-size: 14px;
          cursor: pointer;
          color: var(--icon-regular);
        }

        .el-button {
          color: var(--text-primary);
          font-size: 14px;
          padding: 0;
          margin: 0;
        }
      }
    }

    .--active {
      background-color: var(--fill-light);
      border-right: 2px solid var(--primary-color);

      .group-content-title {
        color: var(--primary-color);
        font-weight: 500;
      }
    }

    .add-group {
      .el-button {
        &:hover {
          color: var(--primary-color);
        }
      }
    }
  }
}
</style>
